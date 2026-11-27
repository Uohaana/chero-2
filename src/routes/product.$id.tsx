import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { money } from "@/lib/format";
import { Heart, Sparkles, Star } from "lucide-react";
import { ProductDetailSkeleton, ReviewsSkeleton } from "@/components/site/Skeletons";
import { toast } from "sonner";
import { SizeGuide } from "@/components/site/SizeGuide";
import { FALLBACK_BY_SLUG, FALLBACK_BY_ID } from "@/lib/catalog";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ params }) => {
    const bySlug = await supabase
      .from("products")
      .select("id, name, description, image_urls, price, category")
      .eq("slug" as never, params.id as never)
      .maybeSingle();
    if (bySlug.data) return bySlug.data;
    const byId = await supabase
      .from("products")
      .select("id, name, description, image_urls, price, category")
      .eq("id", params.id)
      .maybeSingle();
    if (byId.data) return byId.data;
    const fallback = FALLBACK_BY_SLUG.get(params.id) ?? FALLBACK_BY_ID.get(params.id);
    return fallback
      ? { ...fallback, description: "Hand-finished in Sohag. Sculpted midsole and plush collar." }
      : null;
  },
  head: ({ params, loaderData }) => {
    const name = loaderData?.name ?? "Product";
    const title = `${name} | Chero Store`;
    const description = (
      loaderData?.description ?? "Premium sneakers, hand-finished in Sohag."
    ).slice(0, 160);
    const image = loaderData?.image_urls?.[0];
    const url = `/product/${params.id}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { property: "og:site_name", content: "Chero Store" },
        ...(image ? [{ property: "og:image", content: image }] : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        ...(image ? [{ name: "twitter:image", content: image }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: loaderData
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                name: loaderData.name,
                description,
                category: loaderData.category ?? undefined,
                image: loaderData.image_urls ?? undefined,
                brand: { "@type": "Brand", name: "Chero" },
                ...(loaderData.price != null
                  ? {
                      offers: {
                        "@type": "Offer",
                        price: String(loaderData.price),
                        priceCurrency: "EGP",
                        availability: "https://schema.org/InStock",
                      },
                    }
                  : {}),
              }),
            },
          ]
        : undefined,
    };
  },
  component: ProductDetail,
});

const DEMO_REVIEWS = [
  {
    id: "d1",
    rating: 5,
    review_text:
      "The silhouette is unreal in person — the gold detailing catches every light. Fits true to EU size.",
  },
  {
    id: "d2",
    rating: 5,
    review_text:
      "Courier arrived in Sohag two days after ordering. Boxed beautifully, zero creasing.",
  },
  {
    id: "d3",
    rating: 4,
    review_text:
      "Snug across the midfoot at first, loosened after a week. Going one size up next time.",
  },
  {
    id: "d4",
    rating: 5,
    review_text:
      "Pairs with tailored trousers as easily as denim. Easily my most complimented pair.",
  },
];

type Variant = {
  id: string;
  size: number;
  color: string;
  stock_quantity: number;
};

type ProductFull = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_urls: string[];
  is_limited: boolean;
  product_variants: Variant[];
};

function ProductDetail() {
  const { id } = Route.useParams();
  const { t, lang, dir } = useI18n();
  const { add } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [variantId, setVariantId] = useState<string | null>(null);
  const [imgIdx, setImgIdx] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      const bySlug = await supabase
        .from("products")
        .select(
          "id, name, description, price, category, image_urls, is_limited, product_variants(id, size, color, stock_quantity)",
        )
        .eq("slug" as never, id as never)
        .maybeSingle();
      const byId = bySlug.data
        ? { data: bySlug.data }
        : await supabase
            .from("products")
            .select(
              "id, name, description, price, category, image_urls, is_limited, product_variants(id, size, color, stock_quantity)",
            )
            .eq("id", id)
            .maybeSingle();
      if (byId.data) return byId.data as ProductFull;
      const fallback = FALLBACK_BY_SLUG.get(id) ?? FALLBACK_BY_ID.get(id);
      if (!fallback) return null;
      return {
        ...fallback,
        description: "Hand-finished in Sohag. Sculpted midsole and plush collar.",
        product_variants: [39, 40, 41, 42, 43, 44, 45].map((size) => ({
          id: `${fallback.id}-${size}`,
          size,
          color: "Original",
          stock_quantity: size === 45 ? 0 : 4,
        })),
      } as ProductFull;
    },
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ["reviews", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("reviews")
        .select("id, rating, review_text, created_at")
        .eq("product_id", id)
        .order("created_at", { ascending: false })
        .limit(6);
      return data ?? [];
    },
  });

  useEffect(() => {
    supabase
      .from("analytics_events")
      .insert({ event_type: "view_product", product_id: id })
      .then(() => {});
  }, [id]);

  if (isLoading)
    return (
      <>
        <Nav />
        <main className="mx-auto max-w-7xl px-4 py-8 md:py-12">
          <ProductDetailSkeleton />
          <section className="mt-16">
            <div className="grid gap-4 md:grid-cols-2">
              <ReviewsSkeleton count={2} />
              <ReviewsSkeleton count={2} />
            </div>
          </section>
        </main>
      </>
    );
  if (!product)
    return (
      <>
        <Nav />
        <div className="mx-auto max-w-7xl px-4 py-12">Not found</div>
      </>
    );

  const variants = product.product_variants ?? [];
  const selected = variants.find((v) => v.id === variantId);

  const handleAdd = () => {
    if (!selected) {
      toast.error(t("product.select_size"));
      return;
    }
    if (selected.stock_quantity <= 0) {
      toast.error(t("product.sold_out"));
      return;
    }
    add({
      variant_id: selected.id,
      product_id: product.id,
      name: product.name,
      image: product.image_urls[0],
      size: selected.size,
      price: product.price,
    });
    toast.success(product.name);
  };

  const toggleWishlist = async () => {
    if (!user) {
      navigate({ to: "/auth" });
      return;
    }
    const { data: liveAuth } = await supabase.auth.getUser();
    const liveUserId = liveAuth?.user?.id;
    if (!liveUserId) {
      navigate({ to: "/auth" });
      return;
    }
    const { error } = await supabase
      .from("wishlist")
      .insert({ user_id: liveUserId, product_id: product.id });
    if (error && error.code !== "23505") toast.error(error.message);
    else toast.success("Saved to wishlist");
  };

  const shownReviews = (reviews && reviews.length > 0 ? reviews : DEMO_REVIEWS) as {
    id: string;
    rating: number;
    review_text: string;
  }[];
  const isDemoReviews = !reviews || reviews.length === 0;
  const avgRating = shownReviews.reduce((s, r) => s + r.rating, 0) / shownReviews.length;

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-8 md:py-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              <img
                src={product.image_urls[imgIdx] ?? product.image_urls[0]}
                alt={`${product.name} sneaker in ${product.category} — Chero Store`}
                className="h-full w-full object-cover"
              />
              {product.is_limited && (
                <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-accent-foreground">
                  Limited
                </span>
              )}
            </div>
            {product.image_urls.length > 1 && (
              <div className="mt-3 flex gap-2">
                {product.image_urls.map((u, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className={`h-16 w-16 overflow-hidden rounded border-2 ${imgIdx === i ? "border-accent" : "border-transparent"}`}
                  >
                    <img
                      src={u}
                      alt={`${product.name} — view ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              {product.category}
            </p>
            <h1 className="mt-2 font-heading text-5xl tracking-wide md:text-6xl">{product.name}</h1>
            <div className="mt-3 flex items-center gap-2">
              {avgRating > 0 && (
                <>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${n <= Math.round(avgRating) ? "fill-accent text-accent" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">({shownReviews.length})</span>
                </>
              )}
            </div>
            <p className="mt-6 text-3xl font-semibold">{money(product.price, lang)}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            {/* size (EU / Egyptian) */}
            <div className="mt-8">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest">
                  {t("product.size")}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    EU · Egyptian
                  </span>
                  <SizeGuide />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[...variants]
                  .sort((a, b) => a.size - b.size)
                  .map((v) => {
                    const oos = v.stock_quantity <= 0;
                    return (
                      <button
                        key={v.id}
                        disabled={oos}
                        onClick={() => setVariantId(v.id)}
                        title={oos ? "Out of stock" : `${v.stock_quantity} in stock`}
                        className={`relative rounded-md border py-2 text-sm font-semibold transition-colors ${
                          variantId === v.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : oos
                              ? "cursor-not-allowed border-border bg-muted text-muted-foreground line-through opacity-40"
                              : "border-border hover:border-primary"
                        }`}
                      >
                        {v.size}
                      </button>
                    );
                  })}
                {variants.length === 0 && (
                  <p className="col-span-4 text-xs text-muted-foreground">No sizes available.</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={handleAdd}
                disabled={!selected || selected.stock_quantity <= 0}
                className="flex-1 rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
              >
                {t("product.add")}
              </button>

              <button
                onClick={toggleWishlist}
                className="group inline-flex items-center gap-2 rounded-full border border-accent bg-gradient-to-r from-transparent to-accent/10 px-5 py-3 text-sm font-bold uppercase tracking-widest text-accent-foreground hover:bg-accent/20"
              >
                <Sparkles className="h-4 w-4 text-accent" />
                <Heart className="h-4 w-4" />
                <span className="text-gold-shine">{t("product.wishlist")}</span>
              </button>
            </div>

            <div className="mt-8 rounded-lg border border-border p-5">
              <h2 className="font-heading text-xl tracking-wide">{t("ship.title")}</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>{t("ship.cod")}</li>
                <li>{t("ship.time")}</li>
                <li>{t("ship.outside")}</li>
                <li>{t("ship.returns")}</li>
              </ul>
            </div>
          </div>
        </div>

        {reviewsLoading ? (
          <section className="mt-16">
            <h2 className="mb-4 font-heading text-3xl">{t("product.reviews")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <ReviewsSkeleton count={2} />
              <ReviewsSkeleton count={2} />
            </div>
          </section>
        ) : (
          <section className="mt-16">
            <h2 className="mb-4 font-heading text-3xl">{t("product.reviews")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {shownReviews.map((r) => (
                <div key={r.id} className="rounded-lg border border-border p-4">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${n <= r.rating ? "fill-accent text-accent" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm">{r.review_text}</p>
                </div>
              ))}
            </div>
            {isDemoReviews && (
              <p className="mt-3 text-xs text-muted-foreground">{t("product.reviews_demo")}</p>
            )}
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
