import { createClient } from "@supabase/supabase-js";
import { supabasePublishableKey, supabaseUrl } from "./env.server";

export type StockIssue = {
  variant_id: string;
  name: string;
  size: number | null;
  requested: number;
  available: number;
};

function publicClient() {
  const url = supabaseUrl();
  const key = supabasePublishableKey();
  const isOpaqueKey = key.startsWith("sb_publishable_") || key.startsWith("sb_secret_");

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      // New-style Supabase keys are opaque strings, not JWTs — sending them as
      // `Authorization: Bearer` makes PostgREST reject the request.
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) new Headers(init.headers).forEach((v, k) => headers.set(k, v));
        if (isOpaqueKey && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}



export async function checkStockLines(
  lines: { variant_id: string; quantity: number; name: string; size: number | null }[],
): Promise<StockIssue[]> {
  if (lines.length === 0) return [];
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("product_variants")
    .select("id, size, stock_quantity")
    .in("id", lines.map((l) => l.variant_id));
  if (error) throw new Error(error.message);

  const bySize = new Map<string, { size: number | null; stock_quantity: number }>();
  for (const v of data ?? []) bySize.set(v.id as string, v as never);

  const issues: StockIssue[] = [];
  for (const line of lines) {
    const v = bySize.get(line.variant_id);
    const available = v?.stock_quantity ?? 0;
    if (available < line.quantity) {
      issues.push({
        variant_id: line.variant_id,
        name: line.name,
        size: line.size ?? v?.size ?? null,
        requested: line.quantity,
        available,
      });
    }
  }
  return issues;
}

export type GeoAddress = {
  street: string;
  city: string;
  governorate: string;
  country: string;
  display: string;
};

export async function reverseGeocode(lat: number, lon: number): Promise<GeoAddress | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&addressdetails=1&accept-language=en`;
  const res = await fetch(url, { headers: { "User-Agent": "chero-store/1.0 (checkout address lookup)" } });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    display_name?: string;
    address?: Record<string, string>;
  };
  const a = json.address ?? {};
  const streetParts = [a.house_number, a.road ?? a.pedestrian ?? a.neighbourhood ?? a.suburb].filter(Boolean);
  return {
    street: streetParts.join(" "),
    city: a.city ?? a.town ?? a.village ?? a.municipality ?? a.county ?? "",
    governorate: a.state ?? a.region ?? a.county ?? "",
    country: a.country ?? "",
    display: json.display_name ?? "",
  };
}

export type ProductListItem = {
  id: string;
  name: string;
  price: number;
  image_urls: string[];
  is_limited: boolean;
  category: string;
};

export async function listProductsServer(): Promise<ProductListItem[]> {
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, price, image_urls, is_limited, category")
    .order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as ProductListItem[];
}
