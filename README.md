# Chero Store Replica

A cinematic storefront experiment built with React and Supabase. I made it to see how far a polished e-commerce experience could go when the brand, product pages, account flows, and back office all live in the same project.

It is a demo rather than a real shop, but it is wired like one: you can browse the catalog, open a product, add things to a cart, sign in, save favourites, and walk through checkout.

---

## What it includes

- A responsive storefront with home, shop, product, cart, checkout, account, wishlist, FAQ, legal, and order pages
- A 40-product fallback catalog with local product imagery
- Supabase authentication, database clients, server functions, generated types, and migrations
- Product and order management in the admin dashboard
- An employee delivery dashboard
- A cash-on-delivery checkout flow for Sohag
- Chero's assistant and location-tracking components
- A navy, gold, and ivory visual system that works across desktop and mobile
- The original logos, product images, founder image, hero videos, and source materials

The fallback catalog means the UI can still be explored without a live Supabase database. Live auth, orders, stock, and checkout need the environment variables below.

---

## Running it locally

You need Node.js and npm.

```bash
cp .env.example .env
npm install
npm run dev
```

Vite will print the local URL in the terminal. Open that URL in a browser and you should be looking at the storefront.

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

Chero is a portfolio/demo storefront by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad. It is not a real store, and its checkout and delivery flows are included for demonstration purposes.

This project was built with a mix of design work, implementation, iteration, and a lot of small fixes that only become visible once a storefront starts behaving like a real one.
