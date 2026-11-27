import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/format";
import { OrderListSkeleton } from "@/components/site/Skeletons";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account | Chero Store" },
      { name: "description", content: "Your Chero profile and order history, including delivery status for every cash-on-delivery order." },
      { property: "og:title", content: "My Account | Chero Store" },
      { property: "og:description", content: "Your Chero profile and order history, including delivery status for every cash-on-delivery order." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Account,
});

function Account() {
  const { t, lang, dir } = useI18n();
  const { user, loading, signOut, isAdmin, isEmployee } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (!loading && !user) navigate({ to: "/auth" }); }, [loading, user, navigate]);

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ["my-orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("orders").select("id, created_at, status, total_amount").eq("user_id", user!.id).order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  if (!user) return null;

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">{t("nav.account")}</p>
            <h1 className="font-heading text-4xl">{user.email}</h1>
          </div>
          <button onClick={signOut} className="text-sm text-muted-foreground hover:text-destructive">{t("nav.signout")}</button>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 text-xs">
          <Link to="/wishlist" className="rounded-full border border-border px-3 py-1 hover:bg-muted">{t("nav.wishlist")}</Link>
          {isAdmin && <Link to="/admin" className="rounded-full border border-accent px-3 py-1 text-accent-foreground">{t("nav.admin")}</Link>}
          {isEmployee && <Link to="/employee" className="rounded-full border border-accent px-3 py-1 text-accent-foreground">{t("nav.employee")}</Link>}
        </div>

        <h2 className="mt-10 font-heading text-2xl">{t("orders.title")}</h2>
        {ordersLoading ? (
          <div className="mt-4"><OrderListSkeleton /></div>
        ) : (orders?.length ?? 0) === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">{t("orders.empty")}</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {orders!.map((o) => (
              <li key={o.id} className="flex items-center justify-between rounded-lg border border-border p-4 text-sm">
                <div>
                  <p className="font-mono text-xs">{o.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground">{new Date(o.created_at as string).toLocaleDateString()} · {o.status}</p>
                </div>
                <span className="font-semibold">{money(Number(o.total_amount), lang)}</span>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}
