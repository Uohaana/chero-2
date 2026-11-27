import { useEffect, useState } from "react";
import { toast } from "sonner";
import { money } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { canRefuse, refuseOrder, autoConfirmDeadline, type OrderStatus } from "@/lib/orders";
import { supabase } from "@/integrations/supabase/client";

type Item = { id: string; quantity: number; price_at_purchase: number; product_name: string };
type Order = {
  id: string;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
  customer_name: string | null;
  customer_email: string | null;
  shipping_address: unknown;
  refusal_reason: string | null;
  order_items?: Item[] | null;
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending:   "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  confirmed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  shipped:   "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  delivered: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-300",
  cancelled: "bg-muted text-muted-foreground",
  refused:   "bg-destructive/15 text-destructive",
};

export function OrderRow({
  order,
  onChanged,
  showAdvancedActions = false,
}: {
  order: Order;
  onChanged: () => void;
  showAdvancedActions?: boolean;
}) {
  const { lang } = useI18n();
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [reason, setReason] = useState("");
  const [remaining, setRemaining] = useState(() => Math.max(0, autoConfirmDeadline(order.created_at).getTime() - Date.now()));

  useEffect(() => {
    if (order.status !== "pending") return;
    const t = setInterval(() => {
      setRemaining(Math.max(0, autoConfirmDeadline(order.created_at).getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(t);
  }, [order.status, order.created_at]);

  const addr = order.shipping_address as { name?: string; street?: string; flat?: string; city?: string; governorate?: string; phone?: string; postal_code?: string } | null;
  const refusable = canRefuse(order.status, order.created_at);

  const handleRefuse = async () => {
    if (!user) return;
    if (!confirm("Refuse this order? The customer will be notified.")) return;
    const { error } = await refuseOrder(order.id, reason, user.id);
    if (error) toast.error(error.message);
    else { toast.success("Order refused"); onChanged(); }
  };

  const setStatus = async (status: OrderStatus) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", order.id);
    if (error) toast.error(error.message); else { toast.success(status); onChanged(); }
  };

  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);

  return (
    <li className="rounded-lg border border-border">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-muted/40"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs">{order.id.slice(0, 8).toUpperCase()}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest ${STATUS_STYLES[order.status]}`}>
              {order.status}
            </span>
            {order.status === "pending" && refusable && (
              <span className="text-xs text-muted-foreground">
                auto-confirms in {mins}m {secs.toString().padStart(2, "0")}s
              </span>
            )}
          </div>
          <p className="mt-1 truncate font-medium">{addr?.name ?? order.customer_name ?? "—"}</p>
          <p className="truncate text-xs text-muted-foreground">
            {order.customer_email} · {new Date(order.created_at).toLocaleString(lang)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold">{money(Number(order.total_amount), lang)}</p>
          <p className="text-xs text-muted-foreground">{expanded ? "Hide" : "Details"}</p>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-border p-4 text-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Shipping address</h4>
              {addr ? (
                <div className="mt-2 space-y-0.5">
                  <p>{addr.name}</p>
                  <p>{addr.street}</p>
                  {addr.flat && <p>Flat / apt: {addr.flat}</p>}
                  <p>{[addr.city, addr.governorate].filter(Boolean).join(", ")} {addr.postal_code ?? ""}</p>
                  <p className="text-muted-foreground">{addr.phone}</p>
                </div>
              ) : (
                <p className="mt-2 text-muted-foreground">Not provided</p>
              )}
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Items</h4>
              <ul className="mt-2 space-y-1">
                {(order.order_items ?? []).map((it) => (
                  <li key={it.id} className="flex justify-between gap-2">
                    <span className="truncate">{it.product_name} × {it.quantity}</span>
                    <span className="tabular-nums">{money(Number(it.price_at_purchase) * it.quantity, lang)}</span>
                  </li>
                ))}
                {(order.order_items ?? []).length === 0 && <li className="text-muted-foreground">—</li>}
              </ul>
            </div>
          </div>

          {order.refusal_reason && (
            <p className="mt-4 rounded border border-destructive/40 bg-destructive/5 p-2 text-xs text-destructive">
              Refused: {order.refusal_reason}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {refusable && (
              <>
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason (optional)"
                  className="rounded border border-border bg-background px-3 py-1.5 text-xs"
                />
                <button
                  onClick={handleRefuse}
                  className="rounded-full bg-destructive px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-destructive-foreground"
                >
                  Refuse
                </button>
              </>
            )}
            {showAdvancedActions && order.status !== "refused" && order.status !== "cancelled" && (
              <select
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
                defaultValue={order.status}
                className="rounded border border-border bg-background px-2 py-1 text-xs"
              >
                <option value="pending">pending</option>
                <option value="confirmed">confirmed</option>
                <option value="shipped">shipped</option>
                <option value="delivered">delivered</option>
                <option value="cancelled">cancelled</option>
              </select>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
