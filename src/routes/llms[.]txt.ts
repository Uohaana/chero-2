import { createFileRoute } from "@tanstack/react-router";

const BODY = `# Chero Store

Chero sells premium cinematic sneakers, hand-finished in Sohag, Egypt.

## Categories

- Running
- Lifestyle
- Basketball
- Limited

## Sizing

EU sizes 39–45 are available. Product pages show live variant availability and include a size guide.

## Payment

Cash on delivery only. Payment is collected in cash by the courier at delivery. No card or online payment is accepted.

## Delivery

Inside Sohag, cash-on-delivery delivery is free and takes 1–3 business days. Other governorates are served in 3–6 business days with a flat EGP 70 prepaid shipping fee.

## Returns and exchanges

Returns and exchanges are free within 14 days of delivery when the item is unworn and in its original packaging.

## Links

- [Shop](/shop)
- [FAQ](/faq)
- [Made By](/about)
`;

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => new Response(BODY, { headers: { "Content-Type": "text/plain; charset=utf-8" } }),
    },
  },
});
