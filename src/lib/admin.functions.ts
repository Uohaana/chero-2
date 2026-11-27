import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Admin-only: create a new employee auth account and grant the employee role. */
export const createEmployeeAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { email: string; password: string; name?: string }) => {
    if (!data.email || !data.password) throw new Error("Email and password required");
    if (data.password.length < 8) throw new Error("Password must be at least 8 characters");
    return data;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw new Error(roleError.message);
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { name: data.name ?? data.email.split("@")[0] },
    });
    if (createErr || !created?.user) throw new Error(createErr?.message ?? "Failed to create user");

    const uid = created.user.id;

    await supabaseAdmin.from("profiles").upsert({ id: uid, name: data.name ?? null, email: data.email });
    const { error: roleInsertErr } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: uid, role: "employee" });
    if (roleInsertErr && !roleInsertErr.message.includes("duplicate")) {
      throw new Error(roleInsertErr.message);
    }

    return { id: uid, email: data.email };
  });

/** Admin-only: revoke the employee role from a user (does not delete the auth account). */
export const revokeEmployee = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { userId: string }) => {
    if (!data.userId) throw new Error("userId required");
    return data;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_roles")
      .delete()
      .eq("user_id", data.userId)
      .eq("role", "employee");
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin-only: list employees with their profile info. */
export const listEmployees = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { data: roles, error } = await context.supabase
      .from("user_roles")
      .select("user_id, created_at")
      .eq("role", "employee")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const ids = (roles ?? []).map((r) => r.user_id);
    if (ids.length === 0) return [];

    const { data: profiles } = await context.supabase
      .from("profiles")
      .select("id, name, email")
      .in("id", ids);
    const byId = new Map((profiles ?? []).map((p) => [p.id, p]));

    return (roles ?? []).map((r) => {
      const p = byId.get(r.user_id);
      return {
        userId: r.user_id,
        name: p?.name ?? null,
        email: p?.email ?? null,
        createdAt: r.created_at,
      };
    });
  });
