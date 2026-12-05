import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useRef, useState } from "react";
import {
  CheckCircle as CheckCircle2,
  FileXls as FileSpreadsheet,
  CircleNotch as Loader2,
  UploadSimple as Upload,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { buildExpiryPayload, type ExpirySelection } from "@bluechip/shared/membership";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminBatchImportMembers } from "@/lib/admin.functions";
import {
  parseUploadedMemberFile,
  summarizePastedEmailText,
  type EmailBatchSummary,
} from "@/lib/member-import";
import { ExpiryPresetField } from "./ExpiryPresetField";

export function BatchImportDialog({
  open,
  onOpenChange,
  existingEmails,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingEmails: string[];
}) {
  const qc = useQueryClient();
  const batchFn = useServerFn(adminBatchImportMembers);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [pastedText, setPastedText] = useState("");
  const [fileSummary, setFileSummary] = useState<EmailBatchSummary | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsingFile, setParsingFile] = useState(false);
  const [defaultNote, setDefaultNote] = useState("");
  const [expiry, setExpiry] = useState<ExpirySelection>({ mode: "none", customDate: "" });

  const pasteSummary = useMemo(() => {
    if (!pastedText.trim()) return null;
    return summarizePastedEmailText(pastedText, existingEmails);
  }, [pastedText, existingEmails]);

  const activeSummary = fileSummary ?? pasteSummary;

  const reset = () => {
    setPastedText("");
    setFileSummary(null);
    setFileName(null);
    setDefaultNote("");
    setExpiry({ mode: "none", customDate: "" });
    if (fileRef.current) fileRef.current.value = "";
  };

  const onFileSelect = async (file: File | undefined) => {
    if (!file) return;
    setParsingFile(true);
    try {
      const summary = await parseUploadedMemberFile(file, existingEmails);
      setFileSummary(summary);
      setFileName(file.name);
      setPastedText("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not read uploaded file.");
    } finally {
      setParsingFile(false);
    }
  };

  const mut = useMutation({
    mutationFn: async () => {
      if (!activeSummary || activeSummary.validCount === 0) {
        throw new Error("No valid email addresses ready to import.");
      }
      if (expiry.mode === "custom" && !expiry.customDate) {
        throw new Error("Choose a custom end date or select a preset.");
      }
      return batchFn({
        data: {
          entries: activeSummary.validEntries,
          defaultNote: defaultNote.trim() || undefined,
          ...buildExpiryPayload(expiry),
        },
      });
    },
    onSuccess: (res) => {
      const skipped =
        res.skippedExistingCount > 0 ? ` (${res.skippedExistingCount} already listed skipped)` : "";
      toast.success(`${res.insertedCount} new members approved${skipped}.`);
      qc.invalidateQueries({ queryKey: ["admin-members"] });
      reset();
      onOpenChange(false);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Batch import failed.");
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <FileSpreadsheet className="size-5 text-electric" /> Batch import members
          </DialogTitle>
          <DialogDescription>
            Upload a `.csv` or `.xlsx` spreadsheet or paste emails directly. Invalid entries and
            repeats are removed before saving.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-xl border border-dashed border-border bg-background/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-muted-foreground">
              <div className="font-semibold text-foreground">
                {fileName ? `Loaded: ${fileName}` : "Upload spreadsheet (.xlsx, .csv, .txt)"}
              </div>
              <div>Optional header columns supported: Email, Name, Note</div>
            </div>
            <div className="flex items-center gap-2">
              {fileName && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFileSummary(null);
                    setFileName(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                >
                  Clear file
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={parsingFile}
                onClick={() => fileRef.current?.click()}
              >
                {parsingFile ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                Choose file
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.tsv,.txt,.xlsx,.xls"
                className="hidden"
                onChange={(e) => void onFileSelect(e.target.files?.[0])}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="batch-paste-emails">Or paste email list / CSV rows</Label>
            <Textarea
              id="batch-paste-emails"
              rows={5}
              placeholder={"alice@company.com, bob@company.com\ncarol@startup.io"}
              value={pastedText}
              onChange={(e) => {
                setFileSummary(null);
                setFileName(null);
                setPastedText(e.target.value);
              }}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="batch-default-note">Batch note (optional)</Label>
              <Input
                id="batch-default-note"
                placeholder="e.g. Cohort Q4 2026"
                value={defaultNote}
                onChange={(e) => setDefaultNote(e.target.value)}
              />
            </div>
          </div>

          <ExpiryPresetField
            label="Default access end date for newly added members"
            value={expiry}
            onChange={setExpiry}
          />

          {activeSummary && (
            <div className="rounded-xl border border-electric/30 bg-electric/5 p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <CheckCircle2 className="size-4 text-electric shrink-0" />
                <span>{activeSummary.summaryText}</span>
              </div>
              {activeSummary.validEntries.length > 0 && (
                <div className="max-h-36 overflow-y-auto rounded-lg border border-border bg-background/70 p-2 text-xs font-mono space-y-1">
                  {activeSummary.validEntries.slice(0, 50).map((entry) => (
                    <div
                      key={entry.email}
                      className="flex items-center justify-between gap-2 truncate"
                    >
                      <span className="truncate">{entry.email}</span>
                      {(entry.displayName || entry.note) && (
                        <span className="text-muted-foreground truncate">
                          {[entry.displayName, entry.note].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </div>
                  ))}
                  {activeSummary.validEntries.length > 50 && (
                    <div className="text-muted-foreground italic pt-1">
                      +{activeSummary.validEntries.length - 50} more ready to import
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={mut.isPending || !activeSummary || activeSummary.validCount === 0}
            onClick={() => mut.mutate()}
          >
            {mut.isPending && <Loader2 className="size-4 animate-spin" />}
            Confirm ({activeSummary?.newCount ?? 0} new)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
