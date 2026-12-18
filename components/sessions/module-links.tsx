"use client";

import { HoverEffect } from "@/components/ui/card-hover-effect";

export function ModuleLinks({ code }: { code: string }) {
  const base = `/sessions/${code}`;
  return (
    <HoverEffect
      className="py-2"
      items={[
        {
          title: "Day 1 · Pillar & RACI Mapper",
          description:
            "Map five DORA pillars to functions, owners, committees, policies and cross-framework tags.",
          link: `${base}/day-1`,
        },
        {
          title: "Day 3 · Incident Classification",
          description:
            "Score six criteria, run the deterministic engine, and draft Initial / Intermediate / Final reports.",
          link: `${base}/day-3`,
        },
        {
          title: "Day 4 · RoI & Exit Planner",
          description:
            "Maintain Register of Information, Article 30 clauses, concentration risk and 90-day exit readiness.",
          link: `${base}/day-4`,
        },
      ]}
    />
  );
}
