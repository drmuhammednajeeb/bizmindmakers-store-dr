-- Supplemental recovery reference for the live BizMindMakers store schema.
-- This is intentionally NOT a numbered migration and is NOT auto-applied.
-- Review and test in a disposable Supabase project before adopting it as a migration.
-- Assumes the store_orders table exists from the recorded store_orders migrations.

-- ---------------------------------------------------------------------------
-- Central product catalogue
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_products (
  id bigint PRIMARY KEY,
  product jsonb NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.store_products ENABLE ROW LEVEL SECURITY;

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
WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'store_admin') = 'true');

DROP POLICY IF EXISTS "Only store admins can update products" ON public.store_products;
CREATE POLICY "Only store admins can update products"
ON public.store_products
FOR UPDATE
TO authenticated
USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'store_admin') = 'true')
WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'store_admin') = 'true');

DROP POLICY IF EXISTS "Only store admins can delete products" ON public.store_products;
CREATE POLICY "Only store admins can delete products"
ON public.store_products
FOR DELETE
TO authenticated
USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'store_admin') = 'true');

-- ---------------------------------------------------------------------------
-- Order number sequence and rolling per-phone order limit
-- ---------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.store_order_number_seq
  AS bigint
  START WITH 1
  INCREMENT BY 1
  MINVALUE 1
  MAXVALUE 9999
  NO CYCLE
  CACHE 1;

-- Only the server-side order writer needs to consume the sequence.
-- The live project currently grants sequence privileges to anon and
-- authenticated as well; those grants are deliberately not reproduced.
REVOKE ALL ON SEQUENCE public.store_order_number_seq FROM anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.store_order_number_seq TO service_role;

CREATE OR REPLACE FUNCTION public.bm_normalize_order_phone(input_phone text)
RETURNS text
LANGUAGE sql
IMMUTABLE
STRICT
SET search_path TO ''
AS $function$
  SELECT CASE
    WHEN left(d, 5) = '00966' THEN '0' || substring(d FROM 6)
    WHEN left(d, 3) = '966' THEN '0' || substring(d FROM 4)
    WHEN left(d, 1) = '5' AND length(d) = 9 THEN '0' || d
    ELSE d
  END
  FROM (SELECT regexp_replace(input_phone, '[^0-9]', '', 'g') AS d) normalized;
$function$;

CREATE OR REPLACE FUNCTION public.bm_enforce_order_limits_and_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
  normalized_phone text;
  recent_orders integer;
  next_order_number bigint;
BEGIN
  normalized_phone := public.bm_normalize_order_phone(NEW.customer_phone);

  IF normalized_phone IS NULL OR length(normalized_phone) < 8 THEN
    RAISE EXCEPTION USING
      ERRCODE = '22023',
      MESSAGE = 'INVALID_CUSTOMER_PHONE';
  END IF;

  -- Serialize order creation for the same normalized phone number.
  PERFORM pg_advisory_xact_lock(hashtextextended(normalized_phone, 0));

  SELECT count(*)::integer
    INTO recent_orders
  FROM public.store_orders o
  WHERE public.bm_normalize_order_phone(o.customer_phone) = normalized_phone
    AND o.created_at >= now() - interval '24 hours';

  IF recent_orders >= 10 THEN
    RAISE EXCEPTION USING
      ERRCODE = 'P0001',
      MESSAGE = 'ORDER_RATE_LIMIT',
      DETAIL = 'A maximum of 10 orders per phone number is allowed in a rolling 24-hour period.';
  END IF;

  next_order_number := nextval('public.store_order_number_seq');

  IF next_order_number > 9999 THEN
    RAISE EXCEPTION USING
      ERRCODE = '54000',
      MESSAGE = 'ORDER_NUMBER_CAPACITY_REACHED';
  END IF;

  NEW.order_number := 'BM-' || lpad(next_order_number::text, 4, '0');
  RETURN NEW;
END;
$function$;

CREATE INDEX IF NOT EXISTS store_orders_normalized_phone_created_at_idx
ON public.store_orders (
  public.bm_normalize_order_phone(customer_phone),
  created_at DESC
);

DROP TRIGGER IF EXISTS bm_store_orders_limits_and_number ON public.store_orders;
CREATE TRIGGER bm_store_orders_limits_and_number
BEFORE INSERT ON public.store_orders
FOR EACH ROW
EXECUTE FUNCTION public.bm_enforce_order_limits_and_number();
