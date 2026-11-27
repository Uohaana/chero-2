import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { Sparkles } from "lucide-react";
import { ProductGridSkeleton } from "@/components/site/Skeletons";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist | Chero Store" },
      { name: "description", content: "Your saved Chero pairs — revisit the silhouettes you shortlisted before they sell out." },
      { property: "og:title", content: "Wishlist | Chero Store" },
      { property: "og:description", content: "Your saved Chero pairs — revisit the silhouettes you shortlisted before they sell out." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Wishlist,
});

function Wishlist() {
  const { t, dir } = useI18n();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!loading && !user) navigate({ to: "/auth" }); }, [loading, user, navigate]);

  const { data, isLoading } = useQuery({
    queryKey: ["wishlist", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("wishlist")
        .select("product_id, products(id, name, price, image_urls, is_limited, category)")
        .eq("user_id", user!.id);
      return (data ?? []).map((r) => r.products as unknown as ProductCardData).filter(Boolean);
    },
  });

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          <h1 className="font-heading text-5xl tracking-wide text-gold-shine">{t("wishlist.title")}</h1>
        </div>
        {isLoading || loading ? (
          <div className="mt-8"><ProductGridSkeleton count={4} /></div>
        ) : (data?.length ?? 0) === 0 ? (
          <p className="mt-8 text-muted-foreground">{t("wishlist.empty")} <Link to="/shop" className="underline">{t("nav.shop")}</Link></p>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {data!.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
