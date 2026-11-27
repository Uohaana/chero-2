import { Link, useRouterState } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const fullDisclosure = pathname === "/about";

  return (
    <footer className="mt-20 border-t border-border/60 bg-[color:var(--navy-deep)] text-[color:var(--ivory)]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <div className="font-heading text-2xl tracking-widest text-gold-shine">CHERO</div>
          <p className="mt-3 text-sm opacity-75">{t("footer.tag")}</p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <Link to="/shop" className="hover:text-accent">{t("nav.shop")}</Link>
          <Link to="/about" className="hover:text-accent">{t("nav.about")}</Link>
          <Link to="/faq" className="hover:text-accent">{t("nav.faq")}</Link>
          <Link to="/terms" className="hover:text-accent">{t("footer.terms")}</Link>
          <Link to="/privacy" className="hover:text-accent">{t("footer.privacy")}</Link>
        </div>
        <div className="text-sm opacity-75">
          <p>Sohag, Egypt</p>
          <p className="mt-2">© {new Date().getFullYear()} chero.all rights reserved</p>
          {fullDisclosure ? (
            <p className="mt-3 max-w-sm text-xs leading-relaxed opacity-70">{t("footer.credit")}</p>
          ) : (
            <Link
              to="/about"
              className="mt-3 inline-block text-[10px] font-semibold uppercase tracking-[0.25em] opacity-60 hover:text-accent hover:opacity-100"
            >
              Demo · SWDS
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
