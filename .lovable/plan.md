# About page update

Replace the social-icon row on the `/about` (Made By) page with a single portfolio link button.

## Changes

1. **src/routes/about.tsx**
   - Remove the `SocialLinks` import and its usage.
   - Add a prominent anchor button below the brand story text that links to `https://uu-portfolio.vercel.app`.
   - Open the portfolio in a new tab (`target="_blank"`, `rel="noopener noreferrer"`).
   - Style the button with the existing premium gold/navy button treatment so it matches the site.

2. **src/lib/i18n.tsx**
   - Add a new translation key, e.g. `about.portfolio`, with English "View Portfolio" and Arabic "عرض الملف الشخصي".

## Outcome

The Made By page will no longer show GitHub/TikTok/Facebook/LinkedIn icon buttons; instead it will show one clear call-to-action button that leads to the portfolio site.
