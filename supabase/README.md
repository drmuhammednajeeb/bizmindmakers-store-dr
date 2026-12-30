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

## Recovered migration chain

Three migrations were generated with the pinned Supabase CLI and reviewed against the live schema:

- `20261230163605_create_store_products_table.sql` — recreates the table, grants, and RLS policies. It intentionally does not seed product rows.
- `20261230163607_restore_store_order_numbering_and_rate_limit.sql` — restores the order-number sequence, phone normalization/rate-limit functions, and the INSERT trigger.
- `20261230204416_restrict_store_order_sequence_access.sql` — revokes sequence privileges from `anon` and `authenticated`, preserves `service_role` usage, and removes future default grants for sequences created by `postgres`.

The first two files are timestamped before the existing `20261230163610_optimize_store_admin_rls_jwt_initplan.sql` migration because that migration depends on `store_products` and `bm_normalize_order_phone`. CI replayed the complete migration chain on an isolated local Supabase database in timestamp order, and the local database reported that it was up to date. The remote migration history was checked separately: the four pre-existing migrations remain recorded in production, while these three new migrations remain pending. A production CLI dry-run is still required before applying them.

The 53 live product records were not copied into the migration. A fresh environment still needs a separately reviewed product-data bootstrap strategy.

## Security limitation

The project migration role cannot change default sequence privileges owned by the platform's `supabase_admin` superuser. The migration secures the current application sequence and future `postgres`-owned sequences, but the `supabase_admin` default ACL remains a provider-level residual. See [sequence privilege remediation](./security/SEQUENCE_PRIVILEGE_REMEDIATION.md).

## Production status

No migration has been applied to the live database, and no Edge Function has been deployed as part of this recovery. The production schema, product records, and order records remain untouched by these source changes. Before applying the migrations, inspect the remote migration list and a CLI dry-run; handle the `supabase_admin` default-ACL residual with Supabase platform support.

## Edge Function deployment state

See [functions/DEPLOYMENT_STATUS.md](./functions/DEPLOYMENT_STATUS.md) for the read-only live version inventory and source-drift checklist recorded on 2026-12-30.
