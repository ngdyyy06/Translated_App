import { Injectable, Inject, UnauthorizedException, ServiceUnavailableException } from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import { jwtVerify } from 'jose';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';

export interface VerifiedIdentity { provider: string; subject: string }

@Injectable()
export class IdentityVerifier {
  private readonly google = new OAuth2Client();
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  async verify(proof: string, maxAgeSeconds?: number): Promise<VerifiedIdentity> {
    const auth = this.config.auth;
    if (auth.mode === 'disabled') throw new ServiceUnavailableException();
    try {
      if (auth.mode === 'fake') {
        const { payload } = await jwtVerify(proof, Buffer.from(auth.fakeSecret, 'hex'), {
          algorithms: ['HS256'], issuer: 'translated-app-development', audience: 'google-development',
          requiredClaims: ['sub', 'exp', 'iat'], maxTokenAge: '10m',
        });
        if (!payload.sub?.trim() || payload.sub.length > 255) throw new Error();
        if (maxAgeSeconds !== undefined && (!payload.iat || payload.iat < Date.now() / 1000 - maxAgeSeconds)) throw new Error();
        return { provider: 'development:google', subject: payload.sub };
      }
      const ticket = await this.google.verifyIdToken({ idToken: proof, audience: [...auth.googleClientIds] });
      const payload = ticket.getPayload();
      // SDK checks signature, issuer, audience and lifetime. Reject actual expiry too,
      // since its built-in clock skew otherwise permits recently expired tokens.
      if (!payload?.sub || payload.sub.length > 255 || !payload.exp || payload.exp * 1000 <= Date.now()) throw new Error();
      if (maxAgeSeconds !== undefined && (!payload.iat || payload.iat < Date.now() / 1000 - maxAgeSeconds)) throw new Error();
      return { provider: 'google', subject: payload.sub };
    } catch { throw new UnauthorizedException(); }
  }
}
