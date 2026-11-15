-- Kushwah Fast Food V3 - Supabase setup
-- Run this in Supabase SQL Editor if these columns/policies are not already present.

-- Orders must contain the browser ID because customer authentication is intentionally disabled.
alter table public.orders
  add column if not exists browser_id text;

create index if not exists orders_browser_id_idx
  on public.orders(browser_id);

-- Order items need custom notes if you use notes from the cart.
alter table public.order_items
  add column if not exists custom_notes text;

-- Enable realtime for order status updates.
alter table public.orders replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.orders;
exception
  when duplicate_object then null;
end $$;

-- MVP policies:
-- INSERT is open because customers have no account/authentication.
-- SELECT is limited at the application query level by browser_id.
-- IMPORTANT: browser_id is NOT authentication. For production, use auth or a server-side
-- tracking token/RPC before exposing real customer data publicly.
drop policy if exists "public can insert orders" on public.orders;
create policy "public can insert orders"
on public.orders for insert
to anon, authenticated
with check (true);

drop policy if exists "public can read orders" on public.orders;
create policy "public can read orders"
on public.orders for select
to anon, authenticated
using (true);

drop policy if exists "public can insert order items" on public.order_items;
create policy "public can insert order items"
on public.order_items for insert
to anon, authenticated
with check (true);

drop policy if exists "public can read order items" on public.order_items;
create policy "public can read order items"
on public.order_items for select
to anon, authenticated
using (true);

-- If RLS is disabled on these tables, enable it first:
-- alter table public.orders enable row level security;
-- alter table public.order_items enable row level security;
