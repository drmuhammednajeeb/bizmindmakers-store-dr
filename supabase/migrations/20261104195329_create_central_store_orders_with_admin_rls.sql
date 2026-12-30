
create table if not exists public.store_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text,
  delivery_city text,
  customer_notes text,
  items jsonb not null,
  subtotal numeric(12,2) not null,
  vat_amount numeric(12,2) not null default 0,
  shipping_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null,
  currency text not null default 'SAR',
  status text not null default 'new'
    check (status in ('new','processing','confirmed','shipping','completed','cancelled')),
  payment_method text not null default 'whatsapp',
  idempotency_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_orders_items_array check (jsonb_typeof(items) = 'array'),
  constraint store_orders_subtotal_nonnegative check (subtotal >= 0),
  constraint store_orders_vat_nonnegative check (vat_amount >= 0),
  constraint store_orders_shipping_nonnegative check (shipping_fee >= 0),
  constraint store_orders_total_nonnegative check (total >= 0),
  constraint store_orders_phone_not_blank check (length(trim(customer_phone)) > 0),
  constraint store_orders_name_not_blank check (length(trim(customer_name)) > 0)
);

create unique index if not exists store_orders_idempotency_key_uidx
  on public.store_orders (idempotency_key)
  where idempotency_key is not null;
create index if not exists store_orders_created_at_idx
  on public.store_orders (created_at desc);
create index if not exists store_orders_status_created_at_idx
  on public.store_orders (status, created_at desc);

create or replace function public.set_store_orders_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists store_orders_set_updated_at on public.store_orders;
create trigger store_orders_set_updated_at
before update on public.store_orders
for each row execute function public.set_store_orders_updated_at();

alter table public.store_orders enable row level security;

revoke all on table public.store_orders from anon, authenticated;
grant select, update on table public.store_orders to authenticated;
grant all on table public.store_orders to service_role;

drop policy if exists "Store admins can read orders" on public.store_orders;
create policy "Store admins can read orders"
on public.store_orders
for select
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'store_admin') = 'true');

drop policy if exists "Store admins can update orders" on public.store_orders;
create policy "Store admins can update orders"
on public.store_orders
for update
to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'store_admin') = 'true')
with check ((select auth.jwt() -> 'app_metadata' ->> 'store_admin') = 'true');
