# Supabase Edge Function deployment status

**Read-only inventory date:** 2026-12-30  
**Repository source:** main at commit 679d4b50b89ea547f27148ecfd31fc142141647f

## Live deployment inventory

| Function | Live version | Live source SHA-256 | Repository source status |
|---|---:|---|---|
| store-products | 6 | 6b45d3ad34df07da5fead5800a25b15abc23b6603ff29ca44deee79116b0da50 | GitHub source is newer; validation, insert-only create, and delete-confirmation changes are not live |
| create-store-order | 9 | d93cf459b5c1f805847c7e1354fc6b163978248f765b7561daa4c477816d3c28 | GitHub source is newer; shared pricing, idempotency-response, and cart-validation modules are not live |

## Confirmed source drift

### store-products

The live version 6 source still:
- Converts product IDs and numeric fields with permissive Number coercion.
- Uses upsert behavior for both new products and edits.
- Reports delete success without requesting a deleted-row representation.

The repository source now:
- Validates product field types, ID consistency, payload sizes, and batch limits.
- Uses insert-only behavior for new product creation to avoid concurrent ID overwrites.
- Confirms that a delete actually removed a row before returning success.

### create-store-order

The live version 9 source still contains inline pricing calculations and the older duplicate-order response branches. It does not import the repository's shared order-pricing.mjs, order-idempotency.mjs, or order-cart.mjs modules.

The repository source now:
- Uses shared pricing calculations.
- Returns the same complete pricing metadata from both idempotency lookup paths.
- Rejects non-string idempotency keys instead of coercing JSON values.
- Returns a client validation response for malformed cart entries such as null, rather than falling through to the generic server-error path.

## Release controls

1. Keep GitHub main as the source of truth.
2. Require the CI quality gate, including Deno type-checking, before release.
3. Review pending database migrations and security remediations separately from function source.
4. Deploy one function at a time in a controlled release.
5. Re-read the live function inventory and source SHA after deployment.
6. Run smoke tests for public catalogue reads, admin product writes, order creation, duplicate idempotency requests, and order-number generation.

**Important:** this file records a point-in-time inventory. No Edge Function was deployed or changed during the inspection, and the newer GitHub code must not be described as live until a post-deployment version and source check confirms it.
