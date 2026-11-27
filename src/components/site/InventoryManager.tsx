import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { InventorySkeleton } from "@/components/site/Skeletons";

type Variant = { id: string; size: number; color: string; stock_quantity: number };
type Product = { id: string; name: string; image_urls: string[] | null; product_variants: Variant[] };

export function InventoryManager() {
  const { data: products, refetch, isLoading } = useQuery({
    queryKey: ["admin-inventory"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("id, name, image_urls, product_variants(id, size, color, stock_quantity)")
        .order("name");
      return (data ?? []) as Product[];
    },
  });

  const [q, setQ] = useState("");
  const filtered = (products ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));

  const updateStock = async (variantId: string, stock: number) => {
    const { error } = await supabase
      .from("product_variants")
      .update({ stock_quantity: Math.max(0, stock) })
      .eq("id", variantId);
    if (error) toast.error(error.message);
    else { toast.success("Stock updated"); refetch(); }
  };

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search products…"
        className="mb-4 w-full rounded border border-border bg-background px-3 py-2 text-sm md:w-80"
      />
      {isLoading ? <InventorySkeleton /> : (
      <div className="space-y-4">
        {filtered.length === 0 && (
          <p className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">No products.</p>
        )}
        {filtered.map((p) => (
          <div key={p.id} className="rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              {p.image_urls?.[0] && (
                <img
                  src={p.image_urls[0]}
                  alt={`${p.name} sneaker — stock management thumbnail`}
                  loading="lazy"
                  className="h-14 w-14 shrink-0 rounded-md object-cover"
                />
              )}
              <p className="font-semibold">{p.name}</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {[...p.product_variants].sort((a, b) => a.size - b.size).map((v) => (
                <StockCell key={v.id} variant={v} onSave={(n) => updateStock(v.id, n)} />
              ))}
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}

function StockCell({ variant, onSave }: { variant: Variant; onSave: (n: number) => void }) {
  const [val, setVal] = useState(String(variant.stock_quantity));
  const changed = Number(val) !== variant.stock_quantity;
  return (
    <div className="flex items-center gap-2 rounded border border-border p-2">
      <span className="text-xs font-semibold text-muted-foreground">EU {variant.size}</span>
      <input
        type="number"
        min={0}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        className="w-14 rounded border border-border bg-background px-2 py-1 text-sm"
      />
      {changed && (
        <button
          onClick={() => onSave(Number(val) || 0)}
          className="rounded bg-foreground px-2 py-1 text-[10px] font-bold uppercase text-background"
        >
          Save
        </button>
      )}
    </div>
  );
}
