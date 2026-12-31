import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialChatSchema1798675200000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`
      CREATE TABLE users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        username text,
        username_normalized text GENERATED ALWAYS AS
          (normalize(casefold(normalize(btrim(username), NFC) COLLATE pg_unicode_fast), NFC)) STORED,
        display_name text,
        bio text,
        avatar_object_key text,
        status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled','deletion_requested')),
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT users_username_nonblank CHECK (username IS NULL OR
          (length(username_normalized) > 0 AND octet_length(username) <= 512 AND octet_length(username_normalized) <= 512)),
        CONSTRAINT users_username_unique UNIQUE (username_normalized)
      );

      CREATE TABLE user_settings (
        user_id uuid PRIMARY KEY REFERENCES users(id),
        receive_language text NOT NULL CHECK (receive_language IN ('vi','en','ja')),
        interface_language text NOT NULL CHECK (interface_language IN ('vi','en','ja')),
        version bigint NOT NULL DEFAULT 1 CHECK (version > 0),
        updated_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE FUNCTION keep_user_id() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.id IS DISTINCT FROM OLD.id THEN
          RAISE EXCEPTION 'Account ID is immutable' USING ERRCODE='23514';
        END IF;
        NEW.updated_at := now();
        RETURN NEW;
      END $$;
      CREATE TRIGGER users_keep_id BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION keep_user_id();

      CREATE FUNCTION version_user_settings() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
          RAISE EXCEPTION 'Settings owner is immutable' USING ERRCODE='23514';
        END IF;
        NEW.version := OLD.version + CASE WHEN (NEW.receive_language, NEW.interface_language)
          IS DISTINCT FROM (OLD.receive_language, OLD.interface_language) THEN 1 ELSE 0 END;
        NEW.updated_at := now();
        RETURN NEW;
      END $$;
      CREATE TRIGGER settings_version BEFORE UPDATE ON user_settings FOR EACH ROW EXECUTE FUNCTION version_user_settings();

      CREATE TABLE auth_identities (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        provider text NOT NULL CHECK (length(btrim(provider)) > 0),
        provider_subject text NOT NULL CHECK (length(btrim(provider_subject)) > 0),
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (provider, provider_subject)
      );
      CREATE INDEX auth_identities_user_idx ON auth_identities(user_id);

      CREATE TABLE user_sessions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL REFERENCES users(id),
        refresh_token_hash text NOT NULL UNIQUE CHECK (length(refresh_token_hash) > 0),
        device_id text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL,
        revoked_at timestamptz,
        CHECK (expires_at > created_at AND (revoked_at IS NULL OR revoked_at >= created_at)),
        UNIQUE (id,user_id)
      );
      CREATE INDEX user_sessions_user_idx ON user_sessions(user_id);

      CREATE TABLE follows (
        follower_id uuid NOT NULL REFERENCES users(id),
        followed_id uuid NOT NULL REFERENCES users(id),
        created_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (follower_id, followed_id),
        CHECK (follower_id <> followed_id)
      );
      CREATE INDEX follows_followed_idx ON follows(followed_id, follower_id);
      CREATE TABLE blocks (
        blocker_id uuid NOT NULL REFERENCES users(id),
        blocked_id uuid NOT NULL REFERENCES users(id),
        created_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (blocker_id, blocked_id),
        CHECK (blocker_id <> blocked_id)
      );
      CREATE INDEX blocks_blocked_idx ON blocks(blocked_id, blocker_id);

      CREATE TABLE conversations (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_low uuid NOT NULL REFERENCES users(id),
        user_high uuid NOT NULL REFERENCES users(id),
        last_sequence bigint NOT NULL DEFAULT 0 CHECK (last_sequence >= 0),
        created_at timestamptz NOT NULL DEFAULT now(),
        CHECK (user_low < user_high),
        UNIQUE (user_low,user_high),
        UNIQUE (id,user_low,user_high)
      );
      CREATE INDEX conversations_high_idx ON conversations(user_high);
      CREATE TABLE conversation_members (
        conversation_id uuid NOT NULL,
        user_id uuid NOT NULL REFERENCES users(id),
        user_low uuid NOT NULL,
        user_high uuid NOT NULL,
        request_state text CHECK (request_state IN ('pending','accepted','declined')),
        hidden_through_sequence bigint NOT NULL DEFAULT 0 CHECK (hidden_through_sequence >= 0),
        PRIMARY KEY (conversation_id,user_id),
        FOREIGN KEY (conversation_id,user_low,user_high) REFERENCES conversations(id,user_low,user_high),
        CHECK (user_id IN (user_low,user_high))
      );
      CREATE INDEX conversation_members_user_idx ON conversation_members(user_id,conversation_id);
      CREATE FUNCTION populate_direct_members() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        INSERT INTO conversation_members(conversation_id,user_id,user_low,user_high)
          VALUES (NEW.id,NEW.user_low,NEW.user_low,NEW.user_high),
                 (NEW.id,NEW.user_high,NEW.user_low,NEW.user_high);
        RETURN NEW;
      END $$;
      CREATE TRIGGER direct_members AFTER INSERT ON conversations FOR EACH ROW EXECUTE FUNCTION populate_direct_members();

      CREATE TABLE attachments (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id uuid NOT NULL,
        uploader_id uuid NOT NULL,
        object_key text NOT NULL UNIQUE CHECK (length(btrim(object_key)) > 0),
        mime_type text NOT NULL CHECK (mime_type LIKE 'image/%'),
        byte_size bigint NOT NULL CHECK (byte_size > 0),
        status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','ready','rejected','deleted')),
        created_at timestamptz NOT NULL DEFAULT now(),
        verified_at timestamptz,
        CHECK (status <> 'ready' OR verified_at IS NOT NULL),
        FOREIGN KEY (conversation_id,uploader_id) REFERENCES conversation_members(conversation_id,user_id),
        UNIQUE (id,conversation_id,uploader_id)
      );
      CREATE INDEX attachments_pending_idx ON attachments(created_at) WHERE status='pending';

      CREATE TABLE messages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id uuid NOT NULL,
        sender_id uuid NOT NULL,
        recipient_id uuid NOT NULL,
        client_message_id uuid NOT NULL,
        sequence bigint NOT NULL CHECK (sequence > 0),
        kind text NOT NULL CHECK (kind IN ('text','image')),
        original_text text,
        attachment_id uuid UNIQUE,
        target_language text CHECK (target_language IN ('vi','en','ja')),
        settings_version bigint CHECK (settings_version > 0),
        reply_to_id uuid,
        created_at timestamptz NOT NULL DEFAULT now(),
        revoked_at timestamptz,
        CHECK (sender_id <> recipient_id),
        CHECK ((kind='text' AND original_text IS NOT NULL AND length(original_text)>0 AND attachment_id IS NULL
          AND target_language IS NOT NULL AND settings_version IS NOT NULL)
          OR (kind='image' AND original_text IS NULL AND attachment_id IS NOT NULL
          AND target_language IS NULL AND settings_version IS NULL)),
        CHECK (reply_to_id IS NULL OR reply_to_id <> id),
        FOREIGN KEY (conversation_id,sender_id) REFERENCES conversation_members(conversation_id,user_id),
        FOREIGN KEY (conversation_id,recipient_id) REFERENCES conversation_members(conversation_id,user_id),
        FOREIGN KEY (attachment_id,conversation_id,sender_id) REFERENCES attachments(id,conversation_id,uploader_id),
        UNIQUE (sender_id,client_message_id),
        UNIQUE (conversation_id,sequence),
        UNIQUE (id,conversation_id),
        UNIQUE (id,recipient_id,target_language,settings_version),
        FOREIGN KEY (reply_to_id,conversation_id) REFERENCES messages(id,conversation_id)
      );
      CREATE INDEX messages_recipient_idx ON messages(recipient_id,conversation_id,sequence);

      CREATE FUNCTION accept_message_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.kind='text' THEN
          SELECT receive_language,version INTO NEW.target_language,NEW.settings_version
            FROM user_settings WHERE user_id=NEW.recipient_id FOR SHARE;
          IF NOT FOUND THEN
            RAISE EXCEPTION 'Recipient settings required' USING ERRCODE='23503';
          END IF;
        ELSIF NEW.kind='image' THEN
          IF NOT EXISTS (SELECT 1 FROM attachments WHERE id=NEW.attachment_id
            AND conversation_id=NEW.conversation_id AND uploader_id=NEW.sender_id AND status='ready' FOR SHARE) THEN
            RAISE EXCEPTION 'Verified owned attachment required' USING ERRCODE='23514';
          END IF;
          NEW.target_language:=NULL; NEW.settings_version:=NULL;
        END IF;
        UPDATE conversations SET last_sequence=last_sequence+1 WHERE id=NEW.conversation_id
          RETURNING last_sequence INTO NEW.sequence;
        RETURN NEW;
      END $$;
      CREATE TRIGGER message_accept BEFORE INSERT ON messages FOR EACH ROW EXECUTE FUNCTION accept_message_snapshot();

      CREATE FUNCTION keep_message_identity() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF (NEW.id,NEW.conversation_id,NEW.sender_id,NEW.recipient_id,NEW.client_message_id,NEW.sequence,
            NEW.kind,NEW.target_language,NEW.settings_version,NEW.created_at,NEW.original_text,NEW.attachment_id,NEW.reply_to_id)
          IS DISTINCT FROM
           (OLD.id,OLD.conversation_id,OLD.sender_id,OLD.recipient_id,OLD.client_message_id,OLD.sequence,
            OLD.kind,OLD.target_language,OLD.settings_version,OLD.created_at,OLD.original_text,OLD.attachment_id,OLD.reply_to_id) THEN
          RAISE EXCEPTION 'Accepted message identity/content/snapshot is immutable' USING ERRCODE='23514';
        END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER message_identity BEFORE UPDATE ON messages FOR EACH ROW EXECUTE FUNCTION keep_message_identity();

      CREATE TABLE message_translations (
        message_id uuid PRIMARY KEY,
        recipient_id uuid NOT NULL,
        target_language text NOT NULL CHECK (target_language IN ('vi','en','ja')),
        settings_version bigint NOT NULL CHECK (settings_version > 0),
        source_language text,
        translated_text text,
        provider text,
        status text NOT NULL DEFAULT 'pending'
          CHECK (status IN ('pending','processing','translated','not_needed','failed','quota_exceeded')),
        updated_at timestamptz NOT NULL DEFAULT now(),
        FOREIGN KEY (message_id,recipient_id,target_language,settings_version)
          REFERENCES messages(id,recipient_id,target_language,settings_version),
        CHECK (status <> 'translated' OR (translated_text IS NOT NULL AND provider IS NOT NULL))
      );
      CREATE FUNCTION keep_translation_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF (NEW.message_id,NEW.recipient_id,NEW.target_language,NEW.settings_version)
          IS DISTINCT FROM (OLD.message_id,OLD.recipient_id,OLD.target_language,OLD.settings_version) THEN
          RAISE EXCEPTION 'Translation snapshot is immutable' USING ERRCODE='23514';
        END IF;
        NEW.updated_at:=now();
        RETURN NEW;
      END $$;
      CREATE TRIGGER translation_snapshot BEFORE UPDATE ON message_translations
        FOR EACH ROW EXECUTE FUNCTION keep_translation_snapshot();

      CREATE TABLE message_receipts (
        conversation_id uuid NOT NULL,
        user_id uuid NOT NULL,
        received_through_sequence bigint NOT NULL DEFAULT 0,
        read_through_sequence bigint NOT NULL DEFAULT 0,
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (conversation_id,user_id),
        FOREIGN KEY (conversation_id,user_id) REFERENCES conversation_members(conversation_id,user_id),
        CHECK (received_through_sequence >= read_through_sequence AND read_through_sequence >= 0)
      );

      CREATE FUNCTION validate_receipt_cursor() RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE current_sequence bigint;
      BEGIN
        SELECT last_sequence INTO current_sequence FROM conversations WHERE id=NEW.conversation_id;
        IF NEW.received_through_sequence > current_sequence THEN
          RAISE EXCEPTION 'Receipt cannot advance beyond conversation' USING ERRCODE='23514';
        END IF;
        IF TG_OP='UPDATE' THEN
          IF (NEW.conversation_id,NEW.user_id) IS DISTINCT FROM (OLD.conversation_id,OLD.user_id)
            OR NEW.received_through_sequence < OLD.received_through_sequence
            OR NEW.read_through_sequence < OLD.read_through_sequence THEN
            RAISE EXCEPTION 'Receipt cursor cannot move backwards or change member' USING ERRCODE='23514';
          END IF;
        END IF;
        NEW.updated_at:=now();
        RETURN NEW;
      END $$;
      CREATE TRIGGER receipt_cursor BEFORE INSERT OR UPDATE ON message_receipts
        FOR EACH ROW EXECUTE FUNCTION validate_receipt_cursor();

      CREATE TABLE device_tokens (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        session_id uuid NOT NULL,
        user_id uuid NOT NULL,
        provider text NOT NULL,
        token text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        revoked_at timestamptz,
        FOREIGN KEY (session_id,user_id) REFERENCES user_sessions(id,user_id),
        UNIQUE (provider,token)
      );
      CREATE INDEX device_tokens_user_idx ON device_tokens(user_id);

      CREATE TABLE translation_jobs (
        message_id uuid PRIMARY KEY REFERENCES message_translations(message_id),
        status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','completed','failed','cancelled')),
        attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
        next_attempt_at timestamptz NOT NULL DEFAULT now(),
        lease_id uuid,
        lease_until timestamptz,
        last_error_code text,
        created_at timestamptz NOT NULL DEFAULT now(),
        CHECK ((status='processing' AND lease_id IS NOT NULL AND lease_until IS NOT NULL)
          OR (status<>'processing' AND lease_id IS NULL AND lease_until IS NULL))
      );
      CREATE INDEX translation_jobs_pending_idx ON translation_jobs(next_attempt_at) WHERE status='pending';
      CREATE INDEX translation_jobs_lease_idx ON translation_jobs(lease_until) WHERE status='processing';

      CREATE TABLE outbox_events (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        event_type text NOT NULL,
        conversation_id uuid NOT NULL REFERENCES conversations(id),
        message_id uuid,
        created_at timestamptz NOT NULL DEFAULT now(),
        available_at timestamptz NOT NULL DEFAULT now(),
        processed_at timestamptz,
        attempts integer NOT NULL DEFAULT 0 CHECK (attempts>=0),
        lease_id uuid,
        lease_until timestamptz,
        last_error_code text,
        FOREIGN KEY (message_id,conversation_id) REFERENCES messages(id,conversation_id),
        CHECK ((lease_id IS NULL) = (lease_until IS NULL)),
        CHECK (processed_at IS NULL OR lease_id IS NULL)
      );
      CREATE INDEX outbox_pending_idx ON outbox_events(available_at,created_at) WHERE processed_at IS NULL;

      CREATE TABLE usage_counters (
        user_id uuid NOT NULL REFERENCES users(id),
        metric text NOT NULL CHECK (metric IN ('translation_characters','sms','upload_bytes','download_bytes')),
        period_start timestamptz NOT NULL,
        period_end timestamptz NOT NULL,
        used bigint NOT NULL DEFAULT 0 CHECK (used>=0),
        PRIMARY KEY (user_id,metric,period_start),
        CHECK (period_end>period_start)
      );

      CREATE TABLE reports (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        reporter_id uuid NOT NULL REFERENCES users(id),
        reported_user_id uuid REFERENCES users(id),
        reported_message_id uuid REFERENCES messages(id),
        reason text NOT NULL CHECK (length(btrim(reason))>0),
        status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewing','resolved','dismissed')),
        created_at timestamptz NOT NULL DEFAULT now(),
        CHECK (reported_user_id IS NOT NULL OR reported_message_id IS NOT NULL)
      );
      CREATE INDEX reports_pending_idx ON reports(status,created_at);
    `);
  }

  async down(runner: QueryRunner): Promise<void> {
    const [row] = await runner.query('SELECT current_database() AS name');
    if (process.env.NODE_ENV !== 'test' || !/^translated_app_test_[a-f0-9]{24}$/.test(row?.name ?? '')) {
      throw new Error('Initial schema rollback is only allowed in a disposable test database.');
    }
    await runner.query(`
      DROP TABLE reports, usage_counters, outbox_events, translation_jobs, device_tokens,
        message_receipts, message_translations, messages, attachments, conversation_members,
        conversations, blocks, follows, user_sessions, auth_identities, user_settings, users;
      DROP FUNCTION validate_receipt_cursor(), keep_translation_snapshot(), keep_message_identity(), accept_message_snapshot(),
        populate_direct_members(), version_user_settings(), keep_user_id();
    `);
  }
}
