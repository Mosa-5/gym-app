# GymGear

A full-stack e-commerce web application for gym equipment and apparel.

**Live demo:** [https://gym-app-7y5y.vercel.app/](https://gym-app-7y5y.vercel.app/)

---

## Features

- Product browsing with search, filtering (price range, category), and sorting (best selling by default)
- Colour variants: one product page per product, colours switch in place; the shop lists each colour
- Percentage discounts with an end date, priced in the database
- Shopping cart with quantity controls, persisted to `localStorage` (variant ids and quantities only; prices are read fresh)
- Order placement through a database function that sets the prices, and per-order detail pages
- Product reviews with star ratings, likes, and write-review dialog
- User authentication (sign up, sign in, guest account)
- Profile management — name, username, phone, address, avatar upload
- Wishlist
- Dark / light mode
- English and Georgian (`en` / `ka`) language support with URL-persisted `?lang=` param
- Fully responsive — mobile, tablet, laptop (125% zoom), and 1920×1080 desktop

---

## Tech Stack

| Layer               | Technology                                           |
| ------------------- | ---------------------------------------------------- |
| Framework           | React 18                                             |
| Language            | TypeScript 5.6                                       |
| Build Tool          | Vite 6                                               |
| Styling             | Tailwind CSS 3                                       |
| Backend / DB        | Supabase (PostgreSQL)                                |
| Auth                | Supabase Auth                                        |
| State (server)      | TanStack React Query v5                              |
| State (client)      | React Context API                                    |
| Routing             | React Router DOM v7                                  |
| Forms               | React Hook Form + Zod                                |
| Animations          | Framer Motion                                        |
| i18n                | i18next + react-i18next                              |
| UI Components       | shadcn/ui (Radix UI primitives)                      |
| Icons               | Lucide React                                         |
| Toast notifications | Sonner                                               |
| Carousel            | Embla Carousel                                       |
| Virtualization      | TanStack Virtual                                     |
| Theme               | next-themes                                          |
| Class utilities     | CVA (class-variance-authority), clsx, tailwind-merge |
| Linting             | ESLint + typescript-eslint                           |
| Formatting          | Prettier                                             |
| Git Hooks           | Husky                                                |
| Image Optimization  | vite-plugin-image-optimizer + sharp + svgo           |
| CI                  | GitHub Actions (typecheck, lint, test, build)        |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### Installation

```bash
git clone https://github.com/your-username/gym-app.git
cd gym-app
npm install
```

### Environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Both values are found in your Supabase project under **Settings → API**.

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

TypeScript is checked as part of the build (`tsc -b && vite build`). Run the check standalone with:

```bash
npm run ts-check
```

### Tests

```bash
npm run test
```

Vitest and React Testing Library, run in CI. The database tests (prices, discounts, checkout and their permissions) are pgTAP files in `supabase/tests/`. They need Docker and the local Supabase stack (`supabase start`), and run with:

```bash
supabase test db
```

They roll back, so they leave the local data as it was.

### Preview production build

```bash
npm run preview
```

### Lint / format

```bash
npm run lint
npm run format
```

### Regenerate Supabase types

```bash
npm run generate-supabase-types
```

Requires the Supabase CLI to be installed and authenticated. Updates `src/supabase/supabase.types.ts` from the live schema.

---

## CI

`.github/workflows/ci.yml` runs on GitHub Actions: typecheck, lint, tests and build. It needs no secrets. The database tests in `supabase/tests/` aren't part of it, since CI has no database.

---

## Project Structure

```
src/
  assets/            Static assets (images, SVGs)
  componentsShadcn/  shadcn/ui components + theme provider
  context/           React Context (AuthContext, CartContext)
  convenienceTools/  ScrollToTop and other small utilities
  i18n/              i18next config + locale JSON files (en, ka)
  layouts/           DashboardLayout, AuthLayout
  pages/             Thin page-level wrappers (lazy loaded)
  pageComponents/    Section-level components grouped by page
    forHome/
    forAbout/
    forProducts/
    forSingleProductPage/
    forProfilePage/
    header/
    footer/
    menuCart/
    logIn/
    register/
    route-guards/
    idOrder/
    loader/
  reactQuery/        TanStack React Query hooks
    query/           useQuery hooks per domain
    mutations/       useMutation hooks per domain
  supabase/          Raw Supabase client calls grouped by domain
```

---

## Pages

| Route                          | Page           | Auth required      |
| ------------------------------ | -------------- | ------------------ |
| `/dashboard/main`              | Home           | No                 |
| `/dashboard/products`          | Shop           | No                 |
| `/dashboard/products/:slug`    | Product Detail | No                 |
| `/dashboard/productDetail/:id` | Redirect       | No                 |
| `/dashboard/cartPage`          | Cart           | No                 |
| `/dashboard/about`             | About          | No                 |
| `/dashboard/profilePage`       | Profile        | Yes                |
| `/dashboard/orders/:OrderId`   | Order Detail   | No                 |
| `/auth/signIn`                 | Sign In        | Redirect if authed |
| `/auth/register`               | Register       | Redirect if authed |

---

## Supabase Schema

| Table              | Purpose                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| `products`         | One row per product: slug, name, description, category, price                                                  |
| `product_variants` | One row per colour: product_id, color, image_url[], position, sales_number, discount_percent, discount_ends_at |
| `profiles`         | User profile data (full_name_en, full_name_ka, username, phone_number, address, avatar_url)                    |
| `reviews`          | Product reviews (user_id, product_id, rating, comment, like_count)                                             |
| `review_likes`     | Join table tracking which users liked which reviews                                                            |
| `orders`           | User orders (user_id, item JSON snapshot, total_price, created_at); written only by `place_order`              |
| `wishlist`         | Wishlisted colours per user (user_id, variant_id)                                                              |

Views:

- `catalog`: read-only, one row per colour with the product's fields joined in, `final_price` (discount applied while `discount_ends_at` is in the future), `discount_active`, `variant_sales`, `product_sales` (all colours) and the product's rating. The app reads products through it.

RPC functions:

- `place_order(items)`: takes `[{ variant_id, quantity }]`, prices it from `catalog`, writes the order and updates sales counts. Signed-in users only.

Triggers:

- `review_likes_sync_like_count`: keeps `reviews.like_count` in step with `review_likes`

Storage buckets:

- `product_images` — public bucket for product photos
- `avatars` — public bucket for user avatars, scoped per user ID (`{userId}/avatar`)
