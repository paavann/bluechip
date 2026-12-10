import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { registrationSchema } from "./registration-schema";

type Registration = z.infer<typeof registrationSchema>;

const PAGE_SIZE = 50;

export const listRegistrations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ search: z.string().max(100).default(""), page: z.number().int().min(1).max(10000).default(1) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) return { allowed: false as const, rows: [], total: 0, pageSize: PAGE_SIZE };

    let query = supabase
      .from("masterclass_registrations")
      .select("id, created_at, name, email, phone, current_level, experience, compensation, motivation, timeline, session_at, attribution", { count: "exact" })
      .order("created_at", { ascending: false })
      .range((data.page - 1) * PAGE_SIZE, data.page * PAGE_SIZE - 1);

    const term = data.search.replace(/[%,()*\\]/g, " ").trim();
    if (term) query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);

    const { data: rows, count, error } = await query;
    if (error) throw new Error("Could not load submissions");
    return { allowed: true as const, rows: rows ?? [], total: count ?? 0, pageSize: PAGE_SIZE };
  });

// Re-delivers every saved registration to Zaptick. Contact upserts make this
// idempotent, so re-sending already-delivered leads creates no duplicates.
export const resendZaptickLeads = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) return { allowed: false as const, sent: 0, failed: 0, total: 0 };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendZaptickContact } = await import("./zaptick.server");

    let sent = 0, failed = 0, total = 0;
    const batch = 500;
    for (let from = 0; ; from += batch) {
      const { data: rows, error } = await supabaseAdmin
        .from("masterclass_registrations")
        .select("name, email, phone, current_level, experience, compensation, motivation, timeline, session_at, attribution")
        .order("created_at", { ascending: true })
        .range(from, from + batch - 1);
      if (error) throw new Error("Could not load submissions");
      if (!rows?.length) break;
      total += rows.length;
      // Small batches: too many parallel requests make Zaptick time out.
      for (let i = 0; i < rows.length; i += 5) {
        const results = await Promise.all(rows.slice(i, i + 5).map(r => {
          const registration = {
            name: r.name, email: r.email, phone: r.phone,
            currentLevel: r.current_level, experience: r.experience, compensation: r.compensation,
            motivation: r.motivation, timeline: r.timeline,
            submissionId: crypto.randomUUID(), website: "",
            attribution: (r.attribution ?? {}) as Record<string, string>,
          } as Registration;
          return sendZaptickContact(registration, r.session_at);
        }));
        for (const result of results) {
          if (result.ok) sent += 1; else failed += 1;
        }
      }
      if (rows.length < batch) break;
    }
    return { allowed: true as const, sent, failed, total };
  });
