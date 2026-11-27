import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { checkStockLines, listProductsServer, reverseGeocode } from "./storefront.server";

const linesSchema = z.object({
  lines: z.array(
    z.object({
      variant_id: z.string().uuid(),
      quantity: z.number().int().positive(),
      name: z.string(),
      size: z.number().nullable().optional(),
    }),
  ),
});

export const checkStock = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => linesSchema.parse(d))
  .handler(async ({ data }) =>
    checkStockLines(data.lines.map((l) => ({ ...l, size: l.size ?? null }))),
  );

const coordSchema = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

export const lookupAddress = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => coordSchema.parse(d))
  .handler(async ({ data }) => reverseGeocode(data.lat, data.lon));

export const listProducts = createServerFn({ method: "GET" }).handler(async () => listProductsServer());
