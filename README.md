# Chero Store

### A cinematic premium sneaker storefront from Sohag, Egypt — built to make every pair feel like it belongs above the clouds.
<img width="850" alt="Chero Store homepage" src="public/images/hero-fallback.png" />


##### A pixel-accurate clone of [chero-store.vercel.app](https://chero-store.vercel.app), rebuilt from the original Chero source repository with the same visual language, routes, imagery, motion, and shopping flows.

## Features

* Cinematic hero section with responsive intro and idle video assets
* Premium navy, ivory, and gold visual system with Bebas Neue and Cormorant Garamond typography
* Full 40-product sneaker catalog with Running, Lifestyle, Basketball, and Limited categories
* Search sneakers by name or category
* Product cards with real Chero product photography and limited-edition badges
* Product detail pages with galleries, size selection, related products, and add-to-cart actions
* Persistent cart with quantity controls, subtotal, and checkout flow
* Cash on Delivery checkout experience for Sohag, Egypt
* Wishlist, account, authentication, password reset, and order history routes
* Admin dashboard and employee delivery dashboard routes
* FAQ, Terms & Conditions, Privacy, Made By, and custom not-found pages
* Floating Cheros assistant with a branded gold sphere loader
* Responsive layouts for mobile, tablet, desktop, and wide screens
* Supabase migrations and server functions ready for live data and authentication
* Bundled fallback catalog so the storefront remains browsable without a connected database

## Routes

| Page | Route |
| ------------------------ | ---------------------- |
| Home | `/` |
| Shop | `/shop` |
| Product detail | `/product/:id` |
| Cart | `/cart` |
| Checkout | `/checkout` |
| Wishlist | `/wishlist` |
| Authentication | `/auth` |
| Account | `/account` |
| Made By | `/about` |
| FAQ | `/faq` |
| Terms & Conditions | `/terms` |
| Privacy Policy | `/privacy` |
| Admin dashboard | `/admin` |
| Employee dashboard | `/employee` |
| Order details | `/order/:id` |

## Product Catalog

The catalog contains 40 Chero sneaker entries with prices in Egyptian Pounds (EGP), category labels, limited-edition flags, and local product images.

| Category | Examples |
|--------------|------------|
| Running | Chero Meridian, Cloud, Vector, Titan, Orion |
| Lifestyle | Chero Zenith, Pharaoh, Echo, Sigma, Vertex |
| Basketball | Chero Halo, Delta, Aurora, Onyx, Nova |
| Limited | Chero Vanta, Sohag, Cairo, Falcon |

All product images are stored locally under `public/products/ai-01.jpg` through `public/products/ai-20.jpg`.

---

## Dependencies

* `Node.js 20+`
* `npm`
* `React 19`
* `TanStack Start / TanStack Router`
* `Vite`
* `Tailwind CSS 4`
* `Supabase` (optional for live auth and database-backed flows)

### Install & Run

```bash
cp .env.example .env
npm install
npm run dev
```

The development server starts the Chero storefront locally. If Supabase values are not configured, the bundled fallback product catalog still allows the main shopping experience to be explored.

### Production Build

```bash
npm run build
```

The validated production build is emitted to `.output/`.

## Environment Variables

Copy `.env.example` to `.env` and provide the Supabase project values when enabling live authentication, products, carts, orders, or admin functionality:

```env
SUPABASE_PROJECT_ID=your-project-id
SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
VITE_SUPABASE_URL=https://your-project.supabase.co
```

Never commit `.env` or any file containing private keys. Only `.env.example` belongs in the repository.

# Chero Assets System

The visual identity is built from the original Chero assets rather than recreated placeholders:

| Asset | Location | Purpose |
| ------------ | ------------ | ------------ |
| Chero mark | `public/brand/chero-logo.png` | Favicon and brand mark |
| Hero poster | `src/assets/hero-poster.jpg` | Static hero fallback |
| Hero videos | `public/videos/` | Intro reveal and idle loop |
| Product photography | `public/products/` | Catalog and product pages |
| Founder image | `public/images/uu3.jpg` | Made By page |

The complete asset mapping and source notes are documented in `brand-spec.md`.

## Database & Migrations

Supabase migrations live in `supabase/migrations/`. They define the data model for products, variants, carts, orders, addresses, wishlists, reviews, analytics, and delivery tracking.

To connect the application to a Supabase project, configure the environment variables first, then apply the migrations through the normal Supabase workflow.

## Project Structure

```text
src/
├── components/site/       Shared navigation, footer, cards, loader, and assistant
├── components/ui/         Reusable Radix-based interface components
├── integrations/supabase/ Supabase clients, auth helpers, and generated types
├── lib/                   Catalog, cart, auth, orders, formatting, and server functions
└── routes/                TanStack route files for the complete storefront

public/
├── brand/                 Chero brand assets
├── images/                Hero fallback and founder imagery
├── products/              Product photography
├── videos/                Hero intro and idle videos
└── manus-routes.json      Complete user-facing route manifest
```

## Want Your Own Version?

Fork the repository, update the catalog in `src/lib/catalog.ts`, replace the product imagery under `public/products/`, and adjust the visual tokens in `src/styles.css`.

The main brand colors are controlled through CSS variables, so the storefront can be re-themed without rewriting every component.

#### This project is a demo storefront by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad. Chero is not a real store.
