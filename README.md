# Chero Store Replica

### A React and Supabase implementation of the cinematic Chero Store experience.

This repository contains the executable storefront implementation for `chero-store.vercel.app`, including the React/TanStack application, Supabase integration and migrations, cart and checkout flows, authentication, wishlist, admin dashboard, employee delivery dashboard, product catalog, build configuration, and original Chero assets.

## Features

* React 19 + TanStack Start / Router storefront
* Chero home, shop, product, cart, checkout, auth, account, wishlist, FAQ, legal, and order routes
* 40-product fallback catalog with local imagery
* Supabase clients, server functions, generated types, and migrations
* Admin dashboard with product and order management implementation
* Employee delivery dashboard implementation
* Cash on Delivery checkout flow for Sohag
* Cheros assistant and location tracking components
* Responsive navy, gold, ivory visual system
* Original Chero logos, product images, founder image, and hero videos
* Raw source materials preserved under `raw-materials/`

## Install & Run

```bash
cp .env.example .env
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

The Vite/TanStack Start production output is generated in `dist/` (`dist/client` for browser assets and `dist/server` for the server bundle).

## Supabase Configuration

Set the Supabase project values in `.env` before enabling live database and authentication behavior:

```env
SUPABASE_PROJECT_ID=your-project-id
SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
VITE_SUPABASE_URL=https://your-project.supabase.co
```

Database migrations are stored in `supabase/migrations/`. Never commit `.env` or private keys.

## Project Structure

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
vite.config.ts             Vite/TanStack build configuration
vercel.json                Deployment configuration
```

## Main Routes

`/` · `/shop` · `/product/:id` · `/cart` · `/checkout` · `/wishlist` · `/auth` · `/account` · `/about` · `/faq` · `/terms` · `/privacy` · `/admin` · `/employee` · `/order/:id`

#### Demo note

Chero is a demo storefront by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad. It is not a real store.
