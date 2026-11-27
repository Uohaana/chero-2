import { supabase } from "@/integrations/supabase/client";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refused";

/** How long an admin/employee has to refuse a pending order before auto-confirm. */
export const AUTO_CONFIRM_MS = 60 * 60 * 1000; // 1 hour

export function autoConfirmDeadline(createdAt: string): Date {
  return new Date(new Date(createdAt).getTime() + AUTO_CONFIRM_MS);
}

export function msUntilAutoConfirm(createdAt: string): number {
  return autoConfirmDeadline(createdAt).getTime() - Date.now();
}

export function canRefuse(status: OrderStatus, createdAt: string): boolean {
  return status === "pending" && msUntilAutoConfirm(createdAt) > 0;
}

export async function refuseOrder(orderId: string, reason: string, userId: string) {
  const { error } = await supabase
    .from("orders")
    .update({
      status: "refused",
      refused_at: new Date().toISOString(),
      refused_by: userId,
      refusal_reason: reason || null,
    })
    .eq("id", orderId);
  return { error };
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
  return { error };
}
