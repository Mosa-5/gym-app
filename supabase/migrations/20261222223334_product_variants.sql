-- One product with colour variants, replacing one `product` row per colour.
-- Plan and decisions: VARIANTS_PLAN.md.
--
-- Variant ids are today's product ids, so old links, wishlist rows, carts saved
-- in browsers and the productId in past orders' JSON all stay valid.

------------------------------------------------------------------------------
-- 1. products: what all colours of an item share
------------------------------------------------------------------------------
create table public.products (
  id          bigint generated always as identity primary key,
  slug        text not null unique,
  name        text not null,
  description text,
  category    text not null,
  price       numeric(10,2) not null check (price >= 0),
  created_at  timestamptz not null default now()
);

alter table public.products enable row level security;
create policy "Products are viewable by everyone"
  on public.products for select using (true);

-- Slugs equal the old variant_group values, which is how variants are matched
-- to their product below. One price per product; a colour is only made
-- cheaper through its discount.
insert into public.products (slug, name, category, price, description) values
  ('lever-belt', 'Lever Belt', 'lever-belts', 55.00,
   '10mm lever belt that locks to the same tension every time and releases in one motion. Built for heavy squats, deadlifts and presses.'),
  ('lifting-straps', 'Lifting Straps', 'lifting-straps', 19.99,
   'Lifting straps that take grip out of the equation on heavy pulls, so your back and legs decide when the set ends.'),
  ('knee-sleeves', 'Knee Sleeves', 'knee-sleeves', 45.00,
   '7mm neoprene knee sleeves for compression, warmth and joint support through squats, leg press and heavy lower-body work.'),
  ('grip-tape', 'Grip Tape', 'grip-tape', 18.00,
   'Heavy-duty grip tape for a secure, non-slip hold on the bar. Durable adhesive that stays put under chalk and sweat.');

------------------------------------------------------------------------------
-- 2. product -> product_variants: what differs per colour
------------------------------------------------------------------------------
alter table public.product rename to product_variants;
alter table public.product_variants rename constraint product_pkey to product_variants_pkey;
alter sequence public.product_id_seq rename to product_variants_id_seq;
alter policy "Products are viewable by everyone" on public.product_variants
  rename to "Product variants are viewable by everyone";

alter table public.product_variants
  add column product_id bigint references public.products(id) on update cascade on delete cascade,
  add column position int not null default 0,
  add column discount_percent numeric(5,2)
    check (discount_percent > 0 and discount_percent < 100),
  add column discount_ends_at timestamptz;

update public.product_variants v
  set product_id = p.id
  from public.products p
  where p.slug = v.variant_group;

-- Swatch order: best-selling colour first, which is also the colour a product
-- page opens on when the URL names none.
update public.product_variants v
  set position = ranked.pos
  from (
    select id,
           row_number() over (partition by product_id order by sales_number desc nulls last, id) - 1 as pos
    from public.product_variants
  ) ranked
  where ranked.id = v.id;

-- Fails the whole migration if any variant didn't match a product above.
alter table public.product_variants alter column product_id set not null;
alter table public.product_variants alter column color set not null;
alter table public.product_variants add constraint product_variants_product_id_color_key unique (product_id, color);
create index product_variants_product_id_idx on public.product_variants (product_id);

alter table public.product_variants
  alter column sales_number type integer using coalesce(sales_number, 0)::integer;
alter table public.product_variants
  alter column sales_number set default 0,
  alter column sales_number set not null;

------------------------------------------------------------------------------
-- 3. reviews belong to the product, shared by all colours
------------------------------------------------------------------------------
alter table public.reviews drop constraint reviews_product_id_fkey;

update public.reviews r
  set product_id = v.product_id
  from public.product_variants v
  where v.id = r.product_id;

alter table public.reviews
  add constraint reviews_product_id_fkey foreign key (product_id)
  references public.products(id) on update cascade on delete cascade;

------------------------------------------------------------------------------
-- 4. the wishlist saves the exact colour
------------------------------------------------------------------------------
-- The values are already variant ids; only the names change. The foreign key
-- followed the table rename on its own.
alter table public.wishlist rename column product_id to variant_id;
alter table public.wishlist rename constraint wishlist_product_id_fkey to wishlist_variant_id_fkey;
alter table public.wishlist rename constraint unique_user_product to unique_user_variant;

------------------------------------------------------------------------------
-- 5. drop what moved to products (also drops product_variant_group_idx)
------------------------------------------------------------------------------
alter table public.product_variants
  drop column name,
  drop column description,
  drop column category,
  drop column price,
  drop column variant_group;

------------------------------------------------------------------------------
-- 6. catalog: one row per variant, what the shop and product pages read
------------------------------------------------------------------------------
-- Prices are worked out here, not in the browser, because the shop filters,
-- sorts and pages by price inside the query.
create view public.catalog with (security_invoker = true) as
with discounts as (
  select v.*,
         (v.discount_percent is not null
           and (v.discount_ends_at is null or v.discount_ends_at > now())) as discount_active
  from public.product_variants v
),
ratings as (
  select product_id,
         round(avg(rating), 1) as avg_rating,
         count(*)::int as review_count
  from public.reviews
  group by product_id
)
select
  d.id as variant_id,
  d.product_id,
  p.slug,
  p.name,
  p.description,
  p.category,
  d.color,
  d.image_url,
  d.position,
  p.price,
  d.discount_active,
  case when d.discount_active then d.discount_percent end as discount_percent,
  case when d.discount_active
       then round(p.price * (1 - d.discount_percent / 100), 2)
       else p.price
  end as final_price,
  d.sales_number as variant_sales,
  (sum(d.sales_number) over (partition by d.product_id))::int as product_sales,
  r.avg_rating,
  coalesce(r.review_count, 0) as review_count,
  d.created_at
from discounts d
join public.products p on p.id = d.product_id
left join ratings r on r.product_id = d.product_id;

-- Read-only for the API roles (default privileges would grant ALL).
revoke all on public.catalog from anon, authenticated;
grant select on public.catalog to anon, authenticated;
