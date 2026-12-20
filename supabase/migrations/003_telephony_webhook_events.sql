-- Migration 003: Secure telephony webhook event tracking

CREATE TABLE IF NOT EXISTS public.telephony_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  provider text NOT NULL DEFAULT 'twilio',
  provider_event_id text NOT NULL,
  event_type text NOT NULL,

  status text NOT NULL DEFAULT 'received'
    CHECK (status IN ('received', 'processing', 'completed', 'failed')),

  caller_phone_suffix text
    CHECK (
      caller_phone_suffix IS NULL
      OR caller_phone_suffix ~ '^[0-9]{4}$'
    ),

  created_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,

  UNIQUE (provider, provider_event_id, event_type)
);

-- Keep webhook event data private.
ALTER TABLE public.telephony_webhook_events ENABLE ROW LEVEL SECURITY;

-- Only the server-side service role can access this table.
REVOKE ALL ON public.telephony_webhook_events
FROM anon, authenticated;

GRANT ALL ON public.telephony_webhook_events
TO service_role;

COMMENT ON TABLE public.telephony_webhook_events IS
'Private event ledger for idempotent telephony webhook processing.';

