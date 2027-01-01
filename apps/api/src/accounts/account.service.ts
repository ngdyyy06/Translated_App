import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { QueryFailedError } from 'typeorm';
import { DatabaseService } from '../database/database.service.js';
import type { SessionActor } from '../auth/session.service.js';
import type { Language } from './settings-validation.js';
import { AccountDomainError } from './account-domain.error.js';
import type { ProfilePatch } from './profile-validation.js';

interface SettingsRow { receive_language: Language; interface_language: Language; version: string; updated_at: Date }
const settingsDto = (row: SettingsRow) => ({ receiveLanguage:row.receive_language, interfaceLanguage:row.interface_language,
  settingsVersion:row.version, updatedAt:row.updated_at.toISOString() });

@Injectable()
export class AccountService {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}
  private async source() { await this.database.assertReady(); return this.database.source; }

  private async lockAccount(manager: EntityManager, actor: SessionActor, mode: 'SHARE' | 'UPDATE') {
    const [user] = await manager.query(`SELECT id,username,display_name,bio,avatar_object_key FROM users WHERE id=$1 AND status='active' FOR ${mode}`, [actor.userId]);
    if (!user) throw new UnauthorizedException();
    await this.assertSession(manager,actor);
    return user;
  }

  private async assertSession(manager: EntityManager,actor: SessionActor) {
    const [session] = await manager.query('SELECT id FROM user_sessions WHERE id=$1 AND user_id=$2 AND revoked_at IS NULL AND expires_at>now()',[actor.sessionId,actor.userId]);
    if (!session || actor.accessExpiresAt<=Date.now()) throw new UnauthorizedException();
  }

  private async read(manager: EntityManager, actor: SessionActor) {
    // One MVCC snapshot for profile and settings; never expose internal/private columns.
    const [row] = await manager.query(`SELECT u.id,u.username,u.display_name,u.bio,(u.avatar_object_key IS NOT NULL) AS avatar_available,
      s.receive_language,s.interface_language,s.version::text,s.updated_at
      FROM users u LEFT JOIN user_settings s ON s.user_id=u.id WHERE u.id=$1 AND u.status='active'
      AND EXISTS(SELECT 1 FROM user_sessions x WHERE x.id=$2 AND x.user_id=u.id AND x.revoked_at IS NULL AND x.expires_at>now())`,[actor.userId,actor.sessionId]);
    if (!row || actor.accessExpiresAt<=Date.now()) throw new UnauthorizedException();
    return { id:row.id, onboardingRequired:!row.username || !row.version,
      profile:{ id:row.id, username:row.username, displayName:row.display_name, bio:row.bio, avatarAvailable:row.avatar_available },
      settings:row.version ? settingsDto(row) : null };
  }

  async me(actor: SessionActor) { return this.read((await this.source()).manager,actor); }

  async onboard(actor: SessionActor, username: string, displayName: string, receiveLanguage: Language, interfaceLanguage: Language) {
    const source=await this.source();
    try {
      return await source.transaction(async manager=>{
        const user=await this.lockAccount(manager,actor,'UPDATE');
        const [settings]=await manager.query('SELECT user_id FROM user_settings WHERE user_id=$1',[actor.userId]);
        if (user.username!==null || settings) throw new AccountDomainError('INVALID_STATE',409);
        await manager.query('UPDATE users SET username=$1,display_name=$2 WHERE id=$3',[username,displayName,actor.userId]);
        await manager.query('INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES($1,$2,$3)',[actor.userId,receiveLanguage,interfaceLanguage]);
        return this.read(manager,actor);
      });
    } catch(error) {
      if (error instanceof QueryFailedError) {
        const detail=error.driverError as {code?: string; constraint?: string};
        if (detail.code==='23505' && detail.constraint==='users_username_unique') throw new AccountDomainError('USERNAME_TAKEN',409);
      }
      throw error;
    }
  }

  async updateProfile(actor: SessionActor, patch: ProfilePatch) {
    const source=await this.source();
    return source.transaction(async manager=>{
      const user=await this.lockAccount(manager,actor,'UPDATE');
      const [settings]=await manager.query('SELECT user_id FROM user_settings WHERE user_id=$1',[actor.userId]);
      if (!user.username || !settings) throw new AccountDomainError('ONBOARDING_REQUIRED',403);
      await manager.query('UPDATE users SET display_name=$1,bio=$2 WHERE id=$3',[
        Object.hasOwn(patch,'displayName') ? patch.displayName : user.display_name,
        Object.hasOwn(patch,'bio') ? patch.bio : user.bio,actor.userId,
      ]);
      return this.read(manager,actor);
    });
  }

  async settings(actor: SessionActor) {
    const me = await this.me(actor);
    if (me.onboardingRequired || !me.settings) throw new AccountDomainError('ONBOARDING_REQUIRED',403);
    return me.settings;
  }

  async updateSettings(actor: SessionActor, receiveLanguage: Language, interfaceLanguage: Language, expectedVersion: string) {
    const source = await this.source();
    return source.transaction(async manager => {
      const user = await this.lockAccount(manager,actor,'SHARE');
      const [current] = await manager.query('SELECT receive_language,interface_language,version::text,updated_at FROM user_settings WHERE user_id=$1 FOR UPDATE',[actor.userId]);
      await this.assertSession(manager,actor);
      if (!user.username || !current) throw new AccountDomainError('ONBOARDING_REQUIRED',403);
      if (current.version!==expectedVersion) throw new AccountDomainError('SETTINGS_VERSION_CONFLICT',409);
      if (current.receive_language===receiveLanguage && current.interface_language===interfaceLanguage) return settingsDto(current);
      if (current.version==='9223372036854775807') throw new AccountDomainError('SETTINGS_VERSION_CONFLICT',409);
      const [updated] = await manager.query(`UPDATE user_settings SET receive_language=$1,interface_language=$2 WHERE user_id=$3
        RETURNING receive_language,interface_language,version::text,updated_at`,[receiveLanguage,interfaceLanguage,actor.userId]);
      return settingsDto(updated[0]);
    });
  }
}
