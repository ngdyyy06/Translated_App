import type { MigrationInterface, QueryRunner } from 'typeorm';
export class ContactRequests1798768800000 implements MigrationInterface {
  async up(runner:QueryRunner):Promise<void> {
    await runner.query(`CREATE TABLE contact_requests (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      conversation_id uuid NOT NULL REFERENCES conversations(id),
      requester_id uuid NOT NULL,
      recipient_id uuid NOT NULL,
      state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','declined')),
      version bigint NOT NULL DEFAULT 1 CHECK(version>0),
      text_used integer NOT NULL DEFAULT 0,
      text_limit integer NOT NULL DEFAULT 1 CHECK(text_limit=1),
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE(conversation_id,requester_id),
      FOREIGN KEY(conversation_id,requester_id) REFERENCES conversation_members(conversation_id,user_id),
      FOREIGN KEY(conversation_id,recipient_id) REFERENCES conversation_members(conversation_id,user_id),
      CHECK(requester_id<>recipient_id), CHECK(text_used>=0 AND text_used<=text_limit)
    ); CREATE INDEX contact_requests_inbox_idx ON contact_requests(recipient_id,state,id);`);
  }
  async down(runner:QueryRunner):Promise<void> {await runner.query('DROP TABLE contact_requests');}
}
