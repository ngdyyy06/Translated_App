import type { MigrationInterface, QueryRunner } from 'typeorm';

export class SessionRefreshHistory1798761600000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE session_refresh_history (
      token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
      session_id uuid NOT NULL REFERENCES user_sessions(id),
      consumed_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX session_refresh_history_session_idx ON session_refresh_history(session_id);`);
  }
  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE session_refresh_history');
  }
}
