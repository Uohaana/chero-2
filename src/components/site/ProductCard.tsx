import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/format";

export const productSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export type ProductCardData = {
  id: string;
  slug?: string;
  name: string;
  price: number;
  image_urls: string[];
  is_limited: boolean;
  category: string;
};

export function ProductCard({ p }: { p: ProductCardData }) {
  const { lang } = useI18n();
  return (
    <Link to="/product/$id" params={{ id: p.slug ?? productSlug(p.name) }} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <img
          src={p.image_urls[0]}
          alt={`${p.name} — ${p.category} sneaker by Chero`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {p.is_limited && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-accent-foreground">
            Limited
          </span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-lg leading-none tracking-wide">{p.name}</h3>
          <p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
            {p.category}
          </p>
        </div>
        <span className="whitespace-nowrap text-sm font-semibold">{money(p.price, lang)}</span>
      </div>
    </Link>
  );
}
