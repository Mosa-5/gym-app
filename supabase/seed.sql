-- Local development data, loaded by `supabase start` / `supabase db reset`
-- after all migrations. Variants are the real catalogue (public data); the
-- 4 products themselves are inserted by the product_variants migration.
-- Users, profiles, reviews, likes and wishlist rows are fake: no real accounts
-- are copied here.

-- Two fake accounts. Only the columns the app relies on; the rest default.
insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-00000000000a', 'authenticated', 'authenticated', 'alice@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'authenticated', 'authenticated', 'bob@example.test');

-- phone_number and address are private; the tests check they never leak.
insert into public.profiles (id, username, avatar_url, phone_number, address) values
  ('00000000-0000-0000-0000-00000000000a', 'alice', null, '555-0101', '1 Test Street'),
  ('00000000-0000-0000-0000-00000000000b', 'bob', null, '555-0102', '2 Test Street');

-- Ids are the live ones, so links like /dashboard/productDetail/17 resolve
-- locally too. position: best-selling colour first, as in the migration.
insert into public.product_variants (id, product_id, color, image_url, position, sales_number, created_at)
overriding system value values
  (17, (select id from public.products where slug = 'lever-belt'), 'green', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/10mm-belt-military-green-main.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/10mm-belt-military-green-back.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-belt-military-green-front.jpg']::text[], 4, 50, '2025-02-21T17:16:56.533439+00:00'),
  (18, (select id from public.products where slug = 'lever-belt'), 'black', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-black-black-main.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-black-black-back.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-black-black-front.jpg']::text[], 0, 600, '2025-02-21T18:08:17.162787+00:00'),
  (19, (select id from public.products where slug = 'lever-belt'), 'white', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-gray-main.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-gray-back.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-gray-front.jpg']::text[], 3, 60, '2025-02-21T18:20:14.037857+00:00'),
  (20, (select id from public.products where slug = 'lever-belt'), 'navy', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-navy-main.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-navy-back.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-navy-front.jpg']::text[], 1, 400, '2025-02-21T18:35:44.179474+00:00'),
  (21, (select id from public.products where slug = 'lever-belt'), 'red', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-red-main.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//10mm-lever-belt-red-back.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//Front-Belt-red-10mm.jpg']::text[], 2, 115, '2025-02-21T18:38:43.625605+00:00'),
  (22, (select id from public.products where slug = 'lifting-straps'), 'black', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-black-black-OG.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//black-black-lifting-straps-both-wrapped.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//black-black-lifting-straps-flat-and-wrapped.webp']::text[], 1, 150, '2025-02-21T19:06:49.413188+00:00'),
  (23, (select id from public.products where slug = 'lifting-straps'), 'gray', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-gray-OG.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//gray-lifting-straps-both-wrapped.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//gray-lifting-straps-flat-and-wrapped.jpg']::text[], 2, 120, '2025-02-21T19:06:49.413188+00:00'),
  (24, (select id from public.products where slug = 'lifting-straps'), 'red', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-red-OG.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//red-black-lifting-straps-both-wrapped.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//red-black-lifting-straps-flat-and-wrapped.webp']::text[], 0, 180, '2025-02-21T19:06:49.413188+00:00'),
  (25, (select id from public.products where slug = 'lifting-straps'), 'lilac', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-lilac-main_0f080f9b-f259-4e76-96f5-1991b17d0391.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-lilac-both-wrapped_0f3c648a-5bc4-4930-805c-6acdd7a68e5f.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-lilac-flat-and-wrapped_07fb2eae-f0fb-4f29-8cf3-fe632070742b.jpg']::text[], 4, 10, '2025-02-21T19:06:49.413188+00:00'),
  (26, (select id from public.products where slug = 'lifting-straps'), 'tan', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-tan-main.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-both-wrapped.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images//lifting-straps-flat-and-wrapped.webp']::text[], 3, 110, '2025-02-21T19:06:49.413188+00:00'),
  (27, (select id from public.products where slug = 'grip-tape'), 'black', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-black-stacked-trio.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-black-front.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-black-solo-straight.jpg']::text[], 0, 170, '2026-04-19T14:27:56.695297+00:00'),
  (28, (select id from public.products where slug = 'grip-tape'), 'green', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-stacked-3-od-green.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-od-green-slightly-unrolled.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-od-green-side-view.jpg']::text[], 2, 27, '2026-04-19T14:27:56.695297+00:00'),
  (29, (select id from public.products where slug = 'grip-tape'), 'tan', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-stacked-3-tan.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-red-slightly-unrolled.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/skull-tape-red-side-view.webp']::text[], 1, 61, '2026-04-19T14:27:56.695297+00:00'),
  (30, (select id from public.products where slug = 'knee-sleeves'), 'white', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/7mm-knee-sleeves-black-white-main.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/7mm-knee-sleeves-black-white-front-back.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/7mm-knee-sleeves-black-white-with-carry-bag.webp']::text[], 1, 38, '2026-04-19T14:59:23.539192+00:00'),
  (31, (select id from public.products where slug = 'knee-sleeves'), 'black', array['https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/Knee-Sleeve-Black-Black-side-by-side.webp', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/Knee-Sleeve-Black-Black-Front-Back.jpg', 'https://ibmntluopsbktoqjaubs.supabase.co/storage/v1/object/public/product_images/Knee-sleeve-black-black-flat.jpg']::text[], 0, 500, '2026-04-19T14:59:23.539192+00:00');

insert into public.reviews (id, user_id, product_id, rating, comment) overriding system value values
  (1, '00000000-0000-0000-0000-00000000000a', (select id from public.products where slug = 'lever-belt'), 5, 'Locks in tight and releases fast. Exactly what I wanted for heavy squats.'),
  (2, '00000000-0000-0000-0000-00000000000b', (select id from public.products where slug = 'lever-belt'), 4, 'Solid belt, took a couple of sessions to break in but now it feels great.'),
  (3, '00000000-0000-0000-0000-00000000000b', (select id from public.products where slug = 'knee-sleeves'), 5, 'Warm, supportive and they stay in place through a full leg session.');

-- Inserted after the reviews so the like-count trigger counts them.
insert into public.review_likes (review_id, user_id) values
  (1, '00000000-0000-0000-0000-00000000000b'),
  (2, '00000000-0000-0000-0000-00000000000a');

insert into public.wishlist (user_id, variant_id) values
  ('00000000-0000-0000-0000-00000000000a', 17),
  ('00000000-0000-0000-0000-00000000000a', 28);

-- Explicit ids don't advance identity sequences; move them past the seed rows.
select setval(pg_get_serial_sequence('public.product_variants', 'id'), (select max(id) from public.product_variants));
select setval(pg_get_serial_sequence('public.reviews', 'id'), (select max(id) from public.reviews));
