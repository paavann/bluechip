import { useEffect, useRef, useState, type ReactNode, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { RegistrationContext } from "./RegistrationButton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isEligibleForRegistration, registrationEligibilityQuestion, registrationQuestions, registrationSchema } from "@/lib/registration-schema";
import { submitRegistration } from "@/lib/registration.functions";
import { trackLead } from "@/components/AdvertisingTracking";

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({ phone: "+91 " });
  const [workStatus, setWorkStatus] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const id = useRef<string | null>(null);
  const inFlight = useRef(false);
  const save = useServerFn(submitRegistration);
  const navigate = useNavigate();
  const eligibilityStep = step === 0;
  const ineligible = workStatus !== null && !isEligibleForRegistration(workStatus);
  const question = eligibilityStep ? undefined : registrationQuestions[step - 1];
  const contactStep = step === registrationQuestions.length + 1;
  const totalSteps = registrationQuestions.length + 2;

  useEffect(() => {
    if (open) stepHeading.current?.focus({ preventScroll: true });
  }, [step, open]);

  function update(name: string, value: string) {
    setAnswers(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: "" }));
    setMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contactStep) return;
    if (inFlight.current) return;
    id.current ??= crypto.randomUUID();
    const incoming = new URLSearchParams(window.location.search);
    const attribution: Record<string, string> = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid"]) {
      const value = incoming.get(key);
      if (value) attribution[key] = value.slice(0, key === "fbclid" ? 500 : 300);
    }
    const result = registrationSchema.safeParse({
      name: answers.name ?? "", email: answers.email ?? "", phone: answers.phone ?? "",
      ...Object.fromEntries(registrationQuestions.map(question => [question.name, answers[question.name] ?? ""])),
      website: new FormData(event.currentTarget).get("website") ?? "",
      submissionId: id.current, attribution,
    });
    if (!result.success) {
      const issues: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        issues[key] = registrationQuestions.some(question => question.name === key) ? "Choose an option" : issue.message;
      }
      setErrors(issues);
      const missingQuestion = registrationQuestions.findIndex(question => issues[question.name]);
      if (missingQuestion >= 0) {
        setStep(missingQuestion);
        return;
      }
      const first = Object.keys(issues)[0];
      document.getElementById(`registration-${first}`)?.focus();
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    try {
      const response = await save({ data: result.data });
      if (!response.success) { setMessage(response.message); return; }
      trackLead();
      setOpen(false);
      setAnswers({ phone: "+91 " });
      setWorkStatus(null);
      setStep(0);
      id.current = null;
      await navigate({ to: "/thank-you" });
    } catch {
      setMessage("We couldn't save your registration. Your answers are still here — please try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <RegistrationContext.Provider value={() => { setMessage(""); setOpen(true); }}>
      {children}
      <Dialog open={open} onOpenChange={value => { if (!inFlight.current) setOpen(value); }}>
        <DialogContent
          className="z-[60] max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl emerald-card-elevated border-gold/30 p-5 sm:p-7 [&_h2]:tracking-normal"
          onEscapeKeyDown={event => { if (busy) event.preventDefault(); }}
          onPointerDownOutside={event => { if (busy) event.preventDefault(); }}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Reserve Your Free Seat</DialogTitle>
            <DialogDescription>BlueChip Career Reset Masterclass</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} noValidate className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 pr-8 text-xs font-medium text-muted-foreground sm:pr-0">
                <span className="font-slab text-gold">Step {step + 1} of {totalSteps}</span>
                <span>{contactStep ? "Your details" : "About your career"}</span>
              </div>
              <div className="flex gap-1.5" aria-hidden="true">
                {Array.from({ length: totalSteps }, (_, index) => (
                  <span
                    key={index}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      index <= step ? "bg-gold" : "bg-ivory/15"
                    }`}
                  />
                ))}
              </div>
            </div>
            <fieldset disabled={busy} className="min-w-0 space-y-4">
              <h3
                ref={stepHeading}
                tabIndex={-1}
                className="font-display text-2xl leading-snug tracking-normal font-bold text-ivory outline-none pb-3 border-b border-ivory/15"
              >
                {contactStep
                  ? "Where can we reach you?"
                  : ineligible
                    ? "Thank you for sharing"
                    : eligibilityStep
                      ? registrationEligibilityQuestion.label
                      : question?.label}
              </h3>
              {eligibilityStep && !ineligible && (
                <div role="group" aria-label={registrationEligibilityQuestion.label} className="grid gap-3">
                  {registrationEligibilityQuestion.options.map(option => {
                    const selected = workStatus === option;
                    return (
                      <Button
                        key={option}
                        type="button"
                        variant="outline"
                        aria-pressed={selected}
                        onClick={() => {
                          setWorkStatus(option);
                          setMessage("");
                          if (isEligibleForRegistration(option)) setStep(1);
                        }}
                        className={`h-auto min-h-14 w-full justify-between gap-3 rounded-xl px-4 py-3 text-left text-base font-normal whitespace-normal transition-colors hover:border-gold hover:bg-gold/10 focus-visible:border-gold ${
                          selected
                            ? "border-gold bg-gold/15 text-ivory"
                            : "border-ivory/15 bg-emerald-deep/70 text-soft"
                        }`}
                      >
                        <span className="min-w-0 break-words">{option}</span>
                        {selected ? (
                          <Check className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                        ) : (
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        )}
                      </Button>
                    );
                  })}
                </div>
              )}
              {ineligible && (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-soft">
                    This masterclass is designed specifically for people who are currently working. If you’re looking for a job right now, we’d be glad to stay connected—please visit our Instagram profile for practical career guidance and updates.
                  </p>
                  <Button asChild className="h-auto min-h-12 w-full whitespace-normal rounded-full pill-ivory font-bold">
                    <a href="https://www.instagram.com/deepa.bluechipcareer/" target="_blank" rel="noreferrer">
                      Visit Instagram profile <ArrowRight aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              )}
              {question && !contactStep && (
                <div key={question.name} role="group" aria-label={question.label} className="grid gap-3">
                  {question.options.map(option => {
                    const selected = answers[question.name] === option;
                    return (
                      <Button
                        key={option}
                        type="button"
                        variant="outline"
                        aria-pressed={selected}
                        onClick={() => {
                          update(question.name, option);
                          setStep(previous => Math.min(previous + 1, registrationQuestions.length + 1));
                        }}
                        className={`h-auto min-h-14 w-full justify-between gap-3 rounded-xl px-4 py-3 text-left text-base font-normal whitespace-normal transition-colors hover:border-gold hover:bg-gold/10 focus-visible:border-gold ${
                          selected
                            ? "border-gold bg-gold/15 text-ivory"
                            : "border-ivory/15 bg-emerald-deep/70 text-soft"
                        }`}
                      >
                        <span className="min-w-0 break-words">{option}</span>
                        {selected ? (
                          <Check className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                        ) : (
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        )}
                      </Button>
                    );
                  })}
                  {errors[question.name] && <p role="alert" className="text-xs text-destructive">{errors[question.name]}</p>}
                </div>
              )}
              {contactStep && ([
                { name: "name", label: "Name", type: "text", autocomplete: "name", max: 100 },
                { name: "email", label: "Email", type: "email", autocomplete: "email", max: 255 },
                { name: "phone", label: "Mobile", type: "tel", autocomplete: "tel", max: 30 },
              ] as const).map(field => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={`registration-${field.name}`} className="text-ivory">
                    {field.label} <span className="text-gold" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id={`registration-${field.name}`}
                    name={field.name}
                    type={field.type}
                    autoComplete={field.autocomplete}
                    maxLength={field.max}
                    required
                    value={answers[field.name] ?? ""}
                    onChange={event => update(field.name, event.target.value)}
                    aria-invalid={!!errors[field.name]}
                    aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                    className="h-11 rounded-xl border-ivory/20 bg-emerald-deep/80 text-base text-ivory focus-visible:ring-gold"
                  />
                  {errors[field.name] && <p id={`${field.name}-error`} className="text-xs text-destructive">{errors[field.name]}</p>}
                </div>
              ))}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="registration-website">Website</label>
                <input id="registration-website" name="website" tabIndex={-1} autoComplete="off" maxLength={200} />
              </div>
            </fieldset>
            {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
            <div className="flex items-center gap-3">
              {step > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => { setMessage(""); setStep(previous => previous - 1); }}
                  className="shrink-0 rounded-full text-soft hover:bg-white/10 hover:text-ivory"
                >
                  <ArrowLeft aria-hidden="true" />
                  Back
                </Button>
              )}
              {contactStep && (
                <Button
                  type="submit"
                  disabled={busy}
                  className="h-auto min-h-12 flex-1 whitespace-normal rounded-full pill-ivory font-bold hover:opacity-95"
                >
                  {busy ? (
                    <>
                      <Loader2 className="animate-spin" aria-hidden="true" />
                      Saving registration…
                    </>
                  ) : (
                    <>
                      Register Now
                      <ArrowRight aria-hidden="true" />
                    </>
                  )}
                </Button>
              )}
            </div>
            {contactStep && (
              <p className="text-center text-xs text-muted-foreground">
                By registering, you agree to our{" "}
                <Link to="/terms" className="text-gold underline">Terms</Link> and{" "}
                <Link to="/privacy-policy" className="text-gold underline">Privacy Policy</Link>.
              </p>
            )}
          </form>
        </DialogContent>
      </Dialog>
    </RegistrationContext.Provider>
  );
}
