ALTER TABLE public.user_consents ALTER COLUMN notifications_messages SET DEFAULT true;
UPDATE public.user_consents SET notifications_messages = true WHERE notifications_messages = false;

CREATE TABLE public.messaging_activity (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_active_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.messaging_activity TO service_role;
ALTER TABLE public.messaging_activity ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.message_email_alerts (
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_sent_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, recipient_id)
);
GRANT ALL ON public.message_email_alerts TO service_role;
ALTER TABLE public.message_email_alerts ENABLE ROW LEVEL SECURITY;