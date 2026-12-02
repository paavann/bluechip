export function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}

export interface SupabaseFetchRewrite {
  publicUrl: string;
  serverUrl: string;
}

/** Validates required Supabase env vars and throws a clear diagnostic message if any are missing. */
export function requireSupabaseEnv(
  entries: ReadonlyArray<readonly [string, string | undefined]>,
): void {
  const missing = entries.filter(([, value]) => !value).map(([name]) => name);
  if (missing.length > 0) {
    const message = `Missing Supabase environment variable(s): ${missing.join(", ")}. Check your root .env configuration.`;
    console.error(`[Supabase] ${message}`);
    throw new Error(message);
  }
}

/**
 * Normalizes Supabase `apikey` / `Authorization` headers for opaque publishable/secret keys
 * and optionally rewrites browser public URLs to the SSR runtime URL.
 */
export function createSupabaseFetch(
  supabaseKey: string,
  rewrite?: SupabaseFetchRewrite,
): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    // New Supabase API keys are opaque strings, not bearer JWTs.
    if (
      isNewSupabaseApiKey(supabaseKey) &&
      headers.get("Authorization") === `Bearer ${supabaseKey}`
    ) {
      headers.delete("Authorization");
    }

    headers.set("apikey", supabaseKey);
    if (rewrite) {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.startsWith(`${rewrite.publicUrl}/`)) {
        const target = rewrite.serverUrl + url.slice(rewrite.publicUrl.length);
        const request =
          typeof input === "string" || input instanceof URL ? target : new Request(target, input);
        return fetch(request, { ...init, headers });
      }
    }
    return fetch(input, { ...init, headers });
  };
}
