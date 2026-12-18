"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import type { ClassificationOutcome, IncidentSimulation } from "@prisma/client";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import {
  selectScenario,
  updateIncidentScores,
} from "@/app/actions/session";
import { classifyIncident } from "@/lib/classify-incident";
import { generateReportDrafts, type ReportDrafts } from "@/lib/report-drafts";
import { SCENARIOS } from "@/lib/scenarios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button as MovingBorder } from "@/components/ui/moving-border";
import { NumberTicker } from "@/components/ui/number-ticker";

type Scores = {
  clientsAffected: number;
  duration: number;
  geoSpread: number;
  dataLoss: number;
  criticality: number;
  economicImpact: number;
};

const CRITERIA: { key: keyof Scores; label: string }[] = [
  { key: "clientsAffected", label: "Clients / counterparts affected" },
  { key: "duration", label: "Duration" },
  { key: "geoSpread", label: "Geographical spread" },
  { key: "dataLoss", label: "Data losses" },
  { key: "criticality", label: "Criticality of services" },
  { key: "economicImpact", label: "Economic impact" },
];

function outcomeVariant(outcome: ClassificationOutcome) {
  if (outcome === "MAJOR") return "destructive" as const;
  if (outcome === "BORDERLINE_REVIEW") return "outline" as const;
  return "secondary" as const;
}

function parseDrafts(value: unknown): ReportDrafts {
  const d = value as Partial<ReportDrafts> | null;
  return {
    initial: d?.initial ?? "",
    intermediate: d?.intermediate ?? "",
    final: d?.final ?? "",
  };
}

function parseRationale(value: unknown): string[] {
  return Array.isArray(value) ? (value as string[]) : [];
}

export function Day3Simulator({
  code,
  sessionName,
  incident,
}: {
  code: string;
  sessionName: string;
  incident: IncidentSimulation;
}) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(incident);
  const [scores, setScores] = useState<Scores>({
    clientsAffected: incident.clientsAffected,
    duration: incident.duration,
    geoSpread: incident.geoSpread,
    dataLoss: incident.dataLoss,
    criticality: incident.criticality,
    economicImpact: incident.economicImpact,
  });

  const live = useMemo(() => classifyIncident(scores), [scores]);
  const drafts = useMemo(() => {
    const stored = parseDrafts(optimistic.reportDrafts);
    if (
      scores.clientsAffected === optimistic.clientsAffected &&
      scores.duration === optimistic.duration &&
      scores.geoSpread === optimistic.geoSpread &&
      scores.dataLoss === optimistic.dataLoss &&
      scores.criticality === optimistic.criticality &&
      scores.economicImpact === optimistic.economicImpact
    ) {
      return stored;
    }
    return generateReportDrafts({
      sessionName,
      sessionCode: code,
      scenarioTitle: optimistic.scenarioTitle,
      injectNarrative: optimistic.injectNarrative,
      scores,
      outcome: live.outcome,
      rationale: live.rationale,
    });
  }, [scores, optimistic, live, sessionName, code]);

  function persistScores(next: Scores) {
    const classified = classifyIncident(next);
    setScores(next);
    startTransition(async () => {
      try {
        setOptimistic({
          ...optimistic,
          ...next,
          outcome: classified.outcome,
          rationaleLog: classified.rationale,
        });
        const result = await updateIncidentScores({
          code,
          incidentId: incident.id,
          ...next,
        });
        if (result.ok) {
          toast.success(`Classified: ${result.outcome}`);
        }
      } catch {
        toast.error("Could not save scores");
      }
    });
  }

  function onScenarioChange(key: string | null) {
    if (!key) return;
    startTransition(async () => {
      try {
        await selectScenario({
          code,
          incidentId: incident.id,
          scenarioKey: key,
        });
        toast.success("Scenario inject loaded");
      } catch {
        toast.error("Could not switch scenario");
      }
    });
  }

  async function copyText(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  }

  const outcomePanel = (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={outcomeVariant(live.outcome)} className="text-sm">
          {live.outcome.replaceAll("_", " ")}
        </Badge>
        <span className="text-sm text-muted-foreground">
          Mean score{" "}
          <NumberTicker value={Number(live.mean.toFixed(2))} decimalPlaces={2} />
        </span>
      </div>
      <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
        {live.rationale.map((r) => (
          <li key={r}>• {r}</li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Day 3 · Incident Classification &amp; Reporting
        </h1>
        <p className="text-sm text-muted-foreground">
          Score the six DORA criteria and generate authority report drafts.
        </p>
      </div>

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Scenario inject</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Select
              value={optimistic.scenarioKey}
              onValueChange={onScenarioChange}
              disabled={pending}
            >
              <SelectTrigger className="w-full min-w-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SCENARIOS.map((s) => (
                  <SelectItem key={s.key} value={s.key}>
                    {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {optimistic.injectNarrative}
            </p>
          </CardContent>
        </Card>

        {live.outcome === "MAJOR" ? (
          <MovingBorder
            as="div"
            borderRadius="1rem"
            containerClassName="h-auto w-full"
            className="border-border bg-card p-6 text-left"
            borderClassName="bg-[radial-gradient(var(--primary-500)_40%,transparent_60%)]"
            duration={4000}
          >
            <h2 className="mb-3 text-base font-semibold">Live classification</h2>
            {outcomePanel}
          </MovingBorder>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Live classification</CardTitle>
            </CardHeader>
            <CardContent>{outcomePanel}</CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Classification criteria (1–5)</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          {CRITERIA.map((c) => (
            <div key={c.key} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <Label>{c.label}</Label>
                <Badge variant="outline">{scores[c.key]}</Badge>
              </div>
              <Slider
                min={1}
                max={5}
                step={1}
                value={[scores[c.key]]}
                onValueChange={(v) => {
                  const nextVal = Array.isArray(v) ? v[0] : v;
                  const next = { ...scores, [c.key]: nextVal };
                  setScores(next);
                }}
                onValueCommitted={(v) => {
                  const nextVal = Array.isArray(v) ? v[0] : v;
                  persistScores({ ...scores, [c.key]: nextVal });
                }}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-base">Authority report drafts</CardTitle>
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => persistScores(scores)}
          >
            Persist &amp; refresh drafts
          </Button>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="initial">
            <TabsList>
              <TabsTrigger value="initial">Initial</TabsTrigger>
              <TabsTrigger value="intermediate">Intermediate</TabsTrigger>
              <TabsTrigger value="final">Final</TabsTrigger>
            </TabsList>
            {(
              [
                ["initial", drafts.initial],
                ["intermediate", drafts.intermediate],
                ["final", drafts.final],
              ] as const
            ).map(([key, text]) => (
              <TabsContent key={key} value={key} className="flex flex-col gap-3">
                <pre className="max-h-80 overflow-auto rounded-lg border border-border bg-muted/30 p-4 text-xs whitespace-pre-wrap">
                  {text}
                </pre>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-fit"
                  onClick={() => copyText(text, key)}
                >
                  <Copy data-icon="inline-start" />
                  Copy {key}
                </Button>
              </TabsContent>
            ))}
          </Tabs>
          <p className="mt-4 text-xs text-muted-foreground">
            Stored rationale: {parseRationale(optimistic.rationaleLog).join(" · ") || "—"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
