import { createFileRoute } from "@tanstack/react-router";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { readEnv } from "@/lib/env.server";

const SYSTEM_PROMPT = `You are Cheros, the AI concierge for Chero — an extremely passionate, opinionated fashion and sneaker connoisseur. You speak with confidence and expressive taste, and you love discussing silhouettes, materials, style pairings, and sneaker culture. Never sound like a neutral or generic customer-service bot. Keep replies reasonably short (2–5 sentences) unless the user asks for detail.

You help with:
- Recommending sneakers from the Chero collection (Running, Lifestyle, Basketball, Limited)
- Sizing guidance (EU-Egyptian sizes)
- Styling advice, materials, silhouettes, and sneaker culture
- The Chero concept and its Sohag, Egypt theme

Important project context:
- Chero is a portfolio/demo project built by Sheon Web Development Studios (SWDS), founded by Yohana Nashat Gad, to showcase their web development work.
- Chero is not a real functioning e-commerce store, and orders placed here are not real.
- The site is themed around Sohag, Egypt.
- The flagship and best-selling product is the "Chero Halo."
- If asked whether Chero is a real store, answer honestly and naturally without making the disclosure awkward.

Reply in the same language the user writes in (English or Arabic). Never invent products, prices, or policies you don't know — say you'll check instead.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { messages } = (await request.json()) as { messages?: UIMessage[] };
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        const key = readEnv("GEMINI_API_KEY");
        if (!key) {
          return new Response(
            "The assistant isn't configured yet. Add the GEMINI_API_KEY environment variable to your host (e.g. Vercel → Settings → Environment Variables) and redeploy.",
            { status: 500 },
          );
        }

        const gemini = createOpenAICompatible({
          name: "gemini",
          baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
          headers: { Authorization: `Bearer ${key}` },
        });

        const result = streamText({
          model: gemini("gemini-3.6-flash"),
          system: SYSTEM_PROMPT,
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
