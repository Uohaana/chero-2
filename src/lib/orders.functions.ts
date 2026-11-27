import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const idSchema = z.object({ id: z.string().uuid() });

/**
 * Order confirmation lookup by unguessable order id. Returns only safe,
 * non-PII fields so a guest confirmation page can render without any
 * public blanket read access to the orders table.
 */
export const getOrderByReference = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => idSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("id, status, total_amount, created_at")
      .eq("id", data.id)
      .maybeSingle();
    if (error) return null;
    return order;
  });
