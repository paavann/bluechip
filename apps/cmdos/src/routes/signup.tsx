import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@bluechip/supabase";
import { toast } from "sonner";
import { AuthShell, Field } from "./login";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create operator account — Bluechip CareerOS™" }] }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    if (!data.session) {
      setPendingEmail(email);
      toast.success("Confirmation link sent. Verify your email to continue.");
      return;
    }
    toast.success("Operator account created. Boot sequence engaged.");
    navigate({ to: "/" });
  };

  const onResend = async () => {
    if (!pendingEmail) return;
    setLoading(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: pendingEmail,
      options: { emailRedirectTo: window.location.origin },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Confirmation link re-sent.");
  };

  if (pendingEmail) {
    return (
      <AuthShell
        title="Verify your operator email"
        subtitle="One quick confirmation before your command center unlocks."
      >
        <div className="space-y-4 rounded-xl border border-border bg-card p-5 text-sm">
          <p className="text-muted-foreground leading-relaxed">
            We sent a confirmation link to{" "}
            <span className="font-semibold text-foreground">{pendingEmail}</span>. Click it to
            activate your account, then return here to sign in.
          </p>
          <button
            type="button"
            onClick={onResend}
            disabled={loading}
            className="w-full py-2.5 rounded-xl border border-border hover:bg-accent/60 transition-colors font-semibold text-xs"
          >
            {loading ? "Sending…" : "Resend confirmation email"}
          </button>
          <Link
            to="/login"
            className="block w-full py-3 rounded-xl bg-gradient-brand font-bold text-sm text-center hover:opacity-90 transition-opacity"
          >
            Go to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Enter the transformation OS" subtitle="Spin up your operator profile in 30 seconds.">
      <form onSubmit={onSubmit} className="space-y-3">
        <Field label="Operator name" value={displayName} onChange={setDisplayName} required />
        <Field label="Email" type="email" value={email} onChange={setEmail} required />
        <Field label="Password" type="password" value={password} onChange={setPassword} required />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-brand font-bold text-sm hover:opacity-90 transition-opacity"
        >
          {loading ? "Provisioning…" : "Create account"}
        </button>
      </form>
      <p className="text-xs text-muted-foreground text-center mt-6">
        Already an operator?{" "}
        <Link to="/login" className="text-electric font-semibold">Sign in</Link>
      </p>
    </AuthShell>
  );
}
