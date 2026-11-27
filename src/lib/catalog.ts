import type { ProductCardData } from "@/components/site/ProductCard";

const names = [
  ["Chero Vanta", "Limited", 3499],
  ["Chero Halo", "Basketball", 3499],
  ["Chero Meridian", "Running", 3199],
  ["Chero Delta", "Basketball", 4199],
  ["Chero Zenith", "Lifestyle", 2199],
  ["Chero Aurora", "Basketball", 2199],
  ["Chero Comet", "Basketball", 3199],
  ["Chero Onyx", "Basketball", 3499],
  ["Chero Aether", "Basketball", 2799],
  ["Chero Prism", "Running", 2199],
  ["Chero Sohag", "Limited", 2799],
  ["Chero Cloud", "Running", 3199],
  ["Chero Oasis", "Running", 2799],
  ["Chero Pharaoh", "Lifestyle", 3799],
  ["Chero Talon", "Basketball", 4199],
  ["Chero Vector", "Running", 3499],
  ["Chero Echo", "Lifestyle", 3499],
  ["Chero Crest", "Basketball", 2799],
  ["Chero Nova", "Basketball", 3199],
  ["Chero Sphinx", "Basketball", 2199],
  ["Chero Cairo", "Limited", 2499],
  ["Chero Titan", "Running", 2799],
  ["Chero Sigma", "Lifestyle", 4199],
  ["Chero Arc", "Basketball", 3199],
  ["Chero Nile", "Basketball", 2799],
  ["Chero Kite", "Running", 3499],
  ["Chero Ivory", "Running", 2799],
  ["Chero Nomad", "Lifestyle", 3499],
  ["Chero Cirrus", "Running", 3199],
  ["Chero Nimbus", "Basketball", 2799],
  ["Chero Falcon", "Limited", 3499],
  ["Chero Ridge", "Basketball", 2799],
  ["Chero Vertex", "Lifestyle", 4199],
  ["Chero Sable", "Running", 4199],
  ["Chero Solstice", "Running", 3199],
  ["Chero Pulse", "Basketball", 2799],
  ["Chero Rift", "Basketball", 3199],
  ["Chero Ember", "Basketball", 3799],
  ["Chero Zephyr", "Lifestyle", 3799],
  ["Chero Orion", "Running", 2799],
] as const;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const FALLBACK_PRODUCTS: ProductCardData[] = names.map(([name, category, price], index) => ({
  id: `live-${String(index + 1).padStart(2, "0")}`,
  slug: slugify(name),
  name,
  price,
  image_urls: [`/products/ai-${String((index % 20) + 1).padStart(2, "0")}.jpg`],
  is_limited: category === "Limited",
  category,
}));

export const FALLBACK_BY_SLUG = new Map(
  FALLBACK_PRODUCTS.map((product) => [product.slug, product]),
);
export const FALLBACK_BY_ID = new Map(FALLBACK_PRODUCTS.map((product) => [product.id, product]));
