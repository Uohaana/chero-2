import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { HeroVideo } from "@/components/site/HeroVideo";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { useI18n } from "@/lib/i18n";
import { ArrowRight } from "lucide-react";
import { FALLBACK_PRODUCTS } from "@/lib/catalog";

const SITE_ORIGIN = "https://chero-store.vercel.app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Chero Store" },
      {
        name: "description",
        content:
          "Shop Chero's cinematic sneaker collection — Running, Lifestyle, Basketball and Limited drops in EU sizing, with free cash-on-delivery across Sohag. A demo storefront by SWDS.",
      },
      { property: "og:title", content: "Chero Store" },
      {
        property: "og:description",
        content:
          "Shop Chero's cinematic sneaker collection — Running, Lifestyle, Basketball and Limited drops in EU sizing, with free cash-on-delivery across Sohag.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Chero Store" },
      {
        name: "twitter:description",
        content:
          "Cinematic sneakers in EU sizing, with free cash-on-delivery across Sohag. A demo storefront by SWDS.",
      },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Chero",
          alternateName: "Chero Store",
          url: SITE_ORIGIN,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Chero",
          url: SITE_ORIGIN,
          logo: `${SITE_ORIGIN}/brand/chero-logo.png`,
          description:
            "Chero is a demo sneaker storefront built by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad, to showcase web development work.",
          founder: { "@type": "Person", name: "Yohana Nashat Gad" },
          parentOrganization: {
            "@type": "Organization",
            name: "Sheon Web Development Studios (SWDS)",
          },
        }),
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, dir } = useI18n();
  const router = useRouter();
  const { data: featured } = useQuery({
    queryKey: ["featured-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, price, image_urls, is_limited, category")
        .eq("is_featured", true)
        .limit(8);
      if (error) return FALLBACK_PRODUCTS.slice(0, 8) as ProductCardData[];
      return ((data && data.length > 0 ? data : FALLBACK_PRODUCTS.slice(0, 8)) ??
        []) as ProductCardData[];
    },
  });

  return (
    <div dir={dir}>
      <Nav />
      <main>
        {/* Hero — cosmic */}
        <section className="hero-cosmos relative h-[92vh] min-h-[640px] w-full overflow-hidden text-[color:var(--ivory)]">
          <div className="starfield absolute inset-0" aria-hidden />
          <HeroVideo />
          <div className="hero-vignette absolute inset-0" aria-hidden />
          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-start justify-center px-6 text-left md:px-12">
            <p className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.5em] text-[color:var(--gold-soft)]">
              {t("hero.eyebrow")}
            </p>
            <h1 className="animate-fade-up-delay mt-6 font-display text-[12vw] leading-[0.9] tracking-tight md:text-[8rem]">
              <span className="text-gold-shine italic">
                Walk above
                <br />
                the clouds
              </span>
            </h1>
            <div className="animate-fade-up-delay-2 mt-4 h-px w-24 bg-gradient-to-r from-[color:var(--gold)] via-[color:var(--gold)] to-transparent" />
            <p className="animate-fade-up-delay-2 mt-6 max-w-xl whitespace-pre-line text-sm leading-relaxed text-[color:var(--gold-soft)]/90 md:text-base">
              {t("hero.sub")}
            </p>
            <div className="animate-fade-up-delay-2 mt-10 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[color:var(--gold-soft)] via-[color:var(--gold)] to-[color:var(--gold-soft)] px-8 py-3.5 text-[11px] font-bold uppercase tracking-[0.3em] text-[color:var(--navy-deep)] shadow-[0_10px_40px_-10px_var(--gold)] transition-transform hover:scale-[1.03]"
              >
                {t("hero.cta")}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center rounded-full border border-[color:var(--gold)]/50 px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-[color:var(--gold-soft)] backdrop-blur hover:bg-[color:var(--gold)]/10"
              >
                {t("hero.cta2")}
              </Link>
            </div>
          </div>
        </section>

        {/* Featured */}
        <section className="mx-auto max-w-7xl px-4 py-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="font-heading text-4xl tracking-wide md:text-5xl">{t("shop.title")}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{t("shop.sub")}</p>
            </div>
            <Link
              to="/shop"
              className="hidden text-sm font-semibold text-accent-foreground/70 hover:text-accent md:inline-flex"
            >
              {t("hero.cta")} →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {(featured ?? []).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
          <div className="mt-10 text-center md:hidden">
            <button
              onClick={() => router.navigate({ to: "/shop" })}
              className="rounded-full border border-border px-6 py-2 text-sm font-semibold"
            >
              {t("hero.cta")}
            </button>
          </div>
        </section>

        {/* Craftsmanship strip */}
        <section className="border-y border-border bg-[color:var(--navy-deep)] py-16 text-[color:var(--ivory)]">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[color:var(--gold-soft)]">
              Made in Sohag
            </p>
            <h2 className="mt-4 font-heading text-4xl md:text-6xl">
              <span className="text-gold-shine">Hand-finished. Delivered by us.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm opacity-80">
              Cash on delivery, brought to your door across Sohag by our own team.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
