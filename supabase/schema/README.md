# Database recovery reference

This directory contains supplemental SQL recovered and documented from the connected production schema.

## Files

- `production-recovery-reference.sql`: reference/bootstrap SQL for the product catalogue table, its RLS policies, and the order-number/rate-limit runtime objects.

## Important handling

- This is **not** a numbered Supabase migration.
- It is **not** applied automatically by GitHub Actions.
- It has **not** been executed against the live project.
- It assumes the recorded `store_orders` migrations have already created `public.store_orders`.
- It does not insert, update, or delete customer orders or product rows.
- Test it against a disposable Supabase project before converting it into a numbered migration.

## Production findings recorded on 2026-12-30

- `public.store_products` exists with `id bigint primary key`, `product jsonb not null`, `sort_order integer not null default 0`, and `updated_at timestamptz not null default now()`.
- Both `store_products` and `store_orders` have RLS enabled.
- `store_products` has public read access and admin-only authenticated insert/update/delete policies based on `app_metadata.store_admin = true`.
- `store_orders` has admin-only read/update policies based on the same immutable app-metadata claim.
- Order creation uses `store_order_number_seq`, `bm_normalize_order_phone(text)`, and `bm_enforce_order_limits_and_number()`.
- The order trigger serializes inserts by normalized phone, enforces a maximum of 10 orders in a rolling 24-hour period, and assigns `BM-0001` through `BM-9999` order numbers.
- The live sequence currently grants sequence privileges to `anon` and `authenticated`, although public visitors and admin browser sessions do not need to consume order numbers. The reference SQL removes those grants and keeps sequence use for `service_role`.

## Separate platform configuration finding

Supabase Security Advisor reported **Leaked Password Protection Disabled**. This is an Auth project setting, not a SQL schema object; it must be enabled and verified in Supabase Auth settings. No Auth configuration was changed during this recovery.
