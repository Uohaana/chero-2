import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in | Chero Store" },
      { name: "description", content: "Sign in to Chero." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { t, dir } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (user) navigate({ to: "/account" });
  }, [user, navigate]);

  const submitEmail = async () => {
    setLoading(true);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin, data: { name } },
      });
      if (error) toast.error(error.message);
      else toast.success("Account created");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) toast.error(error.message);
    }
    setLoading(false);
  };

  const sendReset = async () => {
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else setSent(true);
    setLoading(false);
  };

  if (mode === "forgot") {
    return (
      <div dir={dir} className="min-h-screen">
        <Nav />
        <main className="mx-auto max-w-md px-4 py-16">
          <h1 className="text-center font-heading text-4xl tracking-wide">
            {t("auth.reset.title")}
          </h1>
          {sent ? (
            <p className="mt-8 rounded-lg border border-border bg-muted/40 p-4 text-center text-sm text-muted-foreground">
              {t("auth.reset.sent")}
            </p>
          ) : (
            <div className="mt-8 space-y-3">
              <input
                type="email"
                placeholder={t("checkout.email")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
              />
              <button
                onClick={sendReset}
                disabled={loading || !email}
                className="w-full rounded-full bg-primary py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                ) : (
                  t("auth.reset.send")
                )}
              </button>
            </div>
          )}
          <button
            onClick={() => {
              setMode("signin");
              setSent(false);
            }}
            className="mt-4 w-full text-xs text-muted-foreground hover:text-foreground"
          >
            {t("auth.reset.back")}
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-center font-heading text-4xl tracking-wide">{t("auth.title")}</h1>
        <div className="mt-8 space-y-3">
          {mode === "signup" && (
            <input
              placeholder={t("checkout.name")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
            />
          )}
          <input
            type="email"
            placeholder={t("checkout.email")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder={t("auth.password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
          />
          {mode === "signin" && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMode("forgot")}
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                {t("auth.forgot")}
              </button>
            </div>
          )}
          <button
            onClick={submitEmail}
            disabled={loading || !email || !password}
            className="w-full rounded-full bg-primary py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="mx-auto h-4 w-4 animate-spin" />
            ) : mode === "signup" ? (
              t("auth.signup")
            ) : (
              t("nav.signin")
            )}
          </button>
          <button
            onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
            className="w-full text-xs text-muted-foreground hover:text-foreground"
          >
            {mode === "signup" ? t("auth.have") : t("auth.no")}
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
