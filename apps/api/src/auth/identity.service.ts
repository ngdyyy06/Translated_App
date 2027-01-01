import { Injectable, Inject, UnauthorizedException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { EntityManager } from 'typeorm';
import { DatabaseService } from '../database/database.service.js';
import { IdentityVerifier } from './identity-verifier.js';
import type { VerifiedIdentity } from './identity-verifier.js';
import type { SessionActor } from './session.service.js';
import { lockIdentity } from './identity-lock.js';
import { AuthDomainError } from './auth-domain.error.js';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';

@Injectable()
export class IdentityService {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(IdentityVerifier) private readonly verifier: IdentityVerifier,
    @Inject(APP_CONFIG) private readonly config: AppConfig) {}

  private assertEnabled() {
    if (!this.config.auth.identityManagement || this.config.nodeEnv === 'production') throw new ServiceUnavailableException();
  }
  private async source() { this.assertEnabled(); await this.database.assertReady(); return this.database.source; }

  async assertActor(manager: EntityManager, actor: SessionActor) {
    this.assertEnabled();
    const [user] = await manager.query("SELECT id FROM users WHERE id=$1 AND status='active' FOR UPDATE", [actor.userId]);
    const [session] = await manager.query('SELECT id FROM user_sessions WHERE id=$1 AND user_id=$2 AND revoked_at IS NULL AND expires_at>now()', [actor.sessionId, actor.userId]);
    if (!user || !session || actor.accessExpiresAt <= Date.now()) throw new UnauthorizedException();
  }

  async link(manager: EntityManager, actor: SessionActor, identity: VerifiedIdentity, proofHash?: string) {
    await lockIdentity(manager, identity);
    await this.assertActor(manager, actor);
    const [existing] = await manager.query('SELECT id,user_id,provider FROM auth_identities WHERE provider=$1 AND provider_subject=$2', [identity.provider, identity.subject]);
    if (existing && existing.user_id !== actor.userId) throw new AuthDomainError('IDENTITY_CONFLICT', 409);
    if (proofHash) {
      const used = await manager.query('INSERT INTO auth_identity_proof_uses(proof_hash,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING proof_hash', [proofHash, actor.userId]);
      if (!used.length) throw new UnauthorizedException();
    }
    const row = existing ?? (await manager.query('INSERT INTO auth_identities(user_id,provider,provider_subject) VALUES($1,$2,$3) RETURNING id,provider', [actor.userId, identity.provider, identity.subject]))[0];
    return { identityId: row.id, provider: row.provider };
  }

  async linkGoogle(actor: SessionActor, proof: string) {
    this.assertEnabled();
    const identity = await this.verifier.verify(proof, 300);
    const digest = createHash('sha256').update(proof).digest('hex');
    const source = await this.source();
    return source.transaction(manager => this.link(manager, actor, identity, digest));
  }

  async list(actor: SessionActor) {
    const source = await this.source();
    const rows = await source.query('SELECT id,provider,created_at FROM auth_identities WHERE user_id=$1 ORDER BY id', [actor.userId]);
    return rows.map((row: { id: string; provider: string; created_at: Date }) => ({ identityId: row.id, provider: row.provider, createdAt: row.created_at.toISOString() }));
  }

  async unlink(actor: SessionActor, id: string) {
    const source = await this.source();
    return source.transaction(async manager => {
      const [candidate] = await manager.query('SELECT provider,provider_subject AS subject FROM auth_identities WHERE id=$1 AND user_id=$2', [id, actor.userId]);
      if (!candidate) throw new NotFoundException();
      await lockIdentity(manager, candidate);
      await this.assertActor(manager, actor);
      const [existing] = await manager.query('SELECT id FROM auth_identities WHERE id=$1 AND user_id=$2', [id, actor.userId]);
      if (!existing) throw new NotFoundException();
      const [count] = await manager.query('SELECT count(*)::int AS n FROM auth_identities WHERE user_id=$1', [actor.userId]);
      if (count.n <= 1) throw new AuthDomainError('LAST_IDENTITY', 409);
      await manager.query('DELETE FROM auth_identities WHERE id=$1 AND user_id=$2', [id, actor.userId]);
      return { identityId: id, removed: true };
    });
  }
}
