import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { CircleNotch as Loader2, UserPlus } from "@phosphor-icons/react";
import { toast } from "sonner";
import {
  buildExpiryPayload,
  isValidEmail,
  normalizeEmail,
  type ExpirySelection,
} from "@bluechip/shared/membership";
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
import { adminAddMember } from "@/lib/admin.functions";
import { ExpiryPresetField } from "./ExpiryPresetField";

export function AddMemberDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const qc = useQueryClient();
  const addFn = useServerFn(adminAddMember);

  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [note, setNote] = useState("");
  const [expiry, setExpiry] = useState<ExpirySelection>({ mode: "none", customDate: "" });

  const reset = () => {
    setEmail("");
    setDisplayName("");
    setNote("");
    setExpiry({ mode: "none", customDate: "" });
  };

  const mut = useMutation({
    mutationFn: async () => {
      const normalized = normalizeEmail(email);
      if (!isValidEmail(normalized)) {
        throw new Error("Please enter a valid email address.");
      }
      if (expiry.mode === "custom" && !expiry.customDate) {
        throw new Error("Choose a custom end date or select a preset.");
      }
      return addFn({
        data: {
          email: normalized,
          displayName: displayName.trim() || undefined,
          note: note.trim() || undefined,
          ...buildExpiryPayload(expiry),
        },
      });
    },
    onSuccess: () => {
      toast.success("Approved member added.");
      qc.invalidateQueries({ queryKey: ["admin-members"] });
      reset();
      onOpenChange(false);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not add member.");
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <UserPlus className="size-5 text-electric" /> Add approved member
          </DialogTitle>
          <DialogDescription>
            Enroll an active member by email. They will sign in passwordlessly with a 6-digit code.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            mut.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="add-member-email">Email address *</Label>
            <Input
              id="add-member-email"
              type="email"
              placeholder="member@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="add-member-name">Name (optional)</Label>
            <Input
              id="add-member-name"
              placeholder="Full name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <ExpiryPresetField value={expiry} onChange={setExpiry} />

          <div className="space-y-1.5">
            <Label htmlFor="add-member-note">Note (optional)</Label>
            <Textarea
              id="add-member-note"
              rows={2}
              placeholder="e.g. Batch 2026, Referred by Deepa"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mut.isPending || !email.trim()}>
              {mut.isPending && <Loader2 className="size-4 animate-spin" />}
              Approve member
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
