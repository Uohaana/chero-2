/**
 * Markdown for Agents.
 *
 * Agents that send `Accept: text/markdown` get a plain-text/markdown rendition
 * of the page instead of the full HTML app shell. Content is authored here so it
 * stays honest about what Chero is: a portfolio/demo storefront, not a real shop.
 */

const DISCLOSURE =
  "> Chero is a portfolio/demo project by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad. It is not a real store — orders, payments and shipping are not real.";

const PAGES: Record<string, string> = {
  "/": `# Chero — Walk Above the Clouds

${DISCLOSURE}

Cinematic sneakers, hand-finished in Sohag, Egypt. Free cash-on-delivery inside the city (in the demo narrative).

## Sections
- [Shop](/shop) — the full catalogue, filterable by category (Running, Lifestyle, Basketball, Limited)
- [Made by / About](/about) — who built this site and why
- [FAQ](/faq) — sizing, delivery and returns as described in the demo
- [Sign in](/auth) — email + password accounts

## Notes for agents
- Sizing is EU only. US and UK conversions are not published.
- Flagship product: the **Chero Halo**.
- Cheros, the on-site AI concierge, is described at [/.well-known/agent-skills/index.json](/.well-known/agent-skills/index.json).
`,
  "/shop": `# Shop — Chero

${DISCLOSURE}

The catalogue holds 40 demo sneakers across four categories: Running, Lifestyle, Basketball and Limited. Each product page lists EU sizes with live stock, so only in-stock sizes are selectable.

Product URLs follow \`/product/{id}\`; every product is listed in [/sitemap.xml](/sitemap.xml).
`,
  "/about": `# Made by — Sheon Web Development Studios

${DISCLOSURE}

Chero was designed and built by **Sheon Web Development Studios (SWDS)**, founded by **Yohana Nashat Gad**, as a showcase of web development work: a cinematic storefront with a real database, authentication, stock-aware sizing, staff order dashboards and an AI concierge.

Portfolio: https://uu-portfolio.vercel.app
`,
  "/faq": `# FAQ — Chero

${DISCLOSURE}

- **Sizing**: EU sizes only. Out-of-stock sizes are disabled at checkout.
- **Delivery**: the demo narrative describes cash on delivery across Sohag, Egypt.
- **Orders**: placed orders are demo records; nothing ships and nothing is charged.
- **Support**: the Cheros concierge widget answers product, sizing and styling questions.
`,
  "/privacy": `# Privacy — Chero

${DISCLOSURE}

This demo stores account emails, demo order details and optional location data in its backend so the staff dashboards can be demonstrated. See the HTML page at /privacy for the full text.
`,
  "/terms": `# Terms — Chero

${DISCLOSURE}

Because Chero is a demonstration, no sale, contract or payment is formed by using it. See the HTML page at /terms for the full text.
`,
  "/auth": `# Sign in — Chero

${DISCLOSURE}

Email and password sign in, sign up, and password reset. There is no social sign-in and no public authentication API.
`,
};

export function getAgentMarkdown(pathname: string): string | undefined {
  const key = pathname !== "/" && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return PAGES[key];
}

export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  // Only honour an explicit markdown preference; browsers send text/html first.
  return /text\/markdown/i.test(accept) && !/text\/html/i.test(accept);
}

/** RFC 8288 Link header value advertising agent-facing resources. */
export function buildLinkHeader(origin: string): string {
  return [
    `<${origin}/about>; rel="service-doc"; type="text/html"; title="About Chero"`,
    `<${origin}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
    `<${origin}/robots.txt>; rel="author"; type="text/plain"`,
    `<${origin}/.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"; title="Cheros agent skills"`,
  ].join(", ");
}
