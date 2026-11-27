# Chero Store Clone

Pixel-accurate clone of [chero-store.vercel.app](https://chero-store.vercel.app), based on the source implementation in the `chero` repository.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

The storefront includes the home, shop, product, cart, checkout, auth/account, wishlist, FAQ, legal, admin, employee, and assistant flows, plus the original Chero imagery and video assets. Configure Supabase values in `.env` to enable the live data/auth flows; the storefront includes the bundled 40-product fallback catalog for visual browsing.
