import type { MigrationInterface,QueryRunner } from 'typeorm';
export class MessageAcceptance1798772400000 implements MigrationInterface {
  name='MessageAcceptance1798772400000';
  async up(q:QueryRunner):Promise<void> {
    await q.query(`ALTER TABLE messages ADD COLUMN message_version bigint NOT NULL DEFAULT 1 CHECK(message_version>0),
      ADD COLUMN contact_mode text NOT NULL DEFAULT 'direct' CHECK(contact_mode IN ('direct','request')),
      ADD COLUMN contact_request_id uuid REFERENCES contact_requests(id),
      ADD COLUMN contact_request_version bigint CHECK(contact_request_version>0),ADD COLUMN accepted_at timestamptz;
      UPDATE messages SET accepted_at=created_at;
      ALTER TABLE messages ALTER COLUMN accepted_at SET DEFAULT clock_timestamp(), ALTER COLUMN accepted_at SET NOT NULL;
      ALTER TABLE messages ADD CONSTRAINT message_contact_snapshot CHECK(
        (contact_mode='direct' AND contact_request_id IS NULL AND contact_request_version IS NULL) OR
        (contact_mode='request' AND contact_request_id IS NOT NULL AND contact_request_version IS NOT NULL));
      CREATE INDEX messages_sender_rate_idx ON messages(sender_id,accepted_at);
      CREATE FUNCTION keep_message_contact() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
        IF TG_OP='UPDATE' THEN
          IF (NEW.contact_mode,NEW.contact_request_id,NEW.contact_request_version) IS DISTINCT FROM
             (OLD.contact_mode,OLD.contact_request_id,OLD.contact_request_version) THEN
            RAISE EXCEPTION 'Message contact snapshot is immutable' USING ERRCODE='23514';
          END IF;
        ELSIF NEW.contact_mode='request' THEN
          IF NOT EXISTS(SELECT 1 FROM contact_requests r WHERE r.id=NEW.contact_request_id
            AND r.conversation_id=NEW.conversation_id AND r.requester_id=NEW.sender_id
            AND r.recipient_id=NEW.recipient_id AND r.version=NEW.contact_request_version
            AND r.state='pending' AND r.text_used>0) THEN
            RAISE EXCEPTION 'Matching reserved request required' USING ERRCODE='23514';
          END IF;
        END IF; RETURN NEW;
      END $$;
      CREATE TRIGGER message_contact BEFORE INSERT OR UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION keep_message_contact();
      ALTER TABLE outbox_events ADD COLUMN payload jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(payload)='object');`);
  }
  async down(q:QueryRunner):Promise<void> {
    await q.query(`ALTER TABLE outbox_events DROP COLUMN payload;
      DROP TRIGGER message_contact ON messages; DROP FUNCTION keep_message_contact(); DROP INDEX messages_sender_rate_idx;
      ALTER TABLE messages DROP CONSTRAINT message_contact_snapshot,DROP COLUMN accepted_at,
        DROP COLUMN contact_request_version,DROP COLUMN contact_request_id,DROP COLUMN contact_mode,DROP COLUMN message_version;`);
  }
}
