# store-products Edge Function

## Source recovery record

- Supabase function: `store-products`
- Deployed version observed: `6`
- Deployed source SHA-256: `6b45d3ad34df07da5fead5800a25b15abc23b6603ff29ca44deee79116b0da50`
- Recovery date: 2026-12-30
- The `index.ts` file in this directory was recovered byte-for-byte from the deployed function.
- Recovery does not deploy or modify the live function.

## API contract

| Method | Access | Purpose |
| --- | --- | --- |
| GET | Public catalogue read | Returns `{ "products": [...] }`, ordered by `sort_order` then `id`. |
| POST | Supabase user session with `app_metadata.store_admin === true` | Upserts one product using `{ "product": { ... } }`, or bulk upserts using `{ "action": "bulk_upsert", "products": [...] }`. |
| DELETE | Supabase user session with `app_metadata.store_admin === true` | Deletes a product using `{ "id": number }`. |
| OPTIONS | CORS preflight | Returns the configured CORS response. |

## Data model

The function reads and writes `public.store_products`:

- `id`: positive integer primary key
- `product`: JSONB product payload
- `sort_order`: integer ordering field
- `updated_at`: timestamp

The function is configured with JWT gateway verification disabled in Supabase; write requests perform their own access-token validation against Supabase Auth and check the immutable `app_metadata.store_admin` claim. Do not remove this in-function authorization check.

## Operational notes

- Runtime secrets are read from Supabase environment variables; no secret values are stored in this repository.
- The function uses the Supabase REST API and the project's secret key server-side for privileged writes.
- Do not deploy this recovered source until it has been reviewed against the live function and tested in a non-production environment.

## Product write validation

The recovered source now validates catalogue writes before sending them to Postgres:

- Positive numeric safe-integer ID, matching the row ID.
- Non-empty Arabic and English names, category, and image reference.
- Numeric, finite, non-negative retail price and CC points.
- Non-negative integer sort order.
- Maximum 64 KB per product JSON payload.
- Bulk upsert accepts 1–250 products, rejects duplicate IDs, and caps the full JSON batch at 1 MB.

Invalid admin payloads return HTTP 400. The current 53-product catalogue was checked read-only and satisfies these field/type constraints. This source change is not active in the deployed Edge Function until a separate deployment is performed.

### Concurrent product creation

New products use an insert-only request. If two administrators calculate the same next ID at the same time, the first insert succeeds and the second receives HTTP 409 with a refresh-and-retry message. Existing products continue to use the upsert path. This prevents a concurrent create from silently overwriting another newly created product.
