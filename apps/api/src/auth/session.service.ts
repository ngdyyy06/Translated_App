import { Injectable, Inject, UnauthorizedException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { EventEmitter } from 'node:events';
import { jwtVerify, SignJWT } from 'jose';
import type { EntityManager } from 'typeorm';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';
import { DatabaseService } from '../database/database.service.js';
import { IdentityVerifier } from './identity-verifier.js';
import type { VerifiedIdentity } from './identity-verifier.js';
import { lockIdentity } from './identity-lock.js';

export interface SessionActor { userId: string; sessionId: string; accessExpiresAt: number }
interface SessionRow { id: string; user_id: string; expires_at: Date; username: string | null; ready: boolean }
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class SessionService {
  readonly revocations = new EventEmitter();
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig,
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(IdentityVerifier) private readonly verifier: IdentityVerifier) {}

  private async source() {
    if (this.config.auth.mode === 'disabled') throw new ServiceUnavailableException();
    await this.database.assertReady();
    return this.database.source;
  }

  private async result(manager: EntityManager, row: SessionRow, refreshToken: string) {
    const now = Math.floor(Date.now() / 1000);
    const exp = Math.min(now + this.config.auth.accessTtl, Math.floor(row.expires_at.getTime() / 1000));
    const accessToken = await new SignJWT({ sid: row.id }).setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setSubject(row.user_id).setIssuer('translated-app').setAudience('translated-app-api')
      .setIssuedAt(now).setExpirationTime(exp).sign(Buffer.from(this.config.auth.sessionSecret, 'hex'));
    const [user] = await manager.query('SELECT username, EXISTS(SELECT 1 FROM user_settings WHERE user_id=$1) AS ready FROM users WHERE id=$1', [row.user_id]);
    return { userId: row.user_id, sessionId: row.id, accessToken, accessExpiresAt: new Date(exp * 1000).toISOString(),
      refreshToken, refreshExpiresAt: row.expires_at.toISOString(), onboardingRequired: !user.username || !user.ready };
  }

  async exchange(proof: string, deviceId: string) {
    const identity = await this.verifier.verify(proof);
    const source = await this.source();
    return source.transaction(manager => this.issueForIdentity(manager, identity, deviceId));
  }

  async issueForIdentity(manager: EntityManager, identity: VerifiedIdentity, deviceId: string) {
    // Serialize provisioning by the verified identity, including first login races.
    await lockIdentity(manager, identity);
    let [identityRow] = await manager.query('SELECT user_id FROM auth_identities WHERE provider=$1 AND provider_subject=$2', [identity.provider, identity.subject]);
    if (!identityRow) {
      if (!this.config.auth.allowRegistration) throw new UnauthorizedException();
      const [user] = await manager.query('INSERT INTO users DEFAULT VALUES RETURNING id');
      identityRow = { user_id: user.id };
      await manager.query('INSERT INTO auth_identities(user_id,provider,provider_subject) VALUES($1,$2,$3)', [user.id, identity.provider, identity.subject]);
    }
    const [user] = await manager.query("SELECT id FROM users WHERE id=$1 AND status='active' FOR UPDATE", [identityRow.user_id]);
    if (!user) throw new UnauthorizedException();
    const token = randomBytes(32).toString('base64url');
    const [row] = await manager.query("INSERT INTO user_sessions(user_id,refresh_token_hash,device_id,expires_at) VALUES($1,$2,$3,now()+$4*interval '1 second') RETURNING *", [user.id, hash(token), deviceId, this.config.auth.refreshTtl]);
    return this.result(manager, row, token);
  }

  async refresh(token: string) {
    const source = await this.source();
    const digest = hash(token);
    const outcome = await source.transaction(async manager => {
      const [found] = await manager.query(`SELECT id FROM user_sessions WHERE refresh_token_hash=$1
        UNION SELECT session_id AS id FROM session_refresh_history WHERE token_hash=$1`, [digest]);
      if (!found) return null;
      const [row] = await manager.query('SELECT * FROM user_sessions WHERE id=$1 FOR UPDATE', [found.id]);
      if (!row || row.revoked_at || row.expires_at.getTime() <= Date.now()) return null;
      if (row.refresh_token_hash !== digest) {
        await manager.query('UPDATE user_sessions SET revoked_at=now() WHERE id=$1', [row.id]);
        return { revoked: row.id as string };
      }
      const [user] = await manager.query("SELECT id FROM users WHERE id=$1 AND status='active' FOR SHARE", [row.user_id]);
      if (!user) return null;
      const next = randomBytes(32).toString('base64url');
      await manager.query('INSERT INTO session_refresh_history(token_hash,session_id) VALUES($1,$2)', [digest, row.id]);
      await manager.query('UPDATE user_sessions SET refresh_token_hash=$1 WHERE id=$2', [hash(next), row.id]);
      return { result: await this.result(manager, row, next) };
    });
    // Reject after COMMIT: throwing inside the transaction would undo replay revocation.
    if (!outcome || 'revoked' in outcome) {
      if (outcome?.revoked) this.revocations.emit('revoked', outcome.revoked);
      throw new UnauthorizedException();
    }
    return outcome.result;
  }

  async authenticate(token: unknown): Promise<SessionActor> {
    if (typeof token !== 'string' || token.length > 8192 || this.config.auth.mode === 'disabled') throw new UnauthorizedException();
    let actor: SessionActor;
    try {
      const { payload } = await jwtVerify(token, Buffer.from(this.config.auth.sessionSecret, 'hex'), {
        algorithms: ['HS256'], typ: 'JWT', issuer: 'translated-app', audience: 'translated-app-api', requiredClaims: ['sub', 'sid', 'exp', 'iat'],
      });
      if (!payload.sub || !uuid.test(payload.sub) || typeof payload.sid !== 'string' || !uuid.test(payload.sid)) throw new Error();
      actor = { userId: payload.sub, sessionId: payload.sid, accessExpiresAt: payload.exp! * 1000 };
    } catch { throw new UnauthorizedException(); }
    const source = await this.source();
    const [row] = await source.query(`SELECT s.id FROM user_sessions s JOIN users u ON u.id=s.user_id
      WHERE s.id=$1 AND s.user_id=$2 AND s.revoked_at IS NULL AND s.expires_at>now() AND u.status='active'`, [actor.sessionId, actor.userId]);
    if (!row) throw new UnauthorizedException();
    return actor;
  }

  async revoke(actor: SessionActor, sessionId: string) {
    const source = await this.source();
    const [rows] = await source.query('UPDATE user_sessions SET revoked_at=COALESCE(revoked_at,now()) WHERE id=$1 AND user_id=$2 RETURNING id', [sessionId, actor.userId]);
    if (!rows.length) throw new NotFoundException();
    this.revocations.emit('revoked', sessionId);
    return { sessionId, revoked: true };
  }

  async list(actor: SessionActor, limit: number, cursor?: string) {
    const source = await this.source();
    const rows = await source.query(`SELECT id,device_id,created_at,expires_at,revoked_at FROM user_sessions
      WHERE user_id=$1 AND ($2::uuid IS NULL OR id<$2::uuid) ORDER BY id DESC LIMIT $3`, [actor.userId, cursor ?? null, limit + 1]);
    const items = rows.slice(0, limit).map((r: Record<string, any>) => ({ id: r.id, deviceId: r.device_id, createdAt: r.created_at.toISOString(), expiresAt: r.expires_at.toISOString(), revokedAt: r.revoked_at?.toISOString() ?? null }));
    return { items, nextCursor: rows.length > limit ? items.at(-1)!.id : null, hasMore: rows.length > limit };
  }
}
