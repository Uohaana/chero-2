import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions | Chero Store" },
      { name: "description", content: "The terms and conditions that govern your use of Chero and any purchase made through the store." },
      { property: "og:title", content: "Terms & Conditions | Chero Store" },
      { property: "og:description", content: "The terms and conditions for shopping with Chero." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/terms" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Terms & Conditions | Chero Store" },
      { name: "twitter:description", content: "The terms and conditions for shopping with Chero." },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { dir } = useI18n();
  const updated = "July 23, 2026";
  return (
    <div dir={dir} className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">Legal</p>
        <h1 className="mt-2 font-heading text-5xl tracking-wide md:text-6xl">Terms &amp; Conditions</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: {updated}</p>

        <div className="prose prose-neutral mt-10 max-w-none space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="font-heading text-2xl">1. About Chero</h2>
            <p>
              Chero (&ldquo;Chero,&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) is a small studio based
              in Sohag, Egypt that designs, hand-finishes, and delivers premium sneakers. By accessing our website,
              creating an account, or placing an order, you agree to these Terms &amp; Conditions.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">2. Eligibility</h2>
            <p>
              You must be at least 18 years old, or have the consent of a parent or legal guardian, to place an order
              with Chero. By placing an order you confirm that the information you provide is accurate and complete.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">3. Products &amp; pricing</h2>
            <p>
              All prices are shown in Egyptian Pounds (EGP) and include applicable taxes unless stated otherwise. We
              reserve the right to correct pricing errors, adjust prices, and update product descriptions or images at
              any time. Colors and finishes may vary slightly from what appears on your screen.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">4. Orders &amp; payment</h2>
            <p>
              Orders are currently fulfilled inside Sohag with Cash on Delivery (COD). Placing an order is an offer to
              buy, which we accept when we confirm the order. We may refuse or cancel any order at our discretion, for
              example if stock is unavailable or the delivery address falls outside our service area.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">5. Delivery</h2>
            <p>
              Our team delivers orders across Sohag directly to the address you provide. Delivery windows are
              estimates and may be affected by weather, traffic, or courier availability. Please inspect your package
              before paying the courier.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">6. Returns &amp; exchanges</h2>
            <p>
              Unworn items in their original condition and packaging may be returned or exchanged within 14 days of
              delivery. Items that show signs of wear, damage, or missing packaging are not eligible for return.
              Refunds are issued through the original payment method or as store credit.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">7. Accounts</h2>
            <p>
              You are responsible for keeping your Chero account credentials secure. Notify us immediately if you
              suspect unauthorized access. We may suspend accounts that violate these Terms or engage in fraudulent
              activity.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">8. Intellectual property</h2>
            <p>
              All content on this website — including the Chero name, logo, product designs, photography, and copy —
              belongs to Chero and its licensors. You may not copy, redistribute, or use it for commercial purposes
              without our written consent.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">9. Acceptable use</h2>
            <p>
              You agree not to misuse the website, attempt to gain unauthorized access, submit false information,
              scrape our catalogue at scale, or interfere with other customers' shopping experience.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">10. Limitation of liability</h2>
            <p>
              To the fullest extent permitted by law, Chero is not liable for indirect, incidental, or consequential
              losses arising from your use of the website or products purchased from it. Our total liability for any
              claim is limited to the amount you paid for the item that gave rise to the claim.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">11. Changes to these Terms</h2>
            <p>
              We may update these Terms &amp; Conditions from time to time. Updates take effect when posted on this
              page. Continued use of the website after changes are posted means you accept the updated Terms.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">12. Governing law</h2>
            <p>
              These Terms are governed by the laws of the Arab Republic of Egypt. Any dispute will be handled by the
              competent courts of Sohag.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">13. Contact</h2>
            <p>
              Questions about these Terms? Email us at{" "}
              <a className="text-accent underline" href="mailto:chero.admin@gmail.com">chero.admin@gmail.com</a>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}