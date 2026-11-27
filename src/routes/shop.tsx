import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { ProductGridSkeleton } from "@/components/site/Skeletons";
import { useI18n } from "@/lib/i18n";
import { listProducts } from "@/lib/storefront.functions";
import { Search } from "lucide-react";
import { FALLBACK_PRODUCTS } from "@/lib/catalog";

const TITLE = "Shop All 40 Sneakers — EU Sizing | Chero Store";
const DESC =
  "Browse all 40 Chero pairs — Running, Lifestyle, Basketball and Limited drops in EU 39–45, priced in EGP with free cash-on-delivery across Sohag.";

export const Route = createFileRoute("/shop")({
  loader: async () => {
    try {
      return { products: await listProducts() };
    } catch {
      return { products: FALLBACK_PRODUCTS as ProductCardData[] };
    }
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://chero-store.vercel.app/shop" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://chero-store.vercel.app/shop" }],
  }),
  component: Shop,
});

const CATS = ["All", "Running", "Lifestyle", "Basketball", "Limited"] as const;

function Shop() {
  const { t, dir } = useI18n();
  const { products: initialProducts } = Route.useLoaderData();
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["products", "all"],
    queryFn: async () => {
      try {
        return (await listProducts()) as ProductCardData[];
      } catch {
        return FALLBACK_PRODUCTS as ProductCardData[];
      }
    },
    initialData: initialProducts as ProductCardData[],
    staleTime: 60_000,
  });

  const term = q.trim().toLowerCase();
  const visible = (data ?? []).filter((p) => {
    const catOk = cat === "All" ? true : cat === "Limited" ? p.is_limited : p.category === cat;
    const qOk =
      term === "" || p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term);
    return catOk && qOk;
  });

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <header className="mb-8">
          <h1 className="font-heading text-5xl tracking-wide md:text-6xl">{t("shop.title")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("shop.sub")}</p>
        </header>

        <div className="mb-6 flex max-w-md items-center gap-2 rounded-full border border-border px-4 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("shop.search")}
            aria-label={t("shop.search")}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest transition-colors ${
                cat === c
                  ? "bg-primary text-primary-foreground"
                  : "border border-border hover:bg-muted"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        {isLoading && (data?.length ?? 0) === 0 ? (
          <ProductGridSkeleton />
        ) : visible.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">{t("shop.empty")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {visible.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
