# Store database security remediations

## Order-number sequence grants

The live project inspection on 2026-12-30 found that `anon` and `authenticated` each had `USAGE`, `SELECT`, and `UPDATE` on `public.store_order_number_seq`. The sequence is internal to the order-number trigger and does not need to be exposed to either API role.

The trigger function `public.bm_enforce_order_limits_and_number()` is `SECURITY INVOKER`. The Edge Function inserts orders using the Supabase secret key, which maps to `service_role`; that role must retain `USAGE` so the trigger can call `nextval`.

The reviewed remediation is in [revoke_store_order_sequence_access.sql](./revoke_store_order_sequence_access.sql). It:
- Revokes all sequence privileges from `anon` and `authenticated`.
- Removes those grants from future sequences created by `postgres` and `supabase_admin` in `public`.
- Verifies that both API roles have no remaining sequence privileges.
- Explicitly grants and verifies that `service_role` retains `USAGE`.

**This is a reviewed SQL remediation script, not an applied migration.** It has not been executed against the live project. Convert it into a numbered Supabase migration using the Supabase CLI, test it on a disposable database, and only then schedule production application.
