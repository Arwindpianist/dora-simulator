import { AlertTriangle } from "lucide-react";

export function DisclaimerBanner() {
  return (
    <div className="border-b border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground sm:px-6 sm:text-sm lg:px-8">
      <div className="mx-auto flex w-full items-start gap-2">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="min-w-0 leading-snug">
          Practical training guidance only — not legal advice. TLPT/TIBER-EU
          content is framing only; specialist testers required where mandated.
        </p>
      </div>
    </div>
  );
}
