import { Injectable, Inject, BadRequestException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { createHmac, randomUUID } from 'node:crypto';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';
import { DatabaseService } from '../database/database.service.js';
import { SessionService } from './session.service.js';
import type { SessionActor } from './session.service.js';
import { IdentityService } from './identity.service.js';
import { internationalPhone } from './phone.js';
import { AuthDomainError } from './auth-domain.error.js';
import { OTP_PROVIDER } from './otp-provider.js';
import type { OtpProvider } from './otp-provider.js';

@Injectable()
export class OtpService {
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig,
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(SessionService) private readonly sessions: SessionService,
    @Inject(IdentityService) private readonly identities: IdentityService,
    @Inject(OTP_PROVIDER) private readonly provider: OtpProvider) {}

  private async source() {
    if (!this.config.auth.otp || this.config.auth.otp.mode === 'disabled') throw new ServiceUnavailableException();
    await this.database.assertReady();
    return this.database.source;
  }

  async start(phoneInput: string, deviceInput: string | undefined, ip: string, actor?: SessionActor) {
    const source = await this.source();
    const phone = internationalPhone(phoneInput);
    const options = this.config.auth.otp;
    if (!options.countries.includes(phone.country)) throw new BadRequestException();
    const id = randomUUID();
    const challenge = await source.transaction(async manager => {
      let deviceId = deviceInput;
      if (actor) {
        await this.identities.assertActor(manager, actor);
        const [session] = await manager.query('SELECT device_id FROM user_sessions WHERE id=$1', [actor.sessionId]);
        deviceId = session.device_id;
      }
      // Local PostgreSQL reservation serializes the budget check before any provider call.
      // No external queue/Redis, and failed/uncertain sends retain their reservation.
      await manager.query("SELECT pg_advisory_xact_lock(hashtextextended('translated-app:otp-send',0))");
      const [cooldown] = await manager.query('SELECT id FROM auth_otp_challenges WHERE phone_number=$1 AND resend_after>now() LIMIT 1', [phone.number]);
      if (cooldown) throw new AuthDomainError('RATE_LIMITED', 429);
      const scope = (kind: string, value: string) => kind + ':' + createHmac('sha256', Buffer.from(this.config.auth.fakeSecret, 'hex')).update(value).digest('hex');
      const limits: [string, 'hour' | 'day', number][] = [
        [scope('phone', phone.number), 'hour', options.phoneLimit],
        [scope('device', deviceId!), 'hour', options.deviceLimit],
        [scope('ip', ip), 'hour', options.ipLimit], ['global:daily', 'day', options.dailyLimit],
      ];
      for (const [key, window, limit] of limits) {
        const [usage] = await manager.query('SELECT used FROM auth_otp_usage WHERE scope_key=$1 AND window_start=date_trunc($2,now())', [key, window]);
        if (usage && usage.used >= limit) throw new AuthDomainError('RATE_LIMITED', 429);
      }
      for (const [key, window] of limits) await manager.query(`INSERT INTO auth_otp_usage(scope_key,window_start,used) VALUES($1,date_trunc($2,now()),1)
        ON CONFLICT(scope_key,window_start) DO UPDATE SET used=auth_otp_usage.used+1`, [key, window]);
      const [row] = await manager.query(`INSERT INTO auth_otp_challenges(id,phone_number,device_id,purpose,user_id,session_id,provider,status,max_attempts,expires_at,resend_after)
        VALUES($1,$2,$3,$4,$5,$6,$7,'sending',$8,now()+$9*interval '1 second',now()+$10*interval '1 second') RETURNING expires_at,resend_after`,
        [id, phone.number, deviceId, actor ? 'link' : 'login', actor?.userId ?? null, actor?.sessionId ?? null, this.provider.name, options.attempts, options.ttl, options.resend]);
      return row;
    });
    try {
      const reference = await this.provider.start(phone.number, id, challenge.expires_at);
      await source.query("UPDATE auth_otp_challenges SET provider_reference=$1,status='ready' WHERE id=$2 AND status='sending'", [reference, id]);
    } catch {
      await source.query("UPDATE auth_otp_challenges SET status='failed' WHERE id=$1 AND status='sending'", [id]);
      throw new ServiceUnavailableException();
    }
    return { challengeId: id, expiresAt: challenge.expires_at.toISOString(), resendAfter: challenge.resend_after.toISOString() };
  }

  async verify(challengeId: string, code: string, deviceId?: string, actor?: SessionActor) {
    const source = await this.source();
    const outcome = await source.transaction(async manager => {
      const [row] = await manager.query('SELECT * FROM auth_otp_challenges WHERE id=$1 FOR UPDATE', [challengeId]);
      if (!row || row.status !== 'ready' || row.provider !== this.provider.name || row.attempts >= row.max_attempts ||
        (actor ? row.purpose !== 'link' || row.user_id !== actor.userId || row.session_id !== actor.sessionId : row.purpose !== 'login' || row.device_id !== deviceId)) return { error: 'OTP_INVALID' as const };
      if (row.expires_at.getTime() <= Date.now()) return { error: 'OTP_EXPIRED' as const };
      await manager.query('UPDATE auth_otp_challenges SET attempts=attempts+1 WHERE id=$1', [challengeId]);
      const identity = await this.provider.verify(row.provider_reference, challengeId, code);
      if (!identity || identity.subject !== row.phone_number || identity.provider !== row.provider) return { error: 'OTP_INVALID' as const };
      await manager.query("UPDATE auth_otp_challenges SET status='consumed',consumed_at=now() WHERE id=$1", [challengeId]);
      if (actor) {
        try { return { result: await this.identities.link(manager, actor, identity) }; }
        catch (error) {
          if (error instanceof AuthDomainError && error.code === 'IDENTITY_CONFLICT') return { error: 'IDENTITY_CONFLICT' as const };
          throw error;
        }
      }
      try { return { result: await this.sessions.issueForIdentity(manager, identity, row.device_id) }; }
      catch (error) {
        if (error instanceof UnauthorizedException) return { error: 'OTP_INVALID' as const };
        throw error;
      }
    });
    // Wrong guesses remain committed. Throwing inside the transaction would reset attempts.
    if ('error' in outcome && outcome.error) throw new AuthDomainError(outcome.error, outcome.error === 'IDENTITY_CONFLICT' ? 409 : 401);
    return outcome.result;
  }
}
