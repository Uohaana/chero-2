import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ | Chero Store" },
      { name: "description", content: "Answers about Chero delivery in Sohag, cash-on-delivery payment, EU sneaker sizing, returns and exchanges." },
      { property: "og:title", content: "FAQ | Chero Store" },
      { property: "og:description", content: "Delivery, payment, sizing and returns questions answered." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/faq" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "FAQ | Chero Store" },
      { name: "twitter:description", content: "Delivery, payment, sizing and returns questions answered." },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
  }),
  component: FAQ,
});

const items = {
  en: [
    { q: "Where do you deliver, and how long does it take?", a: "Free cash-on-delivery inside Sohag, arriving in 1–3 business days. Other governorates are served by prepaid courier (EGP 70) in 3–6 business days." },
    { q: "How does payment work?", a: "Cash on delivery — you pay our courier in person when your order arrives." },
    { q: "What sizes do you carry?", a: "EU (Egyptian) sizing only, EU 39–45. Every product page has a size guide with foot lengths in centimetres." },
    { q: "Can I return or exchange?", a: "Yes — free returns or exchanges within 14 days of delivery, unworn and in the original box." },
  ],
  ar: [
    { q: "أين توصلون وكم يستغرق التوصيل؟", a: "توصيل مجاني مع الدفع عند الاستلام داخل سوهاج خلال 1–3 أيام عمل. باقي المحافظات بشحن مدفوع مقدمًا (70 جنيهًا) خلال 3–6 أيام عمل." },
    { q: "كيف تعمل عملية الدفع؟", a: "الدفع عند الاستلام — تدفع لمندوبنا عند وصول الطلب." },
    { q: "ما هي المقاسات المتوفرة؟", a: "مقاسات أوروبية (مصرية) فقط، من 39 إلى 45. يوجد دليل مقاسات بالسنتيمتر في كل صفحة منتج." },
    { q: "هل يمكن الاسترجاع؟", a: "نعم — استرجاع أو استبدال مجاني خلال 14 يومًا من الاستلام، غير مستخدم وبعلبته الأصلية." },
  ],
};

function FAQ() {
  const { t, lang, dir } = useI18n();
  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-heading text-5xl">{t("faq.title")}</h1>
        <Accordion type="single" collapsible className="mt-8">
          {items[lang].map((it, i) => (
            <AccordionItem key={i} value={`i-${i}`}>
              <AccordionTrigger className="text-left font-heading text-xl">{it.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{it.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </main>
      <Footer />
    </div>
  );
}
