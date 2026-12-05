import type { ExpiryMode, ExpirySelection } from "@bluechip/shared/membership";
import { CalendarBlank as Calendar } from "@phosphor-icons/react";

const OPTIONS: Array<{ value: ExpiryMode; label: string }> = [
  { value: "none", label: "No expiry" },
  { value: "90d", label: "+90 days" },
  { value: "6m", label: "+6 months" },
  { value: "1y", label: "+1 year" },
  { value: "custom", label: "Custom date" },
];

export function ExpiryPresetField({
  value,
  onChange,
  label = "Access end date",
}: {
  value: ExpirySelection;
  onChange: (next: ExpirySelection) => void;
  label?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="bc-eyebrow text-muted-foreground flex items-center gap-1.5">
        <Calendar className="size-3" /> {label}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {OPTIONS.map((opt) => {
          const active = value.mode === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ ...value, mode: opt.value })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                active
                  ? "border-gold bg-gold/15 text-gold font-semibold"
                  : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {value.mode === "custom" && (
        <input
          type="date"
          value={value.customDate}
          onChange={(e) => onChange({ ...value, customDate: e.target.value })}
          className="w-full sm:w-56 bg-input border border-border-control rounded-lg px-3 py-2 text-sm text-foreground focus-visible:border-gold focus-visible:outline-2 focus-visible:outline-gold/30"
        />
      )}
    </div>
  );
}
