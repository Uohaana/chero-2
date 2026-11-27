import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";
import { buildLinkHeader, getAgentMarkdown, prefersMarkdown } from "./lib/agent-markdown";

// Agent-facing HTTP affordances: RFC 8288 Link discovery headers plus
// "Markdown for Agents" content negotiation (Accept: text/markdown).
const agentMiddleware = createMiddleware({ type: "request" }).server(async ({ request, next }) => {
  const url = new URL(request.url);
  const link = buildLinkHeader(url.origin);

  if (request.method === "GET" && prefersMarkdown(request.headers.get("accept"))) {
    const markdown = getAgentMarkdown(url.pathname);
    if (markdown) {
      return new Response(markdown, {
        headers: {
          "content-type": "text/markdown; charset=utf-8",
          link,
          vary: "Accept",
          "cache-control": "public, max-age=3600",
        },
      });
    }
  }

  const result = await next();
  const response = result.response;
  if (response && !response.headers.has("link")) {
    response.headers.set("link", link);
    const vary = response.headers.get("vary");
    response.headers.set("vary", vary ? `${vary}, Accept` : "Accept");
  }
  return result;
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [agentMiddleware, errorMiddleware],
}));
