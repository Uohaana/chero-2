import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Chero Store" },
      { name: "description", content: "How Chero collects, uses, and protects the personal information of its customers." },
      { property: "og:title", content: "Privacy Policy | Chero Store" },
      { property: "og:description", content: "How Chero handles your personal information." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/privacy" },
      { property: "og:site_name", content: "Chero Store" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Privacy Policy | Chero Store" },
      { name: "twitter:description", content: "How Chero handles your personal information." },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { dir } = useI18n();
  const updated = "July 23, 2026";
  return (
    <div dir={dir} className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">Legal</p>
        <h1 className="mt-2 font-heading text-5xl tracking-wide md:text-6xl">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: {updated}</p>

        <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
          This page is maintained by Chero to explain what information we collect, how we use it, and the choices you
          have. It is not a certification and does not constitute legal advice.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="font-heading text-2xl">1. Who we are</h2>
            <p>
              Chero is a footwear studio based in Sohag, Egypt. We are the controller of the personal information
              collected through this website. You can reach us at{" "}
              <a className="text-accent underline" href="mailto:chero.admin@gmail.com">chero.admin@gmail.com</a>.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">2. Information we collect</h2>
            <ul className="ml-5 list-disc space-y-1">
              <li>Account details: name, email address, phone number, and password (stored hashed).</li>
              <li>Order details: shipping address, order items, order status, and delivery notes.</li>
              <li>Payment context: Chero orders are Cash on Delivery — we do not store card or bank details.</li>
              <li>Support messages you send to us, and reviews you submit.</li>
              <li>Basic analytics: pages visited, product views, and add-to-cart events.</li>
              <li>Device data: browser, IP address, and general location, collected by our hosting provider.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-2xl">3. How we use it</h2>
            <ul className="ml-5 list-disc space-y-1">
              <li>To create your account and fulfil orders.</li>
              <li>To arrange delivery in Sohag and communicate about your order.</li>
              <li>To offer customer support and process returns or exchanges.</li>
              <li>To improve the store, our products, and the shopping experience.</li>
              <li>To detect fraud and protect the security of the site.</li>
              <li>To send transactional emails and, only if you opt in, occasional updates.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-2xl">4. Legal basis</h2>
            <p>
              We process your data to perform our contract with you (fulfilling orders and running your account), to
              comply with legal obligations, based on your consent (for optional marketing), and to protect our
              legitimate interests in operating and improving the store.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">5. Sharing</h2>
            <p>
              We do not sell your personal information. We share it only with the service providers we need to run
              Chero — for example our hosting and database provider, authentication provider, and delivery team — and
              only for the purposes described above. When required by law, we may disclose information to public
              authorities.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">6. Cookies</h2>
            <p>
              We use a small number of cookies and similar technologies to keep you signed in, remember your language
              preference, store your cart, and collect anonymous usage analytics. You can clear or block cookies in
              your browser, but some features of the site may stop working.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">7. Data retention</h2>
            <p>
              We keep account and order information for as long as your account is active and for a reasonable period
              afterwards to satisfy tax, accounting, and legal requirements. Support messages and analytics events
              are kept only as long as they are useful for those purposes.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">8. Security</h2>
            <p>
              Access to customer data is limited to Chero staff who need it to serve you. Passwords are stored using
              industry-standard hashing, and connections to the site are encrypted in transit. No online service can
              guarantee absolute security, so please use a strong, unique password.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">9. Your rights</h2>
            <p>
              You can request access to your personal data, correct it, delete it, or ask us to stop using it for
              marketing. To exercise any of these rights, email us at{" "}
              <a className="text-accent underline" href="mailto:chero.admin@gmail.com">chero.admin@gmail.com</a>{" "}
              from the address on your account.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">10. Children</h2>
            <p>
              Chero is not directed at children under 13. We do not knowingly collect personal information from them.
              If you believe a child has provided us with personal information, please contact us so we can remove it.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">11. Changes</h2>
            <p>
              We may update this Privacy Policy from time to time. The &ldquo;Last updated&rdquo; date at the top of
              this page always reflects the current version.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl">12. Contact</h2>
            <p>
              Privacy questions can be sent to{" "}
              <a className="text-accent underline" href="mailto:chero.admin@gmail.com">chero.admin@gmail.com</a>.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}