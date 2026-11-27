import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { OrderRow } from "@/components/site/OrderRow";
import { OrderRowsSkeleton } from "@/components/site/Skeletons";

export const Route = createFileRoute("/employee")({
  head: () => ({
    meta: [
      { title: "Deliveries | Chero Store" },
      { name: "description", content: "Chero delivery console listing incoming orders and customer addresses in Sohag." },
      { property: "og:title", content: "Deliveries | Chero Store" },
      { property: "og:description", content: "Chero delivery console listing incoming orders and customer addresses in Sohag." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Employee,
});

function Employee() {
  const { dir } = useI18n();
  const { user, isEmployee, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/auth" });
    else if (!isEmployee && !isAdmin) navigate({ to: "/" });
  }, [user, isEmployee, isAdmin, loading, navigate]);

  const { data, refetch, isLoading } = useQuery({
    queryKey: ["employee-orders"],
    enabled: !!user && (isEmployee || isAdmin),
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(id, quantity, price_at_purchase, product_name)")
        .order("created_at", { ascending: false })
        .limit(100);
      return data ?? [];
    },
  });

  if (!user || (!isEmployee && !isAdmin)) return null;

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="font-heading text-5xl">Orders</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Every order. Refuse pending orders within 1 hour of checkout — otherwise they auto-confirm.
        </p>

        {isLoading ? (
          <div className="mt-8"><OrderRowsSkeleton /></div>
        ) : (
        <ul className="mt-8 space-y-3">
          {(data?.length ?? 0) === 0 && (
            <li className="rounded-lg border border-border p-8 text-center text-muted-foreground">No orders yet.</li>
          )}
          {data?.map((o) => (
            <OrderRow key={o.id} order={o} onChanged={refetch} />
          ))}
        </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}
