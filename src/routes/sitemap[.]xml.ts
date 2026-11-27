import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { FALLBACK_PRODUCTS } from "@/lib/catalog";

const FALLBACK_BASE_URL = "https://chero-store.vercel.app";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

// Public, indexable pages only. Admin/employee/account/cart/checkout/wishlist/
// order pages are session-scoped or transactional and stay out of the sitemap.
const STATIC_ENTRIES: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/shop", changefreq: "daily", priority: "0.9" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/faq", changefreq: "monthly", priority: "0.5" },
  { path: "/privacy", changefreq: "yearly", priority: "0.2" },
  { path: "/terms", changefreq: "yearly", priority: "0.2" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // Derive the origin from the incoming request so the sitemap is correct
        // on any host; fall back to the production domain if unavailable.
        let BASE_URL = FALLBACK_BASE_URL;
        try {
          BASE_URL = new URL(request.url).origin;
        } catch {
          // keep fallback
        }
        const entries: SitemapEntry[] = [...STATIC_ENTRIES];

        try {
          const { createClient } = await import("@supabase/supabase-js");
          const key =
            process.env["SUPABASE_PUBLISHABLE_KEY"] ??
            process.env["VITE_SUPABASE_PUBLISHABLE_KEY"]!;
          const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"]!;
          const supabase = createClient(url, key, {
            auth: { persistSession: false, autoRefreshToken: false },
            global: {
              fetch: (input, init) => {
                const headers = new Headers(init?.headers);
                if (key.startsWith("sb_") && headers.get("Authorization") === "Bearer " + key) {
                  headers.delete("Authorization");
                }
                headers.set("apikey", key);
                return fetch(input, { ...init, headers });
              },
            },
          });

          const pageSize = 1000;
          for (let offset = 0; ; offset += pageSize) {
            const { data, error } = await supabase
              .from("products")
              .select("id, slug, name")
              .order("id")
              .range(offset, offset + pageSize - 1);
            if (error) throw error;
            entries.push(
              ...(data ?? []).map((p) => ({
                path: `/product/${encodeURIComponent(
                  String(
                    p.slug ??
                      p.name
                        ?.toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)/g, "") ??
                      p.id,
                  ),
                )}`,
                changefreq: "weekly" as const,
                priority: "0.7",
              })),
            );
            if (!data || data.length < pageSize) break;
          }
        } catch {
          entries.push(
            ...FALLBACK_PRODUCTS.map((p) => ({
              path: `/product/${p.slug}`,
              changefreq: "weekly" as const,
              priority: "0.7",
            })),
          );
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
