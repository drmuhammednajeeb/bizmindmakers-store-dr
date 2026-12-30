# Supabase project structure and recovery notes

## Migration history restored on 2026-12-30

The following migration records were read from `supabase_migrations.schema_migrations` in the connected project and restored byte-for-byte into this repository:

- `20261104195329_create_central_store_orders_with_admin_rls.sql`
- `20261228162434_add_store_guest_discount_fields.sql`

The later Vault and RLS/index migrations were already present in this repository.

## Current live `public.store_products` table snapshot

Read-only inspection of the connected project on 2026-12-30 found:

| Property | Observed value |
| --- | --- |
| RLS | Enabled |
| Columns | `id bigint primary key`, `product jsonb`, `sort_order integer default 0`, `updated_at timestamptz default now()` |
| Secondary indexes | None observed |
| Triggers | None observed |
| Public read policy | `anon` and `authenticated` can select |
| Admin write policies | Insert, update, and delete require `auth.jwt()->app_metadata->>store_admin = 'true'` |
| Product records | 53 at inspection time |

**Important migration gap:** the connected project's migration history does not contain a migration that creates `public.store_products`. The table appears to have been provisioned outside the recorded migration history. A fresh project therefore cannot reproduce the product table from the four recorded migrations alone.

Do not infer that the absence of a create-table migration means the live table is absent. It is present and actively used by the storefront and the `store-products` Edge Function.

## Safe next step

Before creating a new baseline migration for `store_products`, generate and review it using the Supabase CLI against a clean development project. Confirm the exact grants, RLS policies, and data bootstrap strategy first. No database schema or data was changed during this inspection.

## Edge Function deployment state

See [functions/DEPLOYMENT_STATUS.md](./functions/DEPLOYMENT_STATUS.md) for the read-only live version inventory and source-drift checklist recorded on 2026-12-30.
