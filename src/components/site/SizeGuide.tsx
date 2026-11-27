import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Ruler } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const ROWS: { eu: number; cm: number }[] = [
  { eu: 39, cm: 24.5 },
  { eu: 40, cm: 25.2 },
  { eu: 41, cm: 26.0 },
  { eu: 42, cm: 26.7 },
  { eu: 43, cm: 27.5 },
  { eu: 44, cm: 28.3 },
  { eu: 45, cm: 29.0 },
];

export function SizeGuide() {
  const { t } = useI18n();
  return (
    <Dialog>
      <DialogTrigger className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground underline-offset-4 hover:text-accent hover:underline">
        <Ruler className="h-3.5 w-3.5" />
        {t("product.size_guide")}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl tracking-wide">{t("size.title")}</DialogTitle>
          <DialogDescription>{t("size.sub")}</DialogDescription>
        </DialogHeader>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-[10px] uppercase tracking-widest text-muted-foreground">
              <th className="py-2 text-start">{t("size.eu")}</th>
              <th className="py-2 text-start">{t("size.foot")}</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.eu} className="border-b border-border/50">
                <td className="py-2 font-semibold">EU {r.eu}</td>
                <td className="py-2 text-muted-foreground">{r.cm.toFixed(1)} cm</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs leading-relaxed text-muted-foreground">{t("size.tip")}</p>
      </DialogContent>
    </Dialog>
  );
}
