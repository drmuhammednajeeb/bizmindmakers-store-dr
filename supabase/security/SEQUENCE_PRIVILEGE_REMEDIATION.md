# Order sequence privilege remediation

**Inspection date:** 2026-12-30  
**Scope:** public.store_order_number_seq and future public-schema sequences.

## What was verified

The live project was inspected read-only. The current postgres role:

- is not a superuser;
- is not a member of supabase_admin;
- cannot change default privileges owned by supabase_admin.

The live supabase_admin role is a superuser. Both postgres and supabase_admin currently have default sequence ACL entries in schema public that include grants to anon and authenticated.

## What the migration does

20261230204416_restrict_store_order_sequence_access.sql:

1. Revokes all existing privileges on public.store_order_number_seq from anon and authenticated.
2. Revokes future default sequence grants to those roles for sequences created by postgres in schema public.
3. Grants USAGE to service_role, required by the SECURITY INVOKER order-number trigger when the Edge Function inserts an order.
4. Asserts that anon and authenticated have no privileges on the current sequence, that service_role retains USAGE, and that the postgres default ACL no longer grants sequence access to the public API roles.

## Residual platform-level limitation

A project migration executed as postgres cannot alter the default ACL owned by supabase_admin, because postgres is neither a superuser nor a member of that role. The migration deliberately does not attempt an unsafe privilege escalation or silently skip a failed statement.

The supabase_admin default ACL therefore remains a provider-level residual. Supabase platform administration is required to remove the anon and authenticated sequence grants from that role's default ACL in schema public. This may affect future sequences created by that platform role; it does not negate the explicit revocation on the current application sequence once the migration is applied.

**Suggested support request:** Please remove USAGE, SELECT, and UPDATE default privileges for anon and authenticated on sequences created by supabase_admin in schema public, while preserving the privileges required by service_role and platform operations.

## Deployment state

This migration is committed to GitHub source only. It has **not** been applied to the production database. The live sequence grants therefore remain unchanged until a separately reviewed production migration is approved and applied.
