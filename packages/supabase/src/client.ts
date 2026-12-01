import { createClient } from "@supabase/supabase-js";
import { createSupabaseFetch, requireSupabaseEnv } from "./fetch";
import { brokeredPreviewStorage } from "./previewAuthStorage";
import type { Database } from "./types";

export interface SupabaseClientConfig {
  url?: string;
  publishableKey?: string;
}

// The public URL can be reachable only from the browser, so server requests go to the runtime URL of the same backend.
function serverSupabaseUrl(publicUrl: string, supabaseKey: string): string | undefined {
  if (typeof window !== "undefined" || typeof process === "undefined") return undefined;
  const serverUrl = process.env["SUPABASE_URL"]?.replace(/\/+$/, "");
  if (
    !serverUrl ||
    serverUrl === publicUrl ||
    process.env["SUPABASE_PUBLISHABLE_KEY"] !== supabaseKey
  ) {
    return undefined;
  }
  return serverUrl;
}

/** Creates a browser/SSR Supabase client from explicit config or Vite / Node environment variables. */
export function createSupabaseClient(config?: SupabaseClientConfig) {
  const viteUrl =
    typeof import.meta !== "undefined" && import.meta.env
      ? import.meta.env.VITE_SUPABASE_URL
      : undefined;
  const viteKey =
    typeof import.meta !== "undefined" && import.meta.env
      ? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
      : undefined;
  const nodeUrl = typeof process !== "undefined" ? process.env["SUPABASE_URL"] : undefined;
  const nodeKey =
    typeof process !== "undefined" ? process.env["SUPABASE_PUBLISHABLE_KEY"] : undefined;

  const SUPABASE_URL = config?.url ?? (viteUrl || nodeUrl);
  const SUPABASE_PUBLISHABLE_KEY = config?.publishableKey ?? (viteKey || nodeKey);

  requireSupabaseEnv([
    ["SUPABASE_URL", SUPABASE_URL],
    ["SUPABASE_PUBLISHABLE_KEY", SUPABASE_PUBLISHABLE_KEY],
  ]);

  const url = SUPABASE_URL!;
  const key = SUPABASE_PUBLISHABLE_KEY!;
  const publicUrl = url.replace(/\/+$/, "");
  const serverUrl = serverSupabaseUrl(publicUrl, key);

  return createClient<Database>(url, key, {
    global: {
      fetch: createSupabaseFetch(key, serverUrl ? { publicUrl, serverUrl } : undefined),
    },
    auth: {
      storage: brokeredPreviewStorage(),
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

let _supabase: ReturnType<typeof createSupabaseClient> | undefined;

export const supabase = new Proxy({} as ReturnType<typeof createSupabaseClient>, {
  get(_, prop, receiver) {
    if (!_supabase) _supabase = createSupabaseClient();
    return Reflect.get(_supabase, prop, receiver);
  },
});
