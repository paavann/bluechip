// Server-side Supabase clients.
// SECURITY: Only import @bluechip/supabase/server in server-only modules or dynamic imports inside server handlers.
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClientConfig } from "./client";
import { createSupabaseFetch, requireSupabaseEnv } from "./fetch";
import type { Database } from "./types";

export interface SupabaseAdminClientConfig {
  url?: string;
  serviceRoleKey?: string;
}

/** Creates a server-side Supabase admin client using the service role key (bypasses RLS). */
export function createSupabaseAdminClient(config?: SupabaseAdminClientConfig) {
  const SUPABASE_URL =
    config?.url ?? (typeof process !== "undefined" ? process.env["SUPABASE_URL"] : undefined);
  const SUPABASE_SERVICE_ROLE_KEY =
    config?.serviceRoleKey ??
    (typeof process !== "undefined" ? process.env["SUPABASE_SERVICE_ROLE_KEY"] : undefined);

  requireSupabaseEnv([
    ["SUPABASE_URL", SUPABASE_URL],
    ["SUPABASE_SERVICE_ROLE_KEY", SUPABASE_SERVICE_ROLE_KEY],
  ]);

  return createClient<Database>(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!, {
    global: {
      fetch: createSupabaseFetch(SUPABASE_SERVICE_ROLE_KEY!),
    },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/** Creates a stateless, user-authenticated server Supabase client with RLS enforced via Bearer token. */
export function createSupabaseUserClient(token: string, config?: SupabaseClientConfig) {
  const SUPABASE_URL =
    config?.url ?? (typeof process !== "undefined" ? process.env["SUPABASE_URL"] : undefined);
  const SUPABASE_PUBLISHABLE_KEY =
    config?.publishableKey ??
    (typeof process !== "undefined" ? process.env["SUPABASE_PUBLISHABLE_KEY"] : undefined);

  requireSupabaseEnv([
    ["SUPABASE_URL", SUPABASE_URL],
    ["SUPABASE_PUBLISHABLE_KEY", SUPABASE_PUBLISHABLE_KEY],
  ]);

  return createClient<Database>(SUPABASE_URL!, SUPABASE_PUBLISHABLE_KEY!, {
    global: {
      fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY!),
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

let _supabaseAdmin: ReturnType<typeof createSupabaseAdminClient> | undefined;

export const supabaseAdmin = new Proxy({} as ReturnType<typeof createSupabaseAdminClient>, {
  get(_, prop, receiver) {
    if (!_supabaseAdmin) _supabaseAdmin = createSupabaseAdminClient();
    return Reflect.get(_supabaseAdmin, prop, receiver);
  },
});
