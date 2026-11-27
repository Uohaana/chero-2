import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — CHERO" },
      { name: "description", content: "Set a new password for your CHERO account." },
      { property: "og:title", content: "Reset password — CHERO" },
      { property: "og:description", content: "Set a new password for your CHERO account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      setValid(!!data.session);
      setReady(true);
    };
    // Supabase parses the recovery link hash asynchronously on load.
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) { setValid(true); setReady(true); }
    });
    const timer = setTimeout(check, 600);
    return () => { cancelled = true; clearTimeout(timer); sub.subscription.unsubscribe(); };
  }, []);

  const submit = async () => {
    setError(null);
    if (password.length < 6) { setError(t("auth.reset.short")); return; }
    if (password !== confirm) { setError(t("auth.reset.mismatch")); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) { setError(err.message); return; }
    setDone(true);
    toast.success(t("auth.reset.done"));
    navigate({ to: "/account" });
  };

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-center font-heading text-4xl tracking-wide">{t("auth.reset.title")}</h1>

        {!ready ? (
          <Loader2 className="mx-auto mt-10 h-5 w-5 animate-spin text-muted-foreground" />
        ) : !valid ? (
          <div className="mt-8 space-y-4 text-center">
            <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {t("auth.reset.invalid")}
            </p>
            <Link to="/auth" className="inline-block text-xs text-muted-foreground hover:text-foreground">
              {t("auth.reset.back")}
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            <input
              type="password"
              placeholder={t("auth.reset.new")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
            />
            <input
              type="password"
              placeholder={t("auth.reset.confirm")}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
            <button
              onClick={submit}
              disabled={loading || done || !password || !confirm}
              className="w-full rounded-full bg-primary py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground disabled:opacity-50"
            >
              {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : t("auth.reset.save")}
            </button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
