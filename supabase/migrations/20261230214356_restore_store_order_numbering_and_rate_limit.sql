-- Restore the live order-number sequence and server-side order guards.
-- Fresh environments start at BM-0001; existing environments keep their current sequence value.

CREATE SEQUENCE IF NOT EXISTS public.store_order_number_seq
  AS bigint
  START WITH 1
  INCREMENT BY 1
  MINVALUE 1
  MAXVALUE 9999
  NO CYCLE;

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

DROP TRIGGER IF EXISTS bm_store_orders_limits_and_number ON public.store_orders;
CREATE TRIGGER bm_store_orders_limits_and_number
BEFORE INSERT ON public.store_orders
FOR EACH ROW
EXECUTE FUNCTION public.bm_enforce_order_limits_and_number();
