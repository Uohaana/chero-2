import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getOrderByReference } from "@/lib/orders.functions";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/format";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/order/$id")({
  head: () => ({
    meta: [
      { title: "Order Confirmation | Chero Store" },
      { name: "description", content: "Your Chero order summary, delivery address and cash-on-delivery total." },
      { property: "og:title", content: "Order Confirmation | Chero Store" },
      { property: "og:description", content: "Your Chero order summary, delivery address and cash-on-delivery total." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OrderConfirm,
});

function OrderConfirm() {
  const { id } = Route.useParams();
  const { t, lang, dir } = useI18n();
  const fetchOrder = useServerFn(getOrderByReference);
  const { data } = useQuery({
    queryKey: ["order", id],
    queryFn: () => fetchOrder({ data: { id } }),
  });

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-accent" />
        <h1 className="mt-6 font-heading text-4xl tracking-wide">{t("order.thankyou")}</h1>
        {data && (
          <div className="mt-6 rounded-lg border border-border p-6 text-left">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">{t("order.number")}</p>
            <p className="font-mono text-sm">{id.slice(0, 8).toUpperCase()}</p>
            <p className="mt-4 text-2xl font-bold">{money(Number(data.total_amount), lang)}</p>
            <p className="mt-2 text-sm text-muted-foreground">COD · {data.status}</p>
          </div>
        )}
        <Link to="/shop" className="mt-8 inline-block rounded-full border border-border px-6 py-3 text-sm font-semibold">Continue shopping</Link>
      </main>
      <Footer />
    </div>
  );
}
