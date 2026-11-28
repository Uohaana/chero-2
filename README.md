# Chero Store Replica

This is the Chero storefront I built with React and Supabase. I wanted the site to feel like a real shop, not just a few product cards on a page, so the project includes the parts people usually only notice when they are missing: accounts, carts, orders, favourites, and admin screens.

It is still a demo, not a real store. You can browse the catalog, open products, add things to the cart, sign in, save favourites, and go through the checkout flow.

---

## What it includes

- The usual storefront pages: home, shop, product, cart, checkout, account, wishlist, FAQ, legal, and orders
- A 40-product fallback catalog with local product imagery
- Supabase authentication, database clients, server functions, generated types, and migrations
- Product and order management in the admin dashboard
- An employee delivery dashboard
- A cash-on-delivery checkout flow for Sohag
- Chero's assistant and location-tracking components
- A navy, gold, and ivory look that works on desktop and mobile
- The original logos, product images, founder image, hero videos, and source materials

The fallback catalog lets you look around without connecting a live Supabase project. Auth, orders, stock, and checkout need the environment variables below.

---

## Running it locally

You need Node.js and npm.

```bash
cp .env.example .env
npm install
npm run dev
```

Vite prints the local URL in the terminal. Open it in a browser and the storefront should load.

To make a production build:

```bash
npm run build
```

For a local production preview:

```bash
npm run preview
```

---

## Supabase setup

Copy the example environment file and add your Supabase project values:

```env
SUPABASE_PROJECT_ID=your-project-id
SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
VITE_SUPABASE_URL=https://your-project.supabase.co
```

The database migrations live in `supabase/migrations/`. Do not commit `.env`, service-role keys, or any other private credentials.

---

## Main routes

`/` · `/shop` · `/product/:id` · `/cart` · `/checkout` · `/wishlist` · `/auth` · `/account` · `/about` · `/faq` · `/terms` · `/privacy` · `/admin` · `/employee` · `/order/:id`

---

## Project layout

```text
src/
├── components/site/       Storefront, navigation, cards, assistant, and admin UI
├── components/ui/         Reusable interface components
├── integrations/supabase/ Auth, client, storage, and generated types
├── lib/                   Cart, auth, catalog, orders, admin, and server functions
└── routes/                TanStack route files

public/                    Brand, product, image, video, and static assets
supabase/migrations/       Database schema and policy migrations
raw-materials/             Asset kit, product data, screenshots, and visual specs
package.json               Runtime and build dependencies
vite.config.ts             Vite and TanStack build configuration
vercel.json                Deployment configuration
```

---

## Useful commands

```bash
npm run dev       # start the development server
npm run build     # create the production build
npm run preview   # preview the production build
npm run lint      # run ESLint
npm run format    # format the project with Prettier
```

---

## A note about the project

Chero is a portfolio/demo storefront by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad. It is not a real store. The checkout and delivery parts are there so the project can show the full flow.

There was a lot of back and forth in this project: design changes, implementation, broken flows, and the small fixes that only show up once a storefront starts behaving like a real one.
