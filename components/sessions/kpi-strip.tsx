"use client";

import { NumberTicker } from "@/components/ui/number-ticker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BorderBeam } from "@/components/ui/border-beam";

type Kpi = {
  label: string;
  value: number;
  suffix?: string;
  emphasize?: boolean;
};

export function KpiStrip({ items }: { items: Kpi[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {items.map((item) => (
        <Card
          key={item.label}
          className="relative overflow-hidden border-border bg-card"
        >
          {item.emphasize ? (
            <BorderBeam
              size={80}
              duration={8}
              colorFrom="var(--primary-500)"
              colorTo="var(--secondary-500)"
            />
          ) : null}
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {item.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight text-text-950">
              <NumberTicker value={item.value} />
              {item.suffix ?? ""}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
