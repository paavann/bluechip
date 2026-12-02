import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@bluechip/supabase";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () => ({ meta: [{ title: "Sign in — Bluechip CareerOS™" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back, operator.");
    navigate({ to: (redirect as any) ?? "/" });
  };

  return (
    <AuthShell title="Re-enter the operating system" subtitle="Pick up your trajectory where you left off.">
      <form onSubmit={onSubmit} className="space-y-3">
        <Field label="Email" type="email" value={email} onChange={setEmail} required />
        <Field label="Password" type="password" value={password} onChange={setPassword} required />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-brand font-bold text-sm hover:opacity-90 transition-opacity"
        >
          {loading ? "Authenticating…" : "Sign in"}
        </button>
      </form>
      <p className="text-xs text-muted-foreground text-center mt-6">
        New operator?{" "}
        <Link to="/signup" className="text-electric font-semibold">Create account</Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex relative overflow-hidden border-r border-border bg-navy-soft/40">
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-electric/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 size-96 rounded-full bg-purple/20 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-gradient-brand grid place-items-center font-display font-black text-sm">C</div>
            <div className="font-display font-extrabold tracking-tight">Bluechip CareerOS<span className="text-gold">™</span></div>
          </Link>
          <div className="space-y-6">
            <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-electric">Operator Access</div>
            <h2 className="font-display font-black text-5xl leading-tight tracking-tight">
              Become <span className="text-gradient-brand">impossible to ignore.</span>
            </h2>
            <p className="text-muted-foreground max-w-md">
              The AI-powered transformation OS used by top 4% career operators. Authority. Reach. Revenue. Compounded daily.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
            <Stat n="12k+" l="Operators" />
            <Stat n="93%" l="Land top role" />
            <Stat n="+38%" l="Avg comp lift" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-electric mb-3">// Authentication</div>
          <h1 className="font-display font-extrabold text-3xl tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground mt-2 mb-8">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function Stat({ n, l }: { n: string; l: string }) {
  return (
    <div>
      <div className="text-foreground font-display font-bold text-lg">{n}</div>
      <div>{l}</div>
    </div>
  );
}

export function Field({
  label, type = "text", value, onChange, required,
}: { label: string; type?: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <label className="block">
      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</span>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full px-4 py-3 rounded-xl bg-card border border-border focus:border-electric focus:ring-1 focus:ring-electric outline-none text-sm font-medium transition-colors"
      />
    </label>
  );
}
