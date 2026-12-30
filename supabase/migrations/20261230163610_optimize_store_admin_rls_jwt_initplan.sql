-- Optimize the five store-admin RLS policies by evaluating auth.jwt() once per query.
-- The authorization condition remains app_metadata.store_admin = true.
BEGIN;

ALTER POLICY "Store admins can read orders"
ON public.store_orders
USING ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);

ALTER POLICY "Store admins can update orders"
ON public.store_orders
USING ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text)
WITH CHECK ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);

ALTER POLICY "Only store admins can insert products"
ON public.store_products
WITH CHECK ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);

ALTER POLICY "Only store admins can update products"
ON public.store_products
USING ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text)
WITH CHECK ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);

ALTER POLICY "Only store admins can delete products"
ON public.store_products
USING ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);

-- Supports the rolling 24-hour per-phone order-limit lookup.
-- bm_normalize_order_phone(text) is IMMUTABLE, so PostgreSQL can index this expression.
CREATE INDEX IF NOT EXISTS store_orders_normalized_phone_created_at_idx
ON public.store_orders (public.bm_normalize_order_phone(customer_phone), created_at DESC);

COMMIT;
