# Chero Store Replica

## What this project is:

This is a storefront that I built with React and Supabase for the Chero brand. It is not a real store but I made it to work like a real online store with products, accounts, cart, checkout, orders and dashboards.

## What the project includes:

The main feature: A storefront where the user can browse the products and open every product page.

The account feature: The user can sign in, create an account and open the account page.

The cart feature: The user can add products to the cart and continue to checkout.

The wishlist feature: The user can save products to the wishlist.

The admin feature: The admin can manage products and orders from the admin dashboard.

The employee feature: The employee can use the delivery dashboard.

The catalog feature: There is a fallback catalog with 40 products and local images so the website can still be viewed without a live Supabase database.

The design: The website uses navy, gold and ivory colors and it is made to work on desktop and mobile.

The extra features: The project also includes Chero's assistant, location tracking components, original logos, product images, founder image and hero videos.

## Why it matters:

A store is not only a product page. It also needs accounts, cart logic, orders, stock management and checkout. This project includes these parts together so the full store flow can be tested.

## Running the project:

You need Node.js and npm installed.

```bash
cp .env.example .env
npm install
npm run dev
```

After running the command, Vite will show the local URL in the terminal. Open that URL in the browser.

To make a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Supabase setup:

Copy the Supabase values into `.env`:

```env
SUPABASE_PROJECT_ID=your-project-id
SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-or-publishable-key
VITE_SUPABASE_URL=https://your-project.supabase.co
```

The database migrations are inside `supabase/migrations/`.

Do not commit `.env`, service-role keys or any private key.

The fallback catalog can be viewed without Supabase. The account, wishlist, stock, orders and checkout features need the Supabase settings to work.

## Main routes:

`/` · `/shop` · `/product/:id` · `/cart` · `/checkout` · `/wishlist` · `/auth` · `/account` · `/about` · `/faq` · `/terms` · `/privacy` · `/admin` · `/employee` · `/order/:id`

## Project structure:

```text
src/
├── components/site/       Storefront, navigation, cards, assistant and admin UI
├── components/ui/         Reusable interface components
├── integrations/supabase/ Auth, client, storage and generated types
├── lib/                   Cart, auth, catalog, orders, admin and server functions
└── routes/                TanStack route files

public/                    Brand, product, image, video and static assets
supabase/migrations/       Database schema and policy migrations
raw-materials/             Asset kit, product data, screenshots and visual specs
package.json               Runtime and build dependencies
vite.config.ts             Vite and TanStack build configuration
vercel.json                Deployment configuration
```

## Useful commands:

```bash
npm run dev       # starts the development server
npm run build     # creates the production build
npm run preview   # previews the production build
npm run lint      # runs ESLint
npm run format    # formats the project with Prettier
```

## Important note:

Chero is a demo storefront by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad. It is not a real store. The checkout and delivery features are included to demonstrate the full process.
