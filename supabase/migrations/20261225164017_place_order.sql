-- Checkout moves into the database. Until now the browser inserted the order
-- row itself, total and prices included, so anyone could pay what they liked.
-- place_order takes only which colours and how many; prices come from
-- `catalog` (discounts included), and the order, its snapshot and the sales
-- counts are written in one transaction.

create function public.place_order(items jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  buyer uuid := auth.uid();
  new_order_id bigint;
  requested integer;
  found integer;
begin
  if buyer is null then
    raise exception 'Sign in to place an order' using errcode = '42501';
  end if;

  if jsonb_typeof(items) is distinct from 'array'
     or jsonb_array_length(items) = 0 then
    raise exception 'An order needs at least one item' using errcode = '22023';
  end if;

  -- Every line needs a whole variant id and a quantity of at least 1: a
  -- negative quantity would lower the total.
  if exists (
    select 1
    from jsonb_array_elements(items) as e
    where jsonb_typeof(e -> 'variant_id') is distinct from 'number'
       or jsonb_typeof(e -> 'quantity') is distinct from 'number'
       or (e ->> 'variant_id')::numeric % 1 <> 0
       or (e ->> 'quantity')::numeric % 1 <> 0
       or (e ->> 'quantity')::numeric < 1
  ) then
    raise exception 'Each item needs a variant_id and a quantity of at least 1'
      using errcode = '22023';
  end if;

  -- One line per colour (duplicates merged), kept in cart order. A CTE in
  -- each statement rather than a temporary table: a definer function should
  -- not create objects in the caller's temp schema, and the table would clash
  -- if this ran twice in one transaction.
  select count(*), count(c.variant_id)
  into requested, found
  from (
    select (e ->> 'variant_id')::bigint as variant_id
    from jsonb_array_elements(items) as e
    group by 1
  ) as l
  left join public.catalog as c on c.variant_id = l.variant_id;

  if found <> requested then
    raise exception 'Some items are no longer available' using errcode = 'P0002';
  end if;

  with lines as (
    select
      (e ->> 'variant_id')::bigint as variant_id,
      sum((e ->> 'quantity')::integer) as quantity,
      min(ord) as ord
    from jsonb_array_elements(items) with ordinality as t(e, ord)
    group by 1
  ),
  priced as (
    select l.*, c.name, c.color, c.final_price, c.category, c.created_at,
           c.description, c.image_url
    from lines as l
    join public.catalog as c on c.variant_id = l.variant_id
  ),
  -- The total is the items' subtotal, as it was for orders placed from the
  -- browser; delivery is added on screen only. Snapshot keys are the ones the
  -- browser used to write, plus color, so order detail reads old and new
  -- orders alike. productId is the variant id.
  new_order as (
    insert into public.orders (user_id, item, total_price)
    select
      buyer,
      jsonb_agg(
        jsonb_build_object(
          'productId', p.variant_id,
          'name', p.name,
          'color', p.color,
          'price', p.final_price,
          'quantity', p.quantity,
          'category', p.category,
          'created_at', p.created_at,
          'description', p.description,
          'image_url', p.image_url
        )
        order by p.ord
      ),
      sum(p.final_price * p.quantity)
    from priced as p
    returning id
  ),
  sales as (
    update public.product_variants as v
    set sales_number = v.sales_number + l.quantity
    from lines as l
    where v.id = l.variant_id
  )
  select id into new_order_id from new_order;

  return new_order_id;
end;
$$;

revoke all on function public.place_order(jsonb) from public, anon;
grant execute on function public.place_order(jsonb) to authenticated;

-- Orders are now only written by place_order (which runs as its owner), so
-- clients lose the direct insert; otherwise the old path, prices from the
-- browser, would stay open next to the new one. Reading your own orders is
-- unchanged (the "Users can view their own orders" policy).
drop policy "Users can create their own orders" on public.orders;
revoke all on table public.orders from anon, authenticated;
grant select on table public.orders to authenticated;
revoke all on sequence public.orders_id_seq from anon, authenticated;
