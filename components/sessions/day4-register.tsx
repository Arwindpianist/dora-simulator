"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import type { VendorRecord } from "@prisma/client";
import { toast } from "sonner";
import { Plus, Save, Trash2 } from "lucide-react";
import { deleteVendor, upsertVendor } from "@/app/actions/session";
import {
  article30Completeness,
  concentrationRisk,
  exitReadinessScore,
} from "@/lib/kpi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Draft = {
  id?: string;
  contractId: string;
  vendorLegalName: string;
  isCriticalFunction: boolean;
  hostingRegion: string;
  subProcessorCount: number;
  auditRights: boolean;
  exitAssistance: boolean;
  incidentNotice: boolean;
  exitPlanTested: boolean;
  exitWindowDays: number;
};

const emptyDraft = (): Draft => ({
  contractId: "",
  vendorLegalName: "",
  isCriticalFunction: false,
  hostingRegion: "eu-central-1",
  subProcessorCount: 0,
  auditRights: false,
  exitAssistance: false,
  incidentNotice: false,
  exitPlanTested: false,
  exitWindowDays: 90,
});

export function Day4Register({
  code,
  vendors,
}: {
  code: string;
  vendors: VendorRecord[];
}) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(vendors);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [editingId, setEditingId] = useState<string | null>(null);

  const concentration = useMemo(
    () => concentrationRisk(optimistic),
    [optimistic]
  );
  const avgExit = useMemo(() => {
    if (optimistic.length === 0) return 0;
    return Math.round(
      optimistic.reduce((s, v) => s + exitReadinessScore(v), 0) /
        optimistic.length
    );
  }, [optimistic]);

  function loadEdit(v: VendorRecord) {
    setEditingId(v.id);
    setDraft({
      id: v.id,
      contractId: v.contractId,
      vendorLegalName: v.vendorLegalName,
      isCriticalFunction: v.isCriticalFunction,
      hostingRegion: v.hostingRegion,
      subProcessorCount: v.subProcessorCount,
      auditRights: v.auditRights,
      exitAssistance: v.exitAssistance,
      incidentNotice: v.incidentNotice,
      exitPlanTested: v.exitPlanTested,
      exitWindowDays: v.exitWindowDays,
    });
  }

  function save() {
    startTransition(async () => {
      try {
        await upsertVendor({ code, ...draft, id: editingId ?? undefined });
        toast.success(editingId ? "Vendor updated" : "Vendor added");
        setDraft(emptyDraft());
        setEditingId(null);
      } catch {
        toast.error("Save failed — check unique contract ID");
      }
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      try {
        setOptimistic((prev) => prev.filter((v) => v.id !== id));
        await deleteVendor({ code, id });
        toast.success("Vendor removed");
      } catch {
        toast.error("Delete failed");
      }
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Day 4 · Resilience Testing, RoI &amp; Exit Planner
        </h1>
        <p className="text-sm text-muted-foreground">
          Register of Information, Article 30 clauses, concentration / nth-party
          risk and 90-day exit readiness.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">
              Avg exit readiness
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <p className="text-2xl font-semibold">
              <NumberTicker value={avgExit} />%
            </p>
            <Progress value={avgExit} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">
              Critical ICT vendors
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              <NumberTicker value={concentration.criticalVendorCount} />
            </p>
          </CardContent>
        </Card>
        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground">
              Nth-party sub-processors (critical)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">
              <NumberTicker value={concentration.nthPartySubProcessors} />
            </p>
            <p className="text-xs text-muted-foreground">
              Max on one critical: {concentration.maxSubProcessorsOnCritical}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Mobile vendor cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {optimistic.map((v) => {
          const score = exitReadinessScore(v);
          const art30 = article30Completeness(v);
          return (
            <div
              key={v.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">
                    {v.contractId}
                  </p>
                  <p className="font-medium break-words">{v.vendorLegalName}</p>
                </div>
                {v.isCriticalFunction ? (
                  <Badge className="shrink-0">Critical</Badge>
                ) : (
                  <Badge variant="outline" className="shrink-0">
                    Non-critical
                  </Badge>
                )}
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Region</dt>
                  <dd>{v.hostingRegion}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Sub-processors</dt>
                  <dd>{v.subProcessorCount}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Art. 30</dt>
                  <dd>{art30}%</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Exit</dt>
                  <dd>
                    {v.exitWindowDays}d · {score}%
                    {v.exitPlanTested ? " · tested" : ""}
                  </dd>
                </div>
              </dl>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => loadEdit(v)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => remove(v.id)}
                  disabled={pending}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden min-w-0 rounded-xl border border-border md:block">
        <Table className="min-w-[56rem]">
          <TableHeader>
            <TableRow>
              <TableHead>Contract ID</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Critical</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Sub-processors</TableHead>
              <TableHead>Art. 30</TableHead>
              <TableHead>Exit window</TableHead>
              <TableHead>Exit score</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {optimistic.map((v) => {
              const score = exitReadinessScore(v);
              const art30 = article30Completeness(v);
              return (
                <TableRow key={v.id}>
                  <TableCell className="font-mono text-xs whitespace-normal">
                    {v.contractId}
                  </TableCell>
                  <TableCell className="whitespace-normal break-words">
                    {v.vendorLegalName}
                  </TableCell>
                  <TableCell>
                    {v.isCriticalFunction ? (
                      <Badge>Critical</Badge>
                    ) : (
                      <Badge variant="outline">Non-critical</Badge>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-normal">{v.hostingRegion}</TableCell>
                  <TableCell>{v.subProcessorCount}</TableCell>
                  <TableCell>
                    <div className="flex min-w-24 flex-col gap-1">
                      <span className="text-xs">{art30}%</span>
                      <Progress value={art30} className="h-1.5" />
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    {v.exitWindowDays}d
                    {v.exitPlanTested ? (
                      <Badge variant="secondary" className="ml-2">
                        Tested
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <NumberTicker value={score} />%
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => loadEdit(v)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => remove(v.id)}
                        disabled={pending}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {editingId ? "Edit vendor record" : "Add vendor record"}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Contract ID</Label>
            <Input
              value={draft.contractId}
              onChange={(e) =>
                setDraft((d) => ({ ...d, contractId: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Vendor legal name</Label>
            <Input
              value={draft.vendorLegalName}
              onChange={(e) =>
                setDraft((d) => ({ ...d, vendorLegalName: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Hosting region</Label>
            <Input
              value={draft.hostingRegion}
              onChange={(e) =>
                setDraft((d) => ({ ...d, hostingRegion: e.target.value }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Sub-processor count</Label>
            <Input
              type="number"
              min={0}
              value={draft.subProcessorCount}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  subProcessorCount: Number(e.target.value) || 0,
                }))
              }
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Exit window (days)</Label>
            <Input
              type="number"
              min={1}
              max={365}
              value={draft.exitWindowDays}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  exitWindowDays: Number(e.target.value) || 90,
                }))
              }
            />
          </div>

          <div className="flex flex-col gap-3 md:col-span-2">
            <Label>Flags &amp; Article 30 checklist</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["isCriticalFunction", "Supports critical / important function"],
                  ["auditRights", "Audit / access rights"],
                  ["exitAssistance", "Exit assistance"],
                  ["incidentNotice", "Incident notice obligations"],
                  ["exitPlanTested", "Exit plan tested"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={draft[key]}
                    onCheckedChange={(v) =>
                      setDraft((d) => ({ ...d, [key]: Boolean(v) }))
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-2 md:col-span-2">
            <Button onClick={save} disabled={pending}>
              {editingId ? (
                <Save data-icon="inline-start" />
              ) : (
                <Plus data-icon="inline-start" />
              )}
              {editingId ? "Update vendor" : "Add vendor"}
            </Button>
            {editingId ? (
              <Button
                variant="outline"
                onClick={() => {
                  setEditingId(null);
                  setDraft(emptyDraft());
                }}
              >
                Cancel
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
