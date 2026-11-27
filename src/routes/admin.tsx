import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/format";
import { toast } from "sonner";
import { OrderRow } from "@/components/site/OrderRow";
import { createEmployeeAccount, listEmployees, revokeEmployee } from "@/lib/admin.functions";
import { InventoryManager } from "@/components/site/InventoryManager";
import { OrderRowsSkeleton, StatsSkeleton, TeamSkeleton } from "@/components/site/Skeletons";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin | Chero Store" },
      { name: "description", content: "Chero staff console for orders, stock levels and team accounts." },
      { property: "og:title", content: "Admin | Chero Store" },
      { property: "og:description", content: "Chero staff console for orders, stock levels and team accounts." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { lang, dir } = useI18n();
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/auth" });
    else if (!isAdmin) navigate({ to: "/" });
  }, [user, isAdmin, loading, navigate]);

  const { data: orders, refetch, isLoading: ordersLoading } = useQuery({
    queryKey: ["admin-orders"],
    enabled: !!user && isAdmin,
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(id, quantity, price_at_purchase, product_name)")
        .order("created_at", { ascending: false })
        .limit(100);
      return data ?? [];
    },
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    enabled: !!user && isAdmin,
    queryFn: async () => {
      const { count: products } = await supabase.from("products").select("*", { count: "exact", head: true });
      const { count: pending } = await supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending");
      const { data: totalOrders } = await supabase.from("orders").select("total_amount");
      const revenue = (totalOrders ?? []).reduce((s, o) => s + Number(o.total_amount), 0);
      return { products, pending, revenue };
    },
  });

  const listEmployeesFn = useServerFn(listEmployees);
  const createEmployeeFn = useServerFn(createEmployeeAccount);
  const revokeEmployeeFn = useServerFn(revokeEmployee);

  const { data: employees, refetch: refetchEmployees, isLoading: employeesLoading } = useQuery({
    queryKey: ["admin-employees"],
    enabled: !!user && isAdmin,
    queryFn: () => listEmployeesFn(),
  });

  const [empEmail, setEmpEmail] = useState("");
  const [empPassword, setEmpPassword] = useState("");
  const [empName, setEmpName] = useState("");

  const createEmp = useMutation({
    mutationFn: (v: { email: string; password: string; name?: string }) => createEmployeeFn({ data: v }),
    onSuccess: () => {
      toast.success("Employee created");
      setEmpEmail(""); setEmpPassword(""); setEmpName("");
      refetchEmployees();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const revokeEmp = useMutation({
    mutationFn: (userId: string) => revokeEmployeeFn({ data: { userId } }),
    onSuccess: () => { toast.success("Access revoked"); refetchEmployees(); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user || !isAdmin) return null;

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="font-heading text-5xl">Executive Dashboard</h1>
        <div className="mt-6">
          {statsLoading ? (
            <StatsSkeleton />
          ) : (
            <div className="grid grid-cols-3 gap-4">
              <Stat label="Products" value={stats?.products ?? 0} />
              <Stat label="Pending" value={stats?.pending ?? 0} />
              <Stat label="Revenue" value={money(stats?.revenue ?? 0, lang)} />
            </div>
          )}
        </div>

        <section className="mt-12">
          <h2 className="font-heading text-3xl">Recent orders</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pending orders auto-confirm 1 hour after checkout unless you refuse them.
          </p>
          {ordersLoading ? (
            <div className="mt-4"><OrderRowsSkeleton /></div>
          ) : (
            <ul className="mt-4 space-y-3">
              {(orders ?? []).length === 0 && (
                <li className="rounded-lg border border-border p-8 text-center text-muted-foreground">No orders yet.</li>
              )}
              {(orders ?? []).map((o) => (
                <OrderRow key={o.id} order={o} onChanged={refetch} showAdvancedActions />
              ))}
            </ul>
          )}
        </section>

        <section className="mt-16">
          <h2 className="font-heading text-3xl">Team</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Employees can see every order and refuse any within the 1-hour window.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!empEmail || !empPassword) return;
              createEmp.mutate({ email: empEmail, password: empPassword, name: empName || undefined });
            }}
            className="mt-4 grid gap-3 rounded-lg border border-border p-4 md:grid-cols-4"
          >
            <input value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Name (optional)" className="rounded border border-border bg-background px-3 py-2 text-sm" />
            <input value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} type="email" required placeholder="email@chero.com" className="rounded border border-border bg-background px-3 py-2 text-sm" />
            <input value={empPassword} onChange={(e) => setEmpPassword(e.target.value)} type="password" required minLength={8} placeholder="Password (min 8)" className="rounded border border-border bg-background px-3 py-2 text-sm" />
            <button disabled={createEmp.isPending} className="rounded-full bg-foreground px-4 py-2 text-xs font-bold uppercase tracking-widest text-background disabled:opacity-50">
              {createEmp.isPending ? "Creating…" : "Add employee"}
            </button>
          </form>

          {employeesLoading ? (
            <div className="mt-4"><TeamSkeleton /></div>
          ) : (
          <ul className="mt-4 divide-y divide-border rounded-lg border border-border">
            {(employees ?? []).length === 0 && (
              <li className="p-4 text-sm text-muted-foreground">No employees yet.</li>
            )}
            {(employees ?? []).map((e) => (
              <li key={e.userId} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{e.name ?? e.email ?? e.userId.slice(0, 8)}</p>
                  <p className="text-xs text-muted-foreground">{e.email}</p>
                </div>
                <button
                  onClick={() => { if (confirm("Revoke employee access?")) revokeEmp.mutate(e.userId); }}
                  className="rounded-full border border-border px-3 py-1 text-xs uppercase tracking-widest hover:bg-muted"
                >
                  Revoke
                </button>
              </li>
            ))}
          </ul>
          )}
        </section>

        <section className="mt-16">
          <h2 className="font-heading text-3xl">Inventory</h2>
          <p className="mt-1 text-sm text-muted-foreground">Edit stock levels per size. Sizes with 0 stock are hidden from customers.</p>
          <div className="mt-4">
            <InventoryManager />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border p-6">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-4xl">{value}</p>
    </div>
  );
}
