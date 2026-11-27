import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Made By | Chero Store" },
      { name: "description", content: "The story of Chero — cinematic sneakers, handcrafted in Sohag." },
      { property: "og:title", content: "Made By | Chero Store" },
      { property: "og:description", content: "The story of Chero." },
      { property: "og:image", content: "https://chero-store.vercel.app/images/uu3.jpg" },
      { name: "twitter:image", content: "https://chero-store.vercel.app/images/uu3.jpg" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/about" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Made By | Chero Store" },
      { name: "twitter:description", content: "The story of Chero." },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

function About() {
  const { t, dir } = useI18n();
  return (
    <div dir={dir} className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-4 py-16">
        <img src="/images/uu3.jpg" alt="Yohana Nashat Gad, founder of Sheon Web Development Studios and creator of the Chero demo storefront" className="mx-auto h-64 w-64 rounded-full object-cover shadow-xl" />
        <h1 className="mt-8 text-center font-heading text-6xl tracking-wide">{t("about.title")}</h1>
        <p className="mt-6 text-center text-lg leading-relaxed text-muted-foreground">{t("about.body")}</p>
        <div className="mt-12 flex justify-center">
          <a
            href="https://uu-portfolio.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm font-bold uppercase tracking-widest text-primary-foreground shadow-lg transition-transform hover:scale-105"
          >
            {t("about.portfolio")}
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
