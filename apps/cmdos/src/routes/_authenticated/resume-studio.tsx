import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { createClientOnlyFn } from "@tanstack/react-start";
import { useEffect, useId, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { z } from "zod";
import {
  Warning as AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckFat as Check,
  CheckCircle as CheckCircle2,
  Clock,
  Coins,
  Copy,
  SealCheck as FileCheck2,
  FileArrowUp as FileUp,
  CircleNotch as Loader2,
  ShieldCheck,
  Sparkle as Sparkles,
  Trash as Trash2,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  PRIVACY_GUARANTEE_TEXT,
  type ResumeAnalysisResult,
  type ResumeLayoutMeta,
  type ResumeQuotaStatus,
} from "@bluechip/shared/resume-studio";
import type { ProfileResumeMeta } from "@bluechip/shared/profile-resume";
import { useMe } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { listJobs, type Job } from "@/lib/jobs.functions";
import { getProfileResume, saveProfileResume } from "@/lib/profile-resume.functions";
import { analyzeResumeCheck, getResumeQuotaStatus } from "@/lib/resume-studio.functions";
import { PageHeader } from "./tools/index";

const extractPdfInBrowser = createClientOnlyFn(async (file: File) => {
  const { extractResumeFromPdfFile } = await import("@/lib/resume-pdf.client");
  return extractResumeFromPdfFile(file);
});

const uploadPdfToProfileStorage = createClientOnlyFn(async (file: File, userId: string) => {
  const { uploadProfileResumePdf } = await import("@/lib/profile-resume.client");
  return uploadProfileResumePdf(file, userId);
});

const cleanupFailedProfileUpload = createClientOnlyFn(async (storagePath: string) => {
  const { cleanupUploadedResumeObject } = await import("@/lib/profile-resume.client");
  return cleanupUploadedResumeObject(storagePath);
});

const resumeStudioSearchSchema = z.object({
  jobId: z.string().uuid().optional(),
});

export const Route = createFileRoute("/_authenticated/resume-studio")({
  validateSearch: (search) => resumeStudioSearchSchema.parse(search),
  head: () => ({ meta: [{ title: "Resume Studio — Bluechip CareerOS™" }] }),
  component: ResumeStudioPage,
});

type EphemeralPdfState = {
  displaySizeKb: number;
  text: string;
  layoutMeta: ResumeLayoutMeta;
};

function getScoreTone(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 65) return "text-amber-300";
  return "text-rose-400";
}

