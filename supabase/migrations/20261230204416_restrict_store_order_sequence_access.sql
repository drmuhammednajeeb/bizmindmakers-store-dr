-- Restrict direct access to the internal order-number sequence.
-- The create-store-order Edge Function inserts with the service_role key.
-- Its INSERT trigger is SECURITY INVOKER and therefore needs service_role USAGE.
BEGIN;

REVOKE ALL PRIVILEGES
ON SEQUENCE public.store_order_number_seq
FROM anon, authenticated;

-- Prevent future sequences created by the project migration role (postgres)
-- in public from receiving broad Data API role grants by default.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
REVOKE ALL ON SEQUENCES FROM anon, authenticated;

-- The platform-owned supabase_admin role is a superuser and is not a member
-- of postgres. Project migrations cannot alter its default ACL. That ACL is
-- retained as a documented provider-level residual; this migration hardens
-- the existing application sequence and future postgres-owned sequences.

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

  IF EXISTS (
    SELECT 1
    FROM pg_default_acl d
    CROSS JOIN LATERAL aclexplode(d.defaclacl) acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 'public'::regnamespace
      AND d.defaclobjtype = 'S'
      AND acl.grantee IN ('anon'::regrole, 'authenticated'::regrole)
      AND acl.privilege_type IN ('USAGE', 'SELECT', 'UPDATE')
  ) THEN
    RAISE EXCEPTION 'postgres default sequence privileges still include anon or authenticated';
  END IF;
END;
$$;

COMMIT;
