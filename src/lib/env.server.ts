/**
 * Runtime-agnostic env reader for server code.
 *
 * Different hosts populate different names/sources:
 *  - Lovable / Cloudflare workerd: process.env.SUPABASE_* (injected at request time)
 *  - Vercel serverless: process.env.SUPABASE_* or VITE_SUPABASE_* (dashboard)
 *  - Any host: import.meta.env.VITE_* values inlined at build time
 *
 * Reading all of them means a missing name on one platform can't break checkout.
 */
function fromProcess(name: string): string | undefined {
  try {
    const v = typeof process !== "undefined" ? process.env?.[name] : undefined;
    return v && v.length > 0 ? v : undefined;
  } catch {
    return undefined;
  }
}

function fromImportMeta(name: string): string | undefined {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const v = env?.[name];
    return v && v.length > 0 ? v : undefined;
  } catch {
    return undefined;
  }
}

/** Returns the first non-empty value across process.env and import.meta.env for all given names. */
export function readEnv(...names: string[]): string | undefined {
  for (const name of names) {
    const v = fromProcess(name) ?? fromImportMeta(name);
    if (v) return v;
  }
  return undefined;
}

export function requireEnv(names: string[], hint: string): string {
  const v = readEnv(...names);
  if (!v) {
    throw new Error(
      `Missing environment variable. Set one of: ${names.join(", ")}. ${hint}`,
    );
  }
  return v;
}

export const supabaseUrl = () =>
  requireEnv(
    ["SUPABASE_URL", "VITE_SUPABASE_URL"],
    "On Vercel, add it in Project Settings > Environment Variables.",
  );

export const supabasePublishableKey = () =>
  requireEnv(
    [
      "SUPABASE_PUBLISHABLE_KEY",
      "VITE_SUPABASE_PUBLISHABLE_KEY",
      "SUPABASE_ANON_KEY",
      "VITE_SUPABASE_ANON_KEY",
    ],
    "On Vercel, add it in Project Settings > Environment Variables.",
  );
