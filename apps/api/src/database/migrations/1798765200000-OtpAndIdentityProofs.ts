import type { MigrationInterface, QueryRunner } from 'typeorm';

export class OtpAndIdentityProofs1798765200000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      CREATE TABLE auth_otp_challenges (
        id uuid PRIMARY KEY,
        phone_number text NOT NULL CHECK (phone_number ~ '^\\+[1-9][0-9]{6,14}$'),
        device_id text NOT NULL CHECK (length(device_id) BETWEEN 1 AND 256),
        purpose text NOT NULL CHECK (purpose IN ('login','link')),
        user_id uuid REFERENCES users(id),
        session_id uuid,
        provider text NOT NULL,
        provider_reference text,
        status text NOT NULL CHECK (status IN ('sending','ready','failed','consumed')),
        attempts integer NOT NULL DEFAULT 0,
        max_attempts integer NOT NULL CHECK (max_attempts BETWEEN 1 AND 10),
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL,
        resend_after timestamptz NOT NULL,
        consumed_at timestamptz,
        FOREIGN KEY (session_id,user_id) REFERENCES user_sessions(id,user_id),
        CHECK ((purpose='login' AND user_id IS NULL AND session_id IS NULL) OR
          (purpose='link' AND user_id IS NOT NULL AND session_id IS NOT NULL)),
        CHECK (attempts BETWEEN 0 AND max_attempts),
        CHECK (expires_at>created_at AND resend_after>=created_at),
        CHECK ((status='consumed')=(consumed_at IS NOT NULL)),
        CHECK (status NOT IN ('ready','consumed') OR provider_reference IS NOT NULL)
      );
      CREATE INDEX auth_otp_phone_cooldown_idx ON auth_otp_challenges(phone_number,resend_after DESC);
      CREATE INDEX auth_otp_session_idx ON auth_otp_challenges(session_id);
      CREATE TABLE auth_otp_usage (
        scope_key text NOT NULL,
        window_start timestamptz NOT NULL,
        used integer NOT NULL DEFAULT 0 CHECK (used>=0),
        PRIMARY KEY(scope_key,window_start)
      );
      CREATE TABLE auth_identity_proof_uses (
        proof_hash text PRIMARY KEY CHECK (proof_hash ~ '^[0-9a-f]{64}$'),
        user_id uuid NOT NULL REFERENCES users(id),
        consumed_at timestamptz NOT NULL DEFAULT now()
      );
    `);
  }
  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE auth_identity_proof_uses, auth_otp_usage, auth_otp_challenges');
  }
}
