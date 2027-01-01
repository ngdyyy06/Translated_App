import type { EntityManager } from 'typeorm';
import type { VerifiedIdentity } from './identity-verifier.js';

export async function lockIdentity(manager: EntityManager, identity: VerifiedIdentity) {
  await manager.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [JSON.stringify([identity.provider, identity.subject])]);
}
