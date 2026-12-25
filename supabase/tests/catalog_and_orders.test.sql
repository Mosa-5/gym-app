-- Database tests for prices, discounts and checkout: the parts of the
-- variants work that live in SQL, where the frontend tests can't reach.
-- Run against the local stack with `supabase test db`. Uses the seed's
-- products and its fake users alice (...0a) and bob (...0b). Everything runs
-- in one transaction and is rolled back.

begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(25);

-- Discounts on three colours: an active 20% on the navy belt (55.00), an
-- active 20% on the red straps (19.99, to check rounding) and an expired one
-- on the black belt.
update product_variants set discount_percent = 20, discount_ends_at = now() + interval '1 day' where id = 20;
update product_variants set discount_percent = 20, discount_ends_at = now() + interval '1 day' where id = 24;
update product_variants set discount_percent = 30, discount_ends_at = now() - interval '1 minute' where id = 18;

-- catalog: final price

select is(
  (select final_price from catalog where variant_id = 20), 44.00::numeric,
  'an active 20% discount takes 55.00 to 44.00'
);
select is(
  (select discount_active from catalog where variant_id = 20), true,
  'the discount shows as active'
);
select is(
  (select final_price from catalog where variant_id = 24), 15.99::numeric,
  '20% off 19.99 rounds to 15.99'
);
select is(
  (select final_price from catalog where variant_id = 18), 55.00::numeric,
  'an expired discount no longer lowers the price'
);
select is(
  (select discount_active from catalog where variant_id = 18), false,
  'an expired discount shows as inactive'
);
select is(
  (select final_price from catalog where variant_id = 17), 55.00::numeric,
  'a colour with no discount costs the product price'
);

-- catalog: per-product figures shared by all colours

select is(
  (select count(distinct product_sales) from catalog where slug = 'lever-belt'), 1::bigint,
  'every colour of a product reports the same product_sales'
);
select is(
  (select product_sales::bigint from catalog where variant_id = 17),
  (select sum(sales_number)::bigint from product_variants where product_id = 1),
  'product_sales is the sum over the product''s colours'
);
select is(
  (select count(distinct description) from catalog where slug = 'lever-belt'), 1::bigint,
  'every colour of a product shares one description'
);

-- product_variants: constraints

select throws_ok(
  $$insert into product_variants (product_id, color, image_url) values (1, 'navy', '{}')$$,
  '23505', null,
  'a product can''t have the same colour twice'
);
select throws_ok(
  $$update product_variants set discount_percent = 100 where id = 17$$,
  '23514', null,
  'a 100% discount is refused'
);

-- catalog and products are read-only for visitors

-- The grant, not an update attempt: today's view isn't updatable anyway
-- (Postgres refuses before checking rights), but the grant is what still
-- protects it if the view is ever simplified into an updatable one.
select ok(
  not has_table_privilege('anon', 'public.catalog', 'insert, update, delete')
  and not has_table_privilege('authenticated', 'public.catalog', 'insert, update, delete'),
  'visitors and users have no write rights on the catalog view'
);

set local role anon;
select throws_ok(
  $$insert into products (slug, name, price) values ('x', 'x', 1)$$,
  '42501', null,
  'anon can''t add products'
);
reset role;

-- place_order

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

create temporary table sales_before as
select id, sales_number from product_variants where id in (17, 20);

select lives_ok(
  $$select place_order('[{"variant_id":17,"quantity":2},{"variant_id":20,"quantity":1},{"variant_id":17,"quantity":1}]')$$,
  'alice can place an order'
);
select is(
  (select total_price from orders order by id desc limit 1), 209.00::numeric,
  'the total uses catalogue prices: green 3 x 55.00 + navy 44.00'
);
select is(
  (select jsonb_agg(jsonb_build_array(e -> 'productId', e -> 'color', e -> 'quantity', e -> 'price'))
   from orders o, jsonb_array_elements(o.item) e
   where o.id = (select max(id) from orders)),
  '[[17, "green", 3, 55.00], [20, "navy", 1, 44.00]]'::jsonb,
  'duplicate lines are merged, cart order is kept, the colour is saved'
);
reset role;
select is(
  (select array_agg(v.sales_number - b.sales_number order by v.id)
   from product_variants v join sales_before b using (id)),
  array[3, 1],
  'sales counts go up by the quantities ordered'
);
set local role authenticated;

select throws_ok($$select place_order('[]')$$, '22023', null, 'an empty order is refused');
select throws_ok(
  $$select place_order('[{"variant_id":17,"quantity":-5}]')$$, '22023', null,
  'a negative quantity is refused'
);
select throws_ok(
  $$select place_order('[{"variant_id":17,"quantity":1.5}]')$$, '22023', null,
  'a fractional quantity is refused'
);
select throws_ok(
  $$select place_order('[{"variant_id":9999,"quantity":1}]')$$, 'P0002', null,
  'an unknown variant is refused'
);
select throws_ok(
  $$insert into orders (user_id, item, total_price) values ('00000000-0000-0000-0000-00000000000a', '[]', 0.01)$$,
  '42501', null,
  'orders can''t be inserted directly, so the browser can''t set prices'
);

-- other users and visitors

select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
select is((select count(*) from orders), 0::bigint, 'bob can''t see alice''s orders');
select throws_ok(
  $$update orders set total_price = 0$$, '42501', null,
  'bob can''t change orders'
);
reset role;

set local role anon;
select throws_ok(
  $$select place_order('[{"variant_id":17,"quantity":1}]')$$, '42501', null,
  'anon can''t place orders'
);
reset role;

select * from finish();
rollback;