function ResumeStudioPage() {
  const { jobId: initialJobIdParam } = Route.useSearch();
  const { data: meData } = useMe();
  const qc = useQueryClient();

  const getQuotaFn = useServerFn(getResumeQuotaStatus);
  const getProfileResumeFn = useServerFn(getProfileResume);
  const saveProfileResumeFn = useServerFn(saveProfileResume);
  const analyzeFn = useServerFn(analyzeResumeCheck);
  const listJobsFn = useServerFn(listJobs);

  const formHeadingId = useId();
  const dropzoneHintId = useId();
  const jobSelectId = useId();
  const companyInputId = useId();
  const roleInputId = useId();
  const jdInputId = useId();
  const fileInputId = useId();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const choosePdfButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastPrefilledJobIdRef = useRef<string | null>(null);

  const [useSavedProfileResume, setUseSavedProfileResume] = useState(false);
  const [adhocFile, setAdhocFile] = useState<File | null>(null);
  const [pdfData, setPdfData] = useState<EphemeralPdfState | null>(null);
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [targetCompany, setTargetCompany] = useState<string>("");
  const [targetRole, setTargetRole] = useState<string>("");
  const [jdText, setJdText] = useState<string>("");
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusAnnouncement, setStatusAnnouncement] = useState<string>("");
  const [copiedRewriteIndex, setCopiedRewriteIndex] = useState<number | null>(null);

  useEffect(() => {
    const inputEl = fileInputRef.current;
    return () => {
      if (inputEl) {
        inputEl.value = "";
      }
    };
  }, []);

  const quotaQuery = useQuery<ResumeQuotaStatus>({
    queryKey: ["resume-quota"],
    queryFn: () => getQuotaFn(),
  });

  const profileResumeQuery = useQuery<ProfileResumeMeta | null>({
    queryKey: ["profile-resume"],
    queryFn: () => getProfileResumeFn(),
    staleTime: 30_000,
  });

  const jobsQuery = useQuery<Job[]>({
    queryKey: ["jobs"],
    queryFn: () => listJobsFn(),
  });

  const jobs = useMemo(() => jobsQuery.data ?? [], [jobsQuery.data]);

  useEffect(() => {
    if (!initialJobIdParam || jobs.length === 0) return;
    if (lastPrefilledJobIdRef.current === initialJobIdParam) return;
    const matched = jobs.find((job) => job.id === initialJobIdParam);
    if (!matched) return;
    lastPrefilledJobIdRef.current = initialJobIdParam;
    setSelectedJobId(matched.id);
    setTargetCompany(matched.company);
    setTargetRole(matched.role);
    setJdText(matched.jd_text ?? "");
  }, [initialJobIdParam, jobs]);

  const analyzeMut = useMutation({
    mutationFn: (allowCoinSpend: boolean) => {
      if (useSavedProfileResume) {
        return analyzeFn({
          data: {
            useProfileResume: true,
            targetCompany: targetCompany.trim() || null,
            targetRole: targetRole.trim() || null,
            jdText: jdText.trim() || null,
            allowCoinSpend,
          },
        });
      }
      if (!pdfData) {
        throw new Error("Please select your saved Profile Resume or upload a PDF resume first.");
      }
      return analyzeFn({
        data: {
          useProfileResume: false,
          resumeText: pdfData.text,
          layoutMeta: pdfData.layoutMeta,
          targetCompany: targetCompany.trim() || null,
          targetRole: targetRole.trim() || null,
          jdText: jdText.trim() || null,
          allowCoinSpend,
        },
      });
    },
    onSuccess: async (res) => {
      qc.setQueryData(["resume-quota"], res.quota);
      if (res.status === "quota_blocked") {
        setErrorMessage(res.message);
        return;
      }

      setErrorMessage(null);
      setAnalysisResult(res.result);
      setStatusAnnouncement("Resume analysis completed in temporary memory.");

      if (res.slotKind === "coin_spend") {
        toast.success("Analysis ready · -50 Career Coins used");
      } else if (res.slotKind === "extra_credit") {
        toast.success("Analysis ready · 1 stored check credit used");
      } else {
        toast.success("Resume check complete");
      }

      await Promise.all([
        qc.invalidateQueries({ queryKey: ["me"] }),
        qc.invalidateQueries({ queryKey: ["resume-quota"] }),
        qc.invalidateQueries({ queryKey: ["transactions"] }),
        qc.invalidateQueries({ queryKey: ["command-center"] }),
      ]);
    },
    onError: (err: Error) => {
      setErrorMessage(
        err.message ||
          "Resume analysis could not be completed right now. No check or Career Coins were used.",
      );
      void qc.invalidateQueries({ queryKey: ["resume-quota"] });
    },
  });

  const saveToProfileMut = useMutation({
    mutationFn: async () => {
      if (!adhocFile || !meData?.profile.id) {
        throw new Error("Please upload a PDF first.");
      }
      const prepared = await uploadPdfToProfileStorage(adhocFile, meData.profile.id);
      try {
        return await saveProfileResumeFn({ data: prepared });
      } catch (err) {
        await cleanupFailedProfileUpload(prepared.storagePath);
        throw err;
      }
    },
    onSuccess: async (meta) => {
      qc.setQueryData(["profile-resume"], meta);
      setUseSavedProfileResume(true);
      setPdfData(null);
      setAdhocFile(null);
      toast.success(`Saved ${meta.fileName} to your Profile`);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["me"] }),
        qc.invalidateQueries({ queryKey: ["moonlight-workspace"] }),
      ]);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not save resume to Profile.");
    },
  });

  const quota: ResumeQuotaStatus | undefined = quotaQuery.data;
  const savedProfileResume = profileResumeQuery.data;

  async function handlePdfFile(file: File | null | undefined) {
    if (!file) return;
    setErrorMessage(null);
    setUseSavedProfileResume(false);
    setIsExtractingPdf(true);
    try {
      const extracted = await extractPdfInBrowser(file);
      setAdhocFile(file);
      setPdfData({
        displaySizeKb: Math.max(1, Math.round(file.size / 1024)),
        text: extracted.text,
        layoutMeta: extracted.layoutMeta,
      });
      setStatusAnnouncement(
        `Extracted ${extracted.layoutMeta.wordCount} words across ${extracted.layoutMeta.pageCount} page${extracted.layoutMeta.pageCount === 1 ? "" : "s"} for this check.`,
      );
    } catch (err) {
      setPdfData(null);
      setAdhocFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not read this PDF. Please upload a text-selectable .pdf resume.",
      );
    } finally {
      setIsExtractingPdf(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragActive(false);
    const dropped = e.dataTransfer?.files?.[0];
    void handlePdfFile(dropped);
  }

  function handleJobSelection(nextId: string) {
    setSelectedJobId(nextId);
    if (!nextId) return;
    const matched = jobs.find((job) => job.id === nextId);
    if (!matched) return;
    setTargetCompany(matched.company);
    setTargetRole(matched.role);
    setJdText(matched.jd_text ?? "");
    setStatusAnnouncement(`Loaded role details for ${matched.role} at ${matched.company}.`);
  }

  function handleClearWorkspace() {
    setUseSavedProfileResume(false);
    setAdhocFile(null);
    setPdfData(null);
    setAnalysisResult(null);
    setErrorMessage(null);
    setSelectedJobId("");
    setTargetCompany("");
    setTargetRole("");
    setJdText("");
    setCopiedRewriteIndex(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setStatusAnnouncement("Workspace selections and review results cleared.");
    choosePdfButtonRef.current?.focus();
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!useSavedProfileResume && !pdfData) {
      setErrorMessage(
        "Please load your saved Profile Resume or upload a text-selectable PDF before running a check.",
      );
      choosePdfButtonRef.current?.focus();
      return;
    }
    if (!quota) {
      analyzeMut.mutate(false);
      return;
    }
    if (!quota.canRunFree && !quota.canRunWithCredit && !quota.canRunWithCoins) {
      setErrorMessage(
        `Need ${quota.coinsNeeded} more Career Coins to unlock an extra check today, or wait until 00:00 IST reset.`,
      );
      return;
    }
    const allowCoinSpend = quota.canRunWithCoins;
    analyzeMut.mutate(allowCoinSpend);
  }

  async function handleCopyRewrite(text: string, index: number, sectionLabel: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRewriteIndex(index);
      setStatusAnnouncement(`Copied Q-STAR rewrite for ${sectionLabel}.`);
      setTimeout(() => {
        setCopiedRewriteIndex((prev) => (prev === index ? null : prev));
      }, 2000);
    } catch {
      toast.error("Clipboard copy is unavailable in this browser context.");
    }
  }

  const selectedTrackedJob = selectedJobId ? jobs.find((j) => j.id === selectedJobId) : null;
  const isBlockedOnCoins =
    Boolean(quota) && !quota!.canRunFree && !quota!.canRunWithCredit && !quota!.canRunWithCoins;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <PageHeader
          eyebrow="Resume Review & Tailoring"
          title="Resume Studio"
          subtitle="Use your saved Profile Resume in one click or upload any PDF for a 4-pillar score, quantified Q-STAR rewrites, and honest role matching."
        />
        {(useSavedProfileResume ||
          pdfData ||
          analysisResult ||
          targetCompany ||
          targetRole ||
          jdText) && (
          <Button
            type="button"
            variant="outline"
            onClick={handleClearWorkspace}
            className="min-h-12 px-4 shrink-0"
          >
            <Trash2 className="size-4 mr-2" aria-hidden="true" />
            Clear / Start New Check
          </Button>
        )}
      </div>

      {/* Mandatory exact privacy guarantee banner */}
      <div
        role="note"
        className="bc-card rounded-xl p-5 border-success/40 bg-success/10 flex items-start gap-3.5"
      >
        <ShieldCheck className="size-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-foreground leading-relaxed">{PRIVACY_GUARANTEE_TEXT}</p>
      </div>

      {/* Live Quota Bar */}
      <section aria-labelledby="quota-heading" className="bc-card rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 id="quota-heading" className="bc-eyebrow text-gold">
              Daily Check Allowance (IST)
            </h2>
            {quota ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="font-semibold">
                  {quota.freeRemaining} / {quota.freeLimit} free checks left today
                </span>
                <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {quota.resetsAtLabel} ({quota.istDate})
                </span>
                {quota.extraCredits > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <FileCheck2 className="size-3.5" aria-hidden="true" />
                    {quota.extraCredits} stored Coin Store credit
                    {quota.extraCredits === 1 ? "" : "s"} ready
                  </span>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Loading your daily allowance…</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium tabular-nums">
            <div className="bc-card-elevated rounded-lg px-3.5 py-2 flex items-center gap-2">
              <Coins className="size-4 text-amber-400" aria-hidden="true" />
              <span>Balance: {quota?.coins ?? meData?.profile.coins ?? 0} Coins</span>
            </div>
            <Link
              to="/store"
              className="text-royal-text hover:underline inline-flex items-center gap-1 min-h-10 px-2"
            >
              Coin Store <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Single live announcement region for screen readers */}
      <p role="status" aria-live="polite" className="sr-only">
        {statusAnnouncement}
      </p>

      {/* Single form covering PDF dropzone + optional Job Tracker / JD tailoring + Run CTA */}
      <form
        method="POST"
        action="/resume-studio"
        onSubmit={handleFormSubmit}
        aria-labelledby={formHeadingId}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <h2 id={formHeadingId} className="sr-only">
          Resume PDF upload and target role matching
        </h2>

        {/* Left: PDF Dropzone */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bc-card rounded-xl p-6 h-full flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h3 className="font-display font-bold text-lg">1. Choose Resume Source</h3>
              <p id={dropzoneHintId} className="text-xs text-muted-foreground leading-relaxed">
                Load your saved Profile Resume or drop a text-selectable PDF (up to 10 MB) for an
                ad-hoc check.
              </p>

              {savedProfileResume && (
                <div
                  className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    useSavedProfileResume
                      ? "border-gold/55 bg-gold/10"
                      : "border-border bg-surface-elevated/60"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-gold uppercase tracking-[0.12em]">
                      Saved Profile Resume
                    </div>
                    <div className="text-sm font-medium text-foreground truncate">
                      {savedProfileResume.fileName}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {savedProfileResume.pageCount}p · {savedProfileResume.wordCount} words
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={useSavedProfileResume ? "default" : "secondary"}
                    onClick={() => {
                      setErrorMessage(null);
                      setUseSavedProfileResume(true);
                      setPdfData(null);
                      setAdhocFile(null);
                      setStatusAnnouncement(
                        `Loaded saved Profile Resume ${savedProfileResume.fileName}.`,
                      );
                    }}
                    className="min-h-10 shrink-0"
                  >
                    {useSavedProfileResume ? (
                      <>
                        <CheckCircle2 className="size-4 mr-1.5" aria-hidden="true" />
                        Selected
                      </>
                    ) : (
                      "Use my Profile Resume"
                    )}
                  </Button>
                </div>
              )}

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragActive(true);
                }}
                onDragLeave={() => setIsDragActive(false)}
                onDrop={handleDrop}
                className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                  isDragActive
                    ? "border-gold bg-gold/10"
                    : pdfData || useSavedProfileResume
                      ? "border-success/50 bg-success/10"
                      : "border-border-control bg-surface-elevated/40"
                }`}
              >
                <input
                  ref={fileInputRef}
                  id={fileInputId}
                  name="resumePdf"
                  type="file"
                  accept=".pdf,application/pdf"
                  aria-describedby={dropzoneHintId}
                  className="sr-only"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    void handlePdfFile(selected);
                  }}
                />

                {isExtractingPdf ? (
                  <div className="py-4 space-y-3">
                    <Loader2 className="size-7 animate-spin mx-auto text-gold" aria-hidden="true" />
                    <p className="text-sm font-medium">Reading PDF in browser memory…</p>
                    <progress
                      aria-label="Extracting resume PDF in browser memory"
                      className="w-full h-2 accent-gold"
                    />
                  </div>
                ) : useSavedProfileResume && savedProfileResume ? (
                  <div className="py-2 space-y-3">
                    <CheckCircle2 className="size-8 text-emerald-400 mx-auto" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        Ready with Profile Resume ({savedProfileResume.fileName})
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {savedProfileResume.pageCount} page
                        {savedProfileResume.pageCount === 1 ? "" : "s"} ·{" "}
                        {savedProfileResume.wordCount} words
                      </p>
                    </div>
                    <Button
                      ref={choosePdfButtonRef}
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-11 px-4"
                    >
                      <FileUp className="size-4 mr-2" aria-hidden="true" />
                      Upload Different PDF Instead
                    </Button>
                  </div>
                ) : pdfData ? (
                  <div className="py-2 space-y-3">
                    <CheckCircle2 className="size-8 text-emerald-400 mx-auto" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        Ad-hoc PDF loaded ({pdfData.displaySizeKb} KB)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {pdfData.layoutMeta.pageCount} page
                        {pdfData.layoutMeta.pageCount === 1 ? "" : "s"} ·{" "}
                        {pdfData.layoutMeta.wordCount} words · {pdfData.layoutMeta.bulletLineCount}{" "}
                        bullet lines
                      </p>
                      {pdfData.layoutMeta.detectedHeadings.length > 0 && (
                        <p className="text-[11px] text-muted-foreground">
                          Sections: {pdfData.layoutMeta.detectedHeadings.join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <Button
                        ref={choosePdfButtonRef}
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-11 px-4"
                      >
                        <FileUp className="size-4 mr-2" aria-hidden="true" />
                        Replace PDF
                      </Button>
                      {adhocFile && meData?.profile.id && (
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={saveToProfileMut.isPending}
                          onClick={() => saveToProfileMut.mutate()}
                          className="min-h-11 px-4"
                        >
                          {saveToProfileMut.isPending ? (
                            <Loader2 className="size-4 mr-2 animate-spin" aria-hidden="true" />
                          ) : (
                            <Sparkles className="size-4 mr-2" aria-hidden="true" />
                          )}
                          Save to Profile
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="py-4 space-y-3">
                    <FileUp className="size-8 text-gold mx-auto" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Drop a PDF resume here</p>
                      <p className="text-xs text-muted-foreground">
                        Ad-hoc checks will not overwrite your Profile Resume
                      </p>
                    </div>
                    <Button
                      ref={choosePdfButtonRef}
                      type="button"
                      variant="secondary"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-12 px-5"
                    >
                      Choose PDF File
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="text-xs text-muted-foreground border-t border-white/10 pt-4">
              Your C.A.R.E.E.R.™ Engine scores remain unchanged; this check evaluates your resume
              independently.
            </div>
          </div>
        </div>

        {/* Right: Target Role / Job Tracker Tailoring + Submit */}
        <div className="lg:col-span-7 bc-card rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-display font-bold text-lg">2. Target Job Matching (Optional)</h3>
            {selectedTrackedJob && !selectedTrackedJob.jd_text && (
              <span className="text-xs text-amber-300 inline-flex items-center gap-1">
                <Briefcase className="size-3.5" aria-hidden="true" />
                Saved job has no JD yet — paste below or run general check
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={jobSelectId}>Select a saved role from Job Tracker</Label>
            <select
              id={jobSelectId}
              name="trackedJobId"
              value={selectedJobId}
              onChange={(e) => handleJobSelection(e.target.value)}
              className="w-full min-h-11 rounded-lg border border-border-control bg-input px-3.5 py-2 text-base md:text-sm text-foreground focus-visible:outline-2 focus-visible:outline-gold focus-visible:border-gold"
            >
              <option value="">None — general resume review (or enter role below)</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.company} — {job.role} ({job.stage})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor={companyInputId}>Target company</Label>
              <Input
                id={companyInputId}
                name="targetCompany"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g., Razorpay"
                maxLength={120}
                className="min-h-12"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={roleInputId}>Target role</Label>
              <Input
                id={roleInputId}
                name="targetRole"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Staff Product Manager"
                maxLength={160}
                className="min-h-12"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={jdInputId}>
              Job description (ephemeral — kept only for this check)
            </Label>
            <Textarea
              id={jdInputId}
              name="jdText"
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste the role description to get a Match %, missing skills, and honest alignment edits without inventing experience…"
              rows={5}
              maxLength={15000}
              className="resize-y"
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-start gap-2.5"
            >
              <AlertTriangle className="size-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isBlockedOnCoins && quota && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm space-y-2">
              <p className="font-semibold text-amber-200">
                Daily free limit reached ({quota.freeLimit} / {quota.freeLimit} used today)
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                You need{" "}
                <strong className="text-foreground">{quota.coinsNeeded} more Career Coins</strong>{" "}
                (50 Coins total) to unlock another check right now, or wait for the automatic
                midnight IST reset ({quota.resetsAtLabel}).
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium">
                <Link to="/missions" className="text-royal-text hover:underline">
                  Earn Coins via Missions →
                </Link>
                <Link to="/store" className="text-royal-text hover:underline">
                  Open Coin Store →
                </Link>
              </div>
            </div>
          )}

          {analyzeMut.isPending && (
            <div className="space-y-2 pt-1">
              <p className="bc-eyebrow text-gold">
                Running ephemeral 4-pillar review & Q-STAR rewrites…
              </p>
              <progress
                aria-label="Running private resume analysis"
                className="w-full h-2 accent-electric"
              />
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Button
              type="submit"
              disabled={analyzeMut.isPending || isExtractingPdf}
              className="min-h-11 px-6"
            >
              {analyzeMut.isPending ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" aria-hidden="true" />
                  Analyzing in Memory…
                </>
              ) : quota?.canRunWithCoins ? (
                <>
                  <Coins className="size-4 mr-2" aria-hidden="true" />
                  Spend 50 Coins & Run Check
                </>
              ) : quota?.canRunWithCredit ? (
                <>
                  <FileCheck2 className="size-4 mr-2" aria-hidden="true" />
                  Use Stored Credit & Run Check
                </>
              ) : (
                <>
                  <Sparkles className="size-4 mr-2" aria-hidden="true" />
                  {quota
                    ? `Run Free Resume Check (${quota.freeRemaining}/${quota.freeLimit} left today)`
                    : "Run Resume Check"}
                </>
              )}
            </Button>

            {quota && quota.canRunWithCoins && (
              <span className="text-xs text-muted-foreground">
                Logs 50 Coins spend to Transaction History only on success.
              </span>
            )}
          </div>
        </div>
      </form>

      {/* Results Dashboard */}
      {analysisResult && (
        <section
          aria-labelledby="results-heading"
          className="space-y-8 border-t border-white/10 pt-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="bc-eyebrow text-success">Ephemeral Output (Not Saved)</p>
              <h2 id="results-heading" className="font-display font-bold text-2xl mt-1">
                Resume Review Results
              </h2>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleClearWorkspace}
              className="min-h-12 px-4 self-start"
            >
              <Trash2 className="size-4 mr-2" aria-hidden="true" />
              Clear / Start New Check
            </Button>
          </div>

          {/* Overall Score + Summary */}
          <div className="bc-card rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 space-y-2">
              <p className="bc-eyebrow text-muted-foreground">Overall Resume Score</p>
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-display font-bold text-5xl tabular-nums ${getScoreTone(analysisResult.overallScore)}`}
                >
                  {analysisResult.overallScore}
                </span>
                <span className="text-sm text-muted-foreground">/ 100</span>
              </div>
              <progress
                max={100}
                value={analysisResult.overallScore}
                aria-label={`Overall resume score ${analysisResult.overallScore} out of 100`}
                className="w-full h-2 accent-electric"
              />
            </div>
            <div className="md:col-span-8 space-y-2">
              <h3 className="font-display font-semibold text-base">Executive Summary</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {analysisResult.summary}
              </p>
            </div>
          </div>

          {/* 4 Criteria Breakdown */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-xl">Four-Criterion Breakdown</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysisResult.criteria.map((item) => (
                <article key={item.key} className="bc-card rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-display font-semibold text-base">{item.label}</h4>
                    <span
                      className={`font-display font-bold text-2xl tabular-nums ${getScoreTone(item.score)}`}
                    >
                      {item.score}/100
                    </span>
                  </div>
                  <progress
                    max={100}
                    value={item.score}
                    aria-label={`${item.label} score ${item.score} out of 100`}
                    className="w-full h-1.5 accent-gold"
                  />
                  <p className="text-sm text-foreground">{item.verdict}</p>
                  <p className="text-xs text-muted-foreground">
                    <strong className="text-foreground/90">Next tweak:</strong>{" "}
                    {item.improvementHint}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Top 3 Fixes */}
          <div className="bc-card rounded-xl p-6 space-y-4">
            <h3 className="font-display font-bold text-xl">Top 3 Fixes Needed</h3>
            <ol className="space-y-3 list-decimal list-inside">
              {analysisResult.topFixes.map((fix, idx) => (
                <li key={idx} className="text-sm leading-relaxed text-foreground">
                  {fix}
                </li>
              ))}
            </ol>
          </div>

          {/* Side-by-Side Q-STAR Rewrites */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="font-display font-bold text-xl">
                Quantified Q-STAR Bullet Rewrites ({analysisResult.qstarRewrites.length})
              </h3>
              <p className="text-xs text-muted-foreground">
                Weak lines detected automatically and rewritten into Quantified Situation, Task,
                Action, and Result statements. Replace bracketed placeholders like [X%] with your
                real figures.
              </p>
            </div>

            <div className="space-y-4">
              {analysisResult.qstarRewrites.map((rw, idx) => (
                <article key={idx} className="bc-card rounded-xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="bc-eyebrow text-gold">{rw.sectionLabel}</span>
                      <p className="text-xs text-muted-foreground mt-0.5">{rw.whyWeak}</p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`Copy Q-STAR rewrite ${idx + 1} for ${rw.sectionLabel}`}
                      onClick={() => void handleCopyRewrite(rw.afterQStar, idx, rw.sectionLabel)}
                      className="min-h-10 shrink-0"
                    >
                      {copiedRewriteIndex === idx ? (
                        <>
                          <Check className="size-3.5 mr-1.5 text-emerald-400" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5 mr-1.5" aria-hidden="true" />
                          Copy Q-STAR Rewrite
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#fca5a5]">
                        Before (Weak Line)
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{rw.before}</p>
                    </div>
                    <div className="rounded-xl border border-success/35 bg-success/10 p-4 space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-success">
                        After (Quantified Q-STAR)
                      </p>
                      <p className="text-sm text-foreground leading-relaxed">{rw.afterQStar}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Target Job Match Section */}
          {analysisResult.jobMatch && (
            <div className="bc-card rounded-xl p-6 border-gold/40 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="bc-eyebrow text-gold">
                    Target Job Match (Grounded in Actual Experience)
                  </p>
                  <h3 className="font-display font-bold text-xl mt-1">
                    {analysisResult.jobMatch.targetRole || "Target Role"}
                    {analysisResult.jobMatch.targetCompany
                      ? ` — ${analysisResult.jobMatch.targetCompany}`
                      : ""}
                  </h3>
                </div>
                <div className="text-left sm:text-right">
                  <span
                    className={`font-display font-bold text-4xl tabular-nums ${getScoreTone(analysisResult.jobMatch.matchPercent)}`}
                  >
                    {analysisResult.jobMatch.matchPercent}%
                  </span>
                  <p className="text-xs text-muted-foreground">Role Match</p>
                </div>
              </div>

              <progress
                max={100}
                value={analysisResult.jobMatch.matchPercent}
                aria-label={`Job match score ${analysisResult.jobMatch.matchPercent} percent`}
                className="w-full h-2 accent-electric"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <h4 className="font-display font-semibold text-sm text-emerald-300">
                    Matching Strengths
                  </h4>
                  <ul className="space-y-1.5 text-sm text-muted-foreground list-disc list-inside">
                    {analysisResult.jobMatch.matchingStrengths.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-display font-semibold text-sm text-amber-300">
                    Missing Skills (Gaps)
                  </h4>
                  {analysisResult.jobMatch.missingSkills.length > 0 ? (
                    <ul className="space-y-1.5 text-sm text-muted-foreground list-disc list-inside">
                      {analysisResult.jobMatch.missingSkills.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No critical skill gaps flagged for this role description.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <h4 className="font-display font-semibold text-sm text-gold">
                    Honest Resume Edits
                  </h4>
                  <ul className="space-y-1.5 text-sm text-foreground list-disc list-inside">
                    {analysisResult.jobMatch.honestEdits.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
