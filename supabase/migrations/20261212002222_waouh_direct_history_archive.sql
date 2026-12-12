-- Presentation-only archival: preserves the business state and all message/evidence rows.
ALTER TABLE public.waouh_conversations
  ADD COLUMN IF NOT EXISTS archived_at timestamptz,
  ADD COLUMN IF NOT EXISTS history_cutoff_at timestamptz;
CREATE INDEX IF NOT EXISTS waouh_conversations_active_list_idx
  ON public.waouh_conversations(user_id, updated_at DESC) WHERE archived_at IS NULL;

CREATE OR REPLACE FUNCTION public.waouh_preserve_archive_activity_timestamp()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
BEGIN
 IF NEW.archived_at IS NOT NULL AND NEW.archived_at IS DISTINCT FROM OLD.archived_at THEN
   NEW.updated_at := OLD.updated_at;
 END IF;
 RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS zz_waouh_preserve_archive_activity ON public.waouh_conversations;
CREATE TRIGGER zz_waouh_preserve_archive_activity BEFORE UPDATE ON public.waouh_conversations
FOR EACH ROW EXECUTE FUNCTION public.waouh_preserve_archive_activity_timestamp();

-- Keep the existing writer and its permissions; reopen only for genuinely new messages.
CREATE OR REPLACE FUNCTION public.waouh_bump_conversation_on_message()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
 IF NEW.conversation_id IS NULL THEN RETURN NEW; END IF;
 IF NEW.direction = 'in' THEN
   UPDATE public.waouh_conversations SET
     unread_count = CASE WHEN archived_at IS NOT NULL AND NEW.created_at > archived_at THEN 1 ELSE COALESCE(unread_count,0)+1 END,
     archived_at = CASE WHEN NEW.created_at > archived_at THEN NULL ELSE archived_at END,
     last_inbound_at = NEW.created_at,
     last_message = COALESCE(NEW.text,last_message),
     last_direction = 'in', updated_at = now()
   WHERE id=NEW.conversation_id;
 ELSE
   UPDATE public.waouh_conversations SET
     unread_count = CASE WHEN archived_at IS NOT NULL AND NEW.created_at > archived_at THEN 0 ELSE unread_count END,
     archived_at = CASE WHEN NEW.created_at > archived_at THEN NULL ELSE archived_at END,
     last_message = COALESCE(NEW.text,last_message),
     last_direction = 'out', updated_at = now()
   WHERE id=NEW.conversation_id;
 END IF;
 RETURN NEW;
END;
$$;

-- The requested one-time reset archives the direct history, not Deal Rooms or obligations.
UPDATE public.waouh_conversations
 SET archived_at=transaction_timestamp(), history_cutoff_at=transaction_timestamp()
 WHERE archived_at IS NULL;
