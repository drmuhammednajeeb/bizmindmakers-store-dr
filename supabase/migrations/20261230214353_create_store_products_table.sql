-- Reconstruct the live public.store_products table for fresh environments.
-- This migration intentionally creates schema only; it does not seed product data.

CREATE TABLE IF NOT EXISTS public.store_products (
  id bigint PRIMARY KEY,
  product jsonb NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.store_products ENABLE ROW LEVEL SECURITY;

-- Match the live Data API grants observed on 2026-12-30.
REVOKE ALL ON TABLE public.store_products FROM anon, authenticated;
GRANT SELECT ON TABLE public.store_products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.store_products TO authenticated;
GRANT ALL ON TABLE public.store_products TO service_role;

DROP POLICY IF EXISTS "Public can read store products" ON public.store_products;
CREATE POLICY "Public can read store products"
ON public.store_products
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Only store admins can insert products" ON public.store_products;
CREATE POLICY "Only store admins can insert products"
ON public.store_products
FOR INSERT
TO authenticated
WITH CHECK ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);

DROP POLICY IF EXISTS "Only store admins can update products" ON public.store_products;
CREATE POLICY "Only store admins can update products"
ON public.store_products
FOR UPDATE
TO authenticated
USING ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text)
WITH CHECK ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);

DROP POLICY IF EXISTS "Only store admins can delete products" ON public.store_products;
CREATE POLICY "Only store admins can delete products"
ON public.store_products
FOR DELETE
TO authenticated
USING ((((SELECT auth.jwt()) -> 'app_metadata'::text) ->> 'store_admin'::text) = 'true'::text);
