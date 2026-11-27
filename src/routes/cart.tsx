import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { Minus, Plus, Trash2 } from "lucide-react";
import { CartLinesSkeleton } from "@/components/site/Skeletons";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Bag | Chero Store" },
      { name: "description", content: "Your bag." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { t, lang, dir } = useI18n();
  const { items, remove, setQty, subtotal, hydrated } = useCart();

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="font-heading text-5xl tracking-wide">{t("cart.title")}</h1>
        {!hydrated ? (
          <CartLinesSkeleton />
        ) : items.length === 0 ? (
          <div className="mt-12 rounded-lg border border-border p-12 text-center">
            <p className="text-muted-foreground">{t("cart.empty")}</p>
            <Link
              to="/shop"
              className="mt-4 inline-block rounded-full bg-primary px-6 py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground"
            >
              {t("cart.continue")}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
            <ul className="space-y-4">
              {items.map((i) => (
                <li key={i.id} className="flex gap-4 rounded-lg border border-border p-4">
                  <img src={i.image} alt={i.name} className="h-24 w-24 rounded-md object-cover" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-xl">{i.name}</h3>
                        <p className="text-xs text-muted-foreground">Size {i.size}</p>
                      </div>
                      <button
                        onClick={() => remove(i.id)}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-border">
                        <button
                          onClick={() => setQty(i.id, i.quantity - 1)}
                          className="p-1.5 hover:bg-muted"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{i.quantity}</span>
                        <button
                          onClick={() => setQty(i.id, i.quantity + 1)}
                          className="p-1.5 hover:bg-muted"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-semibold">{money(i.price * i.quantity, lang)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="h-fit rounded-lg border border-border p-6">
              <div className="flex items-center justify-between text-sm">
                <span>{t("cart.subtotal")}</span>
                <span className="font-semibold">{money(subtotal, lang)}</span>
              </div>
              <Link
                to="/checkout"
                className="mt-6 block rounded-full bg-primary py-3 text-center text-sm font-bold uppercase tracking-widest text-primary-foreground hover:opacity-95"
              >
                {t("cart.checkout")}
              </Link>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
