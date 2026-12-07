import { useId, useRef, useState, type DragEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClientOnlyFn, useServerFn } from "@tanstack/react-start";
import {
  CheckCircle as CheckCircle2,
  DownloadSimple as Download,
  FileArrowUp as FileUp,
  FileText,
  CircleNotch as Loader2,
  Sparkle as Sparkles,
  Trash as Trash2,
  Warning as AlertTriangle,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import type { ProfileResumeMeta } from "@bluechip/shared/profile-resume";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  deleteProfileResume,
  getProfileResume,
  getProfileResumeDownloadUrl,
  saveProfileResume,
} from "@/lib/profile-resume.functions";

const uploadPdfToProfileStorage = createClientOnlyFn(async (file: File, userId: string) => {
  const { uploadProfileResumePdf } = await import("@/lib/profile-resume.client");
  return uploadProfileResumePdf(file, userId);
});

const cleanupFailedUpload = createClientOnlyFn(async (storagePath: string) => {
  const { cleanupUploadedResumeObject } = await import("@/lib/profile-resume.client");
  return cleanupUploadedResumeObject(storagePath);
});

type Props = {
  userId: string;
  variant?: "full" | "compact";
  onSaved?: (meta: ProfileResumeMeta) => void;
};

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatUploadedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ProfileResumeCard({ userId, variant = "full", onSaved }: Props) {
  const qc = useQueryClient();
  const getFn = useServerFn(getProfileResume);
  const saveFn = useServerFn(saveProfileResume);
  const downloadFn = useServerFn(getProfileResumeDownloadUrl);
  const deleteFn = useServerFn(deleteProfileResume);

  const fileInputId = useId();
  const hintId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const resumeQuery = useQuery<ProfileResumeMeta | null>({
    queryKey: ["profile-resume"],
    queryFn: () => getFn(),
    staleTime: 30_000,
  });

  const uploadMut = useMutation({
    mutationFn: async (file: File) => {
      const prepared = await uploadPdfToProfileStorage(file, userId);
      try {
        return await saveFn({ data: prepared });
      } catch (err) {
        await cleanupFailedUpload(prepared.storagePath);
        throw err;
      }
    },
    onSuccess: async (meta) => {
      setUploadError(null);
      setStatusMessage(`Saved ${meta.fileName} to your profile.`);
      toast.success("Profile resume saved and indexed");
      qc.setQueryData(["profile-resume"], meta);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["me"] }),
        qc.invalidateQueries({ queryKey: ["moonlight-workspace"] }),
      ]);
      onSaved?.(meta);
    },
    onError: (err: Error) => {
      const msg = err.message || "Could not upload resume PDF.";
      setUploadError(msg);
      toast.error(msg);
    },
    onSettled: () => {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
  });

  const downloadMut = useMutation({
    mutationFn: () => downloadFn(),
    onSuccess: ({ url, fileName }) => {
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not download resume PDF.");
    },
  });

  const deleteMut = useMutation({
    mutationFn: () => deleteFn(),
    onSuccess: async () => {
      setDeleteDialogOpen(false);
      setUploadError(null);
      setStatusMessage("Saved profile resume removed.");
      toast.success("Profile resume deleted");
      qc.setQueryData(["profile-resume"], null);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["me"] }),
        qc.invalidateQueries({ queryKey: ["moonlight-workspace"] }),
      ]);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Could not delete profile resume.");
    },
  });

  function handleFileSelection(file: File | null | undefined) {
    if (!file || uploadMut.isPending) return;
    setUploadError(null);
    uploadMut.mutate(file);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragActive(false);
    const dropped = e.dataTransfer?.files?.[0];
    handleFileSelection(dropped);
  }

  const resume = resumeQuery.data;
  const isCompact = variant === "compact";

  return (
    <section
      id="my-resume"
      aria-labelledby="profile-resume-heading"
      className={isCompact ? "space-y-3" : "bc-card rounded-xl p-6 md:p-8 space-y-6"}
    >
      <p role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </p>

      <input
        ref={fileInputRef}
        id={fileInputId}
        type="file"
        accept=".pdf,application/pdf"
        aria-describedby={hintId}
        className="sr-only"
        onChange={(e) => handleFileSelection(e.target.files?.[0])}
      />

      {!isCompact && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="bc-eyebrow text-gold">Career Asset</div>
            <h2
              id="profile-resume-heading"
              className="font-display font-bold text-2xl tracking-tight mt-1"
            >
              My Resume
            </h2>
            <p id={hintId} className="text-xs text-muted-foreground mt-1">
              Attach your text-selectable PDF resume once (up to 10 MB). Stored privately to power
              Moonlight, Resume Studio, and AI Copilots.
            </p>
          </div>
          {resume && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={downloadMut.isPending}
                onClick={() => downloadMut.mutate()}
                className="min-h-10"
              >
                {downloadMut.isPending ? (
                  <Loader2 className="size-4 mr-1.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="size-4 mr-1.5" aria-hidden="true" />
                )}
                Download PDF
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={uploadMut.isPending}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-10"
              >
                <FileUp className="size-4 mr-1.5" aria-hidden="true" />
                Replace
              </Button>
              <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={deleteMut.isPending}
                    className="min-h-10 border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                  >
                    <Trash2 className="size-4 mr-1.5" aria-hidden="true" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete your saved Profile Resume?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes {resume.fileName} from private storage and deletes your extracted
                      career summary across Profile, Moonlight, and Resume Studio. You can upload a
                      new resume anytime.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel autoFocus>Keep Resume</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => deleteMut.mutate()}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {deleteMut.isPending ? "Deleting…" : "Delete Resume"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      )}

      {isCompact && (
        <span id={hintId} className="sr-only">
          Text-selectable PDF up to 10 MB saved privately to your profile.
        </span>
      )}

      {uploadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200 flex items-start gap-2.5"
        >
          <AlertTriangle className="size-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{uploadError}</span>
        </div>
      )}

      {uploadMut.isPending && (
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Loader2 className="size-4 animate-spin text-gold" aria-hidden="true" />
            Extracting skills &amp; saving your Profile Resume…
          </div>
          <progress
            aria-label="Uploading and parsing profile resume"
            className="w-full h-2 accent-gold"
          />
        </div>
      )}

      {resumeQuery.isLoading ? (
        <div className="py-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading profile resume…
        </div>
      ) : resume ? (
        isCompact ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/40 bg-success/10 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <CheckCircle2 className="size-5 text-emerald-400 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground truncate">
                  {resume.fileName}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {resume.structuredSummary.headline} · {resume.pageCount}p · {resume.wordCount}{" "}
                  words
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploadMut.isPending}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-9 shrink-0"
            >
              <FileUp className="size-3.5 mr-1.5" aria-hidden="true" />
              Replace PDF
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-success/40 bg-success/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="size-10 rounded-lg bg-success/20 border border-success/40 grid place-items-center shrink-0">
                  <FileText className="size-5 text-emerald-400" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-foreground truncate">
                    {resume.fileName}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {formatFileSize(resume.fileSizeBytes)} · {resume.pageCount} page
                    {resume.pageCount === 1 ? "" : "s"} · {resume.wordCount} words · Updated{" "}
                    {formatUploadedDate(resume.updatedAt)}
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-elevated border border-border text-[11px] font-semibold text-emerald-300 shrink-0">
                <Sparkles className="size-3 text-gold" aria-hidden="true" />
                Active Across App
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-border bg-surface-elevated/60 p-4 space-y-3">
                <div className="bc-eyebrow text-gold">Parsed Career Profile</div>
                <p className="text-sm font-semibold text-foreground">
                  {resume.structuredSummary.headline}
                </p>
                {resume.structuredSummary.roles.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Recent Roles
                    </div>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      {resume.structuredSummary.roles.slice(0, 4).map((role, idx) => (
                        <li key={idx}>
                          <span className="font-medium text-foreground">{role.title}</span>
                          {role.company ? ` · ${role.company}` : ""}
                          {role.duration ? ` (${role.duration})` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {resume.structuredSummary.skills.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Key Skills
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {resume.structuredSummary.skills.slice(0, 12).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-full bg-surface border border-border text-[11px] text-foreground"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-surface-elevated/60 p-4 space-y-3">
                <div className="bc-eyebrow text-gold">Extracted Resume Highlights</div>
                {resume.structuredSummary.quantifiedHighlights.length > 0 ? (
                  <ul className="space-y-2 text-xs text-muted-foreground list-disc list-inside leading-relaxed">
                    {resume.structuredSummary.quantifiedHighlights.slice(0, 5).map((item, idx) => (
                      <li key={idx} className="text-foreground/90">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Resume text extracted cleanly ({resume.wordCount} words ready for Moonlight and
                    Resume Studio).
                  </p>
                )}
                {resume.structuredSummary.domains.length > 0 && (
                  <div className="pt-1 text-[11px] text-muted-foreground">
                    Domains: {resume.structuredSummary.domains.join(" · ")}
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragActive(true);
          }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
            isDragActive ? "border-gold bg-gold/10" : "border-border-control bg-surface-elevated/40"
          }`}
        >
          <FileUp className="size-8 text-gold mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold mt-3">
            {isCompact
              ? "Attach your Profile Resume to unlock personalized Moonlight paths"
              : "Attach your PDF resume to your Profile"}
          </p>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            Text-selectable .pdf up to 10 MB. Stored privately under your account and reused
            automatically in Moonlight, Resume Studio, and AI Copilots.
          </p>
          <Button
            type="button"
            variant="secondary"
            disabled={uploadMut.isPending}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 min-h-11 px-5"
          >
            <FileUp className="size-4 mr-2" aria-hidden="true" />
            Upload Resume PDF
          </Button>
        </div>
      )}
    </section>
  );
}
