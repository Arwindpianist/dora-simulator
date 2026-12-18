"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { updateActiveDay } from "@/app/actions/session";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const DAYS = [
  { value: "DAY_1", label: "Day 1 · Governance" },
  { value: "DAY_3", label: "Day 3 · Incidents" },
  { value: "DAY_4", label: "Day 4 · Testing & TPRM" },
] as const;

export function DaySwitcher({
  code,
  activeDay,
}: {
  code: string;
  activeDay: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <ToggleGroup
      multiple={false}
      value={[activeDay]}
      onValueChange={(values) => {
        const next = Array.isArray(values) ? values[0] : values;
        if (!next || next === activeDay) return;
        startTransition(async () => {
          try {
            await updateActiveDay({ code, activeDay: next });
            toast.success(`Active day → ${next.replace("_", " ")}`);
          } catch {
            toast.error("Could not update active day");
          }
        });
      }}
      variant="outline"
      className="flex h-auto w-full max-w-full flex-wrap justify-start gap-2"
      disabled={pending}
    >
      {DAYS.map((d) => (
        <ToggleGroupItem
          key={d.value}
          value={d.value}
          className="h-auto min-w-0 flex-1 px-2 py-2 text-xs whitespace-normal sm:flex-none sm:px-3 sm:text-sm data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          <span className="sm:hidden">{d.label.split(" · ")[0]}</span>
          <span className="hidden sm:inline">{d.label}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
