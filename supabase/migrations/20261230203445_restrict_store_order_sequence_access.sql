-- Restrict direct access to the internal order-number sequence.
-- The create-store-order Edge Function inserts with the service_role key.
-- Its INSERT trigger is SECURITY INVOKER and therefore needs service_role USAGE.
BEGIN;

REVOKE ALL PRIVILEGES
ON SEQUENCE public.store_order_number_seq
FROM anon, authenticated;

-- Prevent future sequences created by postgres in public from receiving
-- broad Data API role grants by default.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
REVOKE ALL ON SEQUENCES FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public
REVOKE ALL ON SEQUENCES FROM anon, authenticated;

-- The trigger runs as service_role through the order Edge Function.
GRANT USAGE ON SEQUENCE public.store_order_number_seq TO service_role;

DO $$
BEGIN
  IF has_sequence_privilege('anon', 'public.store_order_number_seq', 'USAGE')
     OR has_sequence_privilege('anon', 'public.store_order_number_seq', 'SELECT')
     OR has_sequence_privilege('anon', 'public.store_order_number_seq', 'UPDATE') THEN
    RAISE EXCEPTION 'anon still has privileges on store_order_number_seq';
  END IF;

  IF has_sequence_privilege('authenticated', 'public.store_order_number_seq', 'USAGE')
     OR has_sequence_privilege('authenticated', 'public.store_order_number_seq', 'SELECT')
     OR has_sequence_privilege('authenticated', 'public.store_order_number_seq', 'UPDATE') THEN
    RAISE EXCEPTION 'authenticated still has privileges on store_order_number_seq';
  END IF;

  IF NOT has_sequence_privilege('service_role', 'public.store_order_number_seq', 'USAGE') THEN
    RAISE EXCEPTION 'service_role must retain USAGE for the order-number trigger';
  END IF;
END;
$$;

COMMIT;
