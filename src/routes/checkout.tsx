import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { money } from "@/lib/format";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MapPin, Loader2 } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { checkStock, lookupAddress } from "@/lib/storefront.functions";
import { GeoError, geoMessage, getPosition, hasGeoPermission, saveLocation } from "@/lib/geo";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | Chero Store" },
      { name: "description", content: "Cash on delivery in Sohag." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CheckoutPage,
});

// Sohag approximate bounding box (lat 26.3–26.9, lon 31.4–32.0)
function isInSohag(lat: number, lon: number) {
  return lat >= 26.3 && lat <= 26.95 && lon >= 31.4 && lon <= 32.15;
}

function CheckoutPage() {
  const { t, lang, dir } = useI18n();
  const { items, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: user?.email ?? "",
    street: "",
    flat: "",
    city: "Sohag",
    governorate: "Sohag",
  });
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [inSohag, setInSohag] = useState<boolean | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locNote, setLocNote] = useState<string | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [promo, setPromo] = useState("");
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [soldOut, setSoldOut] = useState<
    { name: string; size: number | null; available: number }[] | null
  >(null);

  const runCheckStock = useServerFn(checkStock);
  const runLookupAddress = useServerFn(lookupAddress);

  const total = Math.max(0, subtotal - discount);

  const applyPosition = async (lat: number, lon: number, accuracy?: number) => {
    setCoords({ lat, lon });
    setInSohag(isInSohag(lat, lon));
    setLocError(null);
    let addr: Awaited<ReturnType<typeof runLookupAddress>> | null = null;
    try {
      addr = await runLookupAddress({ data: { lat, lon } });
      if (addr) {
        setForm((f) => ({
          ...f,
          street: addr!.street || f.street,
          city: addr!.city || f.city,
          governorate: addr!.governorate || f.governorate,
        }));
        setLocNote(addr.display || null);
      }
    } catch {
      setLocNote(null);
    } finally {
      setLocLoading(false);
    }
    void saveLocation({ lat, lon, accuracy }, addr, "checkout");
  };

  const detect = async () => {
    setLocLoading(true);
    setLocError(null);
    try {
      const c = await getPosition();
      await applyPosition(c.lat, c.lon, c.accuracy);
    } catch (e) {
      setLocLoading(false);
      const kind = e instanceof GeoError ? e.kind : "unavailable";
      const msg = geoMessage(kind);
      setLocError(msg);
      toast.error(msg);
    }
  };

  // On arrival, only auto-locate when permission was already granted — otherwise
  // a blocked/ignored prompt silently left the button spinning.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!(await hasGeoPermission())) return;
      if (cancelled) return;
      setLocLoading(true);
      try {
        const c = await getPosition({ enableHighAccuracy: false, maximumAge: 300000 });
        if (!cancelled) await applyPosition(c.lat, c.lon, c.accuracy);
      } catch {
        if (!cancelled) setLocLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPromo = async () => {
    if (!promo) return;
    const { data } = await supabase
      .from("promo_codes")
      .select("*")
      .eq("code", promo.toUpperCase())
      .eq("active", true)
      .maybeSingle();
    if (!data) {
      toast.error("Invalid code");
      return;
    }
    const val = Number(data.discount_value);
    const d = data.discount_type === "percentage" ? Math.round((subtotal * val) / 100) : val;
    setDiscount(d);
    toast.success(`- ${money(d, lang)}`);
  };

  const placeOrder = async () => {
    if (items.length === 0) {
      toast.error(t("cart.empty"));
      return;
    }
    if (!form.name || !form.phone || !form.street) {
      toast.error("Fill all fields");
      return;
    }
    setSubmitting(true);

    // Re-check stock server-side right before writing the order.
    try {
      const issues = await runCheckStock({
        data: {
          lines: items.map((i) => ({
            variant_id: i.variant_id,
            quantity: i.quantity,
            name: i.name,
            size: typeof i.size === "number" ? i.size : null,
          })),
        },
      });
      if (issues.length > 0) {
        setSoldOut(issues.map((i) => ({ name: i.name, size: i.size, available: i.available })));
        setSubmitting(false);
        return;
      }
    } catch (err) {
      const detail = err instanceof Error ? err.message : "";
      toast.error(
        detail ? `Could not verify stock: ${detail}` : "Could not verify stock. Please try again.",
      );
      setSubmitting(false);
      return;
    }

    // Use the live, server-validated user id so it matches auth.uid() for this
    // exact request — cached context state can be stale mid token-refresh.
    const { data: liveAuth } = await supabase.auth.getUser();
    const liveUserId = liveAuth?.user?.id ?? null;

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        user_id: liveUserId,
        total_amount: total,
        shipping_address: { ...form, latitude: coords?.lat, longitude: coords?.lon },
        payment_method: "cod",
        promo_code: promo || null,
        discount_amount: discount,
        customer_email: form.email || null,
        customer_name: form.name,
      })
      .select("id")
      .single();
    if (error || !order) {
      toast.error(error?.message ?? "Failed");
      setSubmitting(false);
      return;
    }

    const rows = items.map((i) => ({
      order_id: order.id,
      product_variant_id: i.variant_id,
      quantity: i.quantity,
      price_at_purchase: i.price,
      product_name: i.name,
      product_image: i.image,
      size: i.size,
    }));
    const { error: e2 } = await supabase.from("order_items").insert(rows);
    if (e2) {
      toast.error(e2.message);
      setSubmitting(false);
      return;
    }

    supabase
      .from("analytics_events")
      .insert({
        event_type: "purchase",
        user_id: liveUserId,
        metadata: { order_id: order.id, total },
      })
      .then(() => {});
    clear();
    navigate({ to: "/order/$id", params: { id: order.id } });
  };

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="font-heading text-5xl tracking-wide">{t("checkout.title")}</h1>

        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => void detect()}
                disabled={locLoading}
                className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60"
              >
                {locLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MapPin className="h-4 w-4" />
                )}
                {t("checkout.detect")}
              </button>
              <span className="text-xs text-muted-foreground">
                Or type your address manually below — everything stays editable.
              </span>
            </div>
            {locError && (
              <p className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">
                {locError}
              </p>
            )}
            {locNote && (
              <p className="rounded-md border border-border p-3 text-xs text-muted-foreground">
                {locNote}
              </p>
            )}
            {inSohag === true && (
              <p className="rounded-md bg-accent/20 p-3 text-sm text-accent-foreground">
                ✓ {t("checkout.sohag_ok")}
              </p>
            )}
            {inSohag === false && (
              <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {t("checkout.sohag_only")}
              </p>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <Field
                label={t("checkout.name")}
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
              />
              <Field
                label={t("checkout.phone")}
                value={form.phone}
                onChange={(v) => setForm({ ...form, phone: v })}
              />
              <Field
                label={t("checkout.email")}
                type="email"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
              />
              <Field
                label={t("checkout.city")}
                value={form.city}
                onChange={(v) => setForm({ ...form, city: v })}
              />
              <div className="md:col-span-2">
                <Field
                  label={t("checkout.street")}
                  value={form.street}
                  onChange={(v) => setForm({ ...form, street: v })}
                />
              </div>
              <Field
                label={t("checkout.flat")}
                value={form.flat}
                onChange={(v) => setForm({ ...form, flat: v })}
              />
              <Field
                label={t("checkout.gov")}
                value={form.governorate}
                onChange={(v) => setForm({ ...form, governorate: v })}
              />
            </div>
          </div>

          <aside className="h-fit space-y-4 rounded-lg border border-border p-6">
            <h2 className="font-heading text-2xl">Summary</h2>
            <ul className="space-y-2 text-sm">
              {items.map((i) => (
                <li key={i.id} className="flex justify-between gap-2">
                  <span className="truncate">
                    {i.name} × {i.quantity}
                  </span>
                  <span>{money(i.price * i.quantity, lang)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border pt-3">
              <div className="flex gap-2">
                <input
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder={t("checkout.promo")}
                  className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                <button
                  onClick={applyPromo}
                  className="rounded-md border border-border px-3 py-2 text-xs font-bold"
                >
                  {t("checkout.apply")}
                </button>
              </div>
              {discount > 0 && (
                <p className="mt-2 text-xs text-accent-foreground">- {money(discount, lang)}</p>
              )}
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
              <span>{t("cart.subtotal")}</span>
              <span>{money(total, lang)}</span>
            </div>
            <button
              onClick={placeOrder}
              disabled={submitting || items.length === 0}
              className="w-full rounded-full bg-primary py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="mx-auto h-4 w-4 animate-spin" />
              ) : (
                t("checkout.place")
              )}
            </button>
          </aside>
        </div>
      </main>
      <Footer />

      <AlertDialog open={soldOut !== null} onOpenChange={(o) => !o && setSoldOut(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sold out</AlertDialogTitle>
            <AlertDialogDescription>
              These items sold out while they were in your cart. Please remove or change them before
              ordering.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="space-y-1 text-sm">
            {soldOut?.map((s, i) => (
              <li key={i} className="flex justify-between gap-3 rounded-md bg-muted px-3 py-2">
                <span>
                  {s.name}
                  {s.size != null ? ` · EU ${s.size}` : ""}
                </span>
                <span className="font-semibold">
                  {s.available === 0 ? "Sold out" : `${s.available} left`}
                </span>
              </li>
            ))}
          </ul>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => {
                setSoldOut(null);
                navigate({ to: "/cart" });
              }}
            >
              Go to cart
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none"
      />
    </label>
  );
}
