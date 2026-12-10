import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { listRegistrations, resendZaptickLeads } from "@/lib/admin.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Search = { search: string; page: number };

export const Route = createFileRoute("/admin")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): Search => ({
    search: typeof s.search === "string" ? s.search : "",
    page: Math.max(1, Number(s.page) || 1),
  }),
  head: () => ({
    meta: [
      { title: "Lead Submissions Admin · BlueChip" },
      { name: "description", content: "Private admin view of masterclass registration submissions." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Lead Submissions Admin · BlueChip" },
      { property: "og:description", content: "Private admin view of masterclass registration submissions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

const ist = (v: string) =>
  new Date(v).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

function AdminPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (user === undefined) return <Shell><p className="text-muted-foreground">Loading…</p></Shell>;
  if (!user) return <SignIn />;
  return <Submissions user={user} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-background px-4 py-10 text-foreground">{children}</main>;
}

function SignIn() {
  const [error, setError] = useState("");
  return (
    <Shell>
      <div className="mx-auto max-w-sm rounded-xl border border-border bg-card p-8 text-center">
        <h1 className="font-display text-2xl font-bold">Lead Submissions</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in with Google to view registrations. No password needed.</p>
        <Button
          className="mt-6 w-full"
          onClick={async () => {
            setError("");
            const result = await supabase.auth.signInWithOAuth({
              provider: "google",
              options: { redirectTo: `${window.location.origin}/admin` },
            });
            if (result.error) setError("Sign-in failed. Please try again.");
          }}
        >
          Continue with Google
        </Button>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      </div>
    </Shell>
  );
}

function Submissions({ user }: { user: User }) {
  const { search, page } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [draft, setDraft] = useState(search);
  const [resend, setResend] = useState<{ busy: boolean; message: string }>({ busy: false, message: "" });
  const fetchRows = useServerFn(listRegistrations);
  const resendLeads = useServerFn(resendZaptickLeads);
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-registrations", user.id, search, page],
    queryFn: () => fetchRows({ data: { search, page } }),
  });

  const signOut = (
    <Button variant="outline" size="sm" onClick={() => supabase.auth.signOut()}>Sign out</Button>
  );

  if (data && !data.allowed) {
    return (
      <Shell>
        <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <h1 className="font-display text-xl font-bold">Access not granted yet</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You're signed in as <span className="text-foreground">{user.email}</span>. Ask the site owner to give this account admin access, then refresh.
          </p>
          <div className="mt-6">{signOut}</div>
        </div>
      </Shell>
    );
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Shell>
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">Lead Submissions</h1>
            <p className="text-sm text-muted-foreground">{data ? `${data.total} total` : "Loading…"} · signed in as {user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={resend.busy}
              onClick={async () => {
                setResend({ busy: true, message: "" });
                try {
                  const result = await resendLeads();
                  setResend(result.allowed
                    ? { busy: false, message: `Re-sent ${result.sent} of ${result.total} leads to Zaptick${result.failed ? ` (${result.failed} failed)` : ""}.` }
                    : { busy: false, message: "Access not granted." });
                } catch {
                  setResend({ busy: false, message: "Re-send failed. Please try again." });
                }
              }}
            >
              {resend.busy ? "Re-sending…" : "Re-send all to Zaptick"}
            </Button>
            {signOut}
          </div>
        </div>

        {resend.message && <p className="mt-3 text-sm text-muted-foreground">{resend.message}</p>}

        <form
          className="mt-6 flex gap-2"
          onSubmit={e => { e.preventDefault(); navigate({ search: { search: draft, page: 1 } }); }}
        >
          <Input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Search name, email or phone" className="max-w-sm" />
          <Button type="submit">Search</Button>
        </form>

        {error && <p className="mt-4 text-sm text-destructive">Couldn't load submissions. Please refresh.</p>}

        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Submitted (IST)</TableHead><TableHead>Name</TableHead><TableHead>Email</TableHead>
                <TableHead>Phone</TableHead><TableHead>Level</TableHead><TableHead>Experience</TableHead>
                <TableHead>Compensation</TableHead><TableHead>Motivation</TableHead><TableHead>Timeline</TableHead>
                <TableHead>Session</TableHead><TableHead>Source</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={11} className="text-muted-foreground">Loading…</TableCell></TableRow>}
              {data?.rows.length === 0 && <TableRow><TableCell colSpan={11} className="text-muted-foreground">No submissions found.</TableCell></TableRow>}
              {data?.rows.map(r => {
                const a = (r.attribution ?? {}) as Record<string, string>;
                return (
                  <TableRow key={r.id}>
                    <TableCell className="whitespace-nowrap">{ist(r.created_at)}</TableCell>
                    <TableCell className="whitespace-nowrap font-medium">{r.name}</TableCell>
                    <TableCell>{r.email}</TableCell>
                    <TableCell className="whitespace-nowrap">{r.phone}</TableCell>
                    <TableCell>{r.current_level}</TableCell>
                    <TableCell className="whitespace-nowrap">{r.experience}</TableCell>
                    <TableCell className="whitespace-nowrap">{r.compensation}</TableCell>
                    <TableCell className="min-w-[200px]">{r.motivation}</TableCell>
                    <TableCell>{r.timeline}</TableCell>
                    <TableCell className="whitespace-nowrap">{ist(r.session_at)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {[a.utm_source, a.utm_medium, a.utm_campaign].filter(Boolean).join(" / ") || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 flex items-center justify-end gap-3 text-sm">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => navigate({ search: { search, page: page - 1 } })}>Previous</Button>
          <span className="text-muted-foreground">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => navigate({ search: { search, page: page + 1 } })}>Next</Button>
        </div>
      </div>
    </Shell>
  );
}
