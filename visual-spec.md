# Chero Visual Specification

## Design Movement

Cinematic luxury commerce: premium footwear presented with editorial scale, generous negative space, warm gold light, deep navy contrast, and quiet motion.

## Color Philosophy

* Deep navy: cinematic sky, trust, and premium contrast.
* Champagne gold: craftsmanship, light, and aspirational detail.
* Warm ivory: gallery-like negative space and readable content surfaces.
* Soft gray: secondary metadata and quiet utility text.

Suggested tokens:

```css
--navy-deep: #050c20;
--navy: #101b39;
--gold: #d4af37;
--gold-soft: #e8c468;
--ivory: #faf9f4;
--muted: #777878;
```

## Typography

* Display / editorial: Cormorant Garamond, italic for the hero statement.
* Section headings: Bebas Neue, uppercase and condensed.
* Body / navigation: Inter.
* Arabic support: Cairo.

See `fonts.md` for the original Google Fonts reference.

## Layout

* Fixed-height sticky navigation with the logo at left, centered primary links, and utility icons at right.
* Hero is edge-to-edge, image-led, with left-aligned copy over the visual on desktop and a centered / stacked treatment on mobile.
* Product catalog uses a dense four-column desktop grid, two-column mobile grid, and square image cards.
* Footer uses a deep navy block with a three-column desktop structure and stacked mobile sections.
* Legal pages use a narrow editorial reading column with large condensed headings.

## Motion

* Hero copy enters with a staggered upward fade.
* Product cards lift subtly on hover.
* Gold gradient buttons use restrained scale and shadow transitions.
* Cheros assistant uses a slowly pulsing gold sphere.
* Respect `prefers-reduced-motion`.

## Surfaces and Shape

* Mostly sharp or lightly rounded editorial surfaces; avoid generic pill-card layouts except for buttons and filters.
* Use thin ivory / gray rules and soft gold highlights rather than heavy shadows.
* Product images carry most of the visual interest; do not add decorative illustrations over them.

## Page Notes

### Home

Hero copy: “Chero — Premium Footwear” and “Walk above the clouds”. Supporting copy: “Cinematic silhouettes, gold-lit craftsmanship, delivered from Sohag with care.” CTAs: “Shop the collection” and “Our story”. Follow with “The Collection”, an eight-product featured grid, then “Made in Sohag / Hand-finished. Delivered by us.”

### Shop

Heading: “The Collection”. Subheading: “Forty pairs. Zero compromise.” Include search and category filters: All, Running, Lifestyle, Basketball, Limited. Render all 40 products.

### Made By

Use the supplied founder portrait, the heading “Made by hand.”, and the copy: “Chero is a small studio out of Sohag pursuing one thing: sneakers that feel cinematic. Every pair is finished by hand, packed by us, and delivered COD across the city.”

### FAQ

Use four accordion questions: delivery timing, payment, sizes, and returns / exchanges.

### Legal

Use the extracted terms and privacy copy in `content/` with the narrow editorial layout shown in the reference screenshots.
