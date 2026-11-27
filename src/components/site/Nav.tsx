import { Link } from "@tanstack/react-router";
import { ShoppingBag, Heart, User, Menu, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import mark from "@/assets/brand/chero-mark-transparent.png";

export function Nav() {
  const { t, lang, setLang } = useI18n();
  const { count } = useCart();
  const { user, isAdmin, isEmployee } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={mark} alt="Chero Store logo" className="h-9 w-auto" />
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/" className="text-sm font-medium hover:text-accent transition-colors">{t("nav.home")}</Link>
          <Link to="/shop" className="text-sm font-medium hover:text-accent transition-colors">{t("nav.shop")}</Link>
          <Link to="/about" className="text-sm font-medium hover:text-accent transition-colors">{t("nav.about")}</Link>
          <Link to="/faq" className="text-sm font-medium hover:text-accent transition-colors">{t("nav.faq")}</Link>
          {isAdmin && <Link to="/admin" className="text-sm font-medium text-accent">{t("nav.admin")}</Link>}
          {isEmployee && <Link to="/employee" className="text-sm font-medium text-accent">{t("nav.employee")}</Link>}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={() => setLang(lang === "en" ? "ar" : "en")} className="rounded-md border border-border px-2 py-1 text-xs font-semibold hover:bg-muted">
            {lang === "en" ? "AR" : "EN"}
          </button>
          <Link to="/wishlist" className="rounded-md p-2 hover:bg-muted" aria-label={t("nav.wishlist")}>
            <Heart className="h-5 w-5" />
          </Link>
          <Link to={user ? "/account" : "/auth"} className="rounded-md p-2 hover:bg-muted" aria-label={t("nav.account")}>
            <User className="h-5 w-5" />
          </Link>
          <Link to="/cart" className="relative rounded-md p-2 hover:bg-muted" aria-label={t("nav.cart")}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
                {count}
              </span>
            )}
          </Link>
          <button className="rounded-md p-2 hover:bg-muted md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            <Link to="/" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-muted">{t("nav.home")}</Link>
            <Link to="/shop" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-muted">{t("nav.shop")}</Link>
            <Link to="/about" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-muted">{t("nav.about")}</Link>
            <Link to="/faq" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-muted">{t("nav.faq")}</Link>
            {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-muted">{t("nav.admin")}</Link>}
            {isEmployee && <Link to="/employee" onClick={() => setOpen(false)} className="rounded px-2 py-2 hover:bg-muted">{t("nav.employee")}</Link>}
          </nav>
        </div>
      )}
    </header>
  );
}
