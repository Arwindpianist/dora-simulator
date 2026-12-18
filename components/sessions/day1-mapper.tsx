"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Pillar, PillarMapping } from "@prisma/client";
import { toast } from "sonner";
import { Download, Plus, Save } from "lucide-react";
import {
  deletePillarMapping,
  upsertPillarMapping,
} from "@/app/actions/session";
import { AnimatedList } from "@/components/ui/animated-list";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { FRAMEWORK_TAG_OPTIONS, PILLAR_LABELS } from "@/lib/scenarios";
import { cn } from "@/lib/utils";

type Draft = {
  id?: string;
  pillar: Pillar;
  criticalFunction: string;
  accountableOwner: string;
  oversightCommittee: string;
  existingPolicy: string;
  gapSeverity: number;
  frameworkTags: string[];
};

const emptyDraft = (): Draft => ({
  pillar: "ICT_RISK_MANAGEMENT",
  criticalFunction: "",
  accountableOwner: "",
  oversightCommittee: "",
  existingPolicy: "",
  gapSeverity: 3,
  frameworkTags: [],
});

export function Day1Mapper({
  code,
  mappings,
}: {
  code: string;
  mappings: PillarMapping[];
}) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(mappings);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [editingId, setEditingId] = useState<string | null>(null);

  function loadEdit(m: PillarMapping) {
    setEditingId(m.id);
    setDraft({
      id: m.id,
      pillar: m.pillar,
      criticalFunction: m.criticalFunction,
      accountableOwner: m.accountableOwner,
      oversightCommittee: m.oversightCommittee,
      existingPolicy: m.existingPolicy,
      gapSeverity: m.gapSeverity,
      frameworkTags: m.frameworkTags,
    });
  }

  function save() {
    startTransition(async () => {
      try {
        if (editingId) {
          setOptimistic((prev) =>
            prev.map((m) =>
              m.id === editingId
                ? {
                    ...m,
                    ...draft,
                    gapSeverity: draft.gapSeverity,
                    frameworkTags: draft.frameworkTags,
                  }
                : m
            )
          );
        }
        await upsertPillarMapping({ code, ...draft, id: editingId ?? undefined });
        toast.success(editingId ? "Mapping updated" : "Mapping added");
        setDraft(emptyDraft());
        setEditingId(null);
      } catch {
        toast.error("Save failed");
      }
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      try {
        setOptimistic((prev) => prev.filter((m) => m.id !== id));
        await deletePillarMapping({ code, id });
        toast.success("Mapping removed");
      } catch {
        toast.error("Delete failed");
      }
    });
  }

  const highGaps = optimistic
    .filter((m) => m.gapSeverity >= 4)
    .sort((a, b) => b.gapSeverity - a.gapSeverity);

  const formPanel = (
    <div className="flex h-fit flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <h2 className="font-semibold">
        {editingId ? "Edit mapping" : "Add mapping"}
      </h2>
      <div className="flex flex-col gap-2">
        <Label>Pillar</Label>
        <Select
          value={draft.pillar}
          onValueChange={(v) =>
            setDraft((d) => ({ ...d, pillar: v as Pillar }))
          }
        >
          <SelectTrigger className="w-full min-w-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PILLAR_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Critical function</Label>
        <Input
          value={draft.criticalFunction}
          onChange={(e) =>
            setDraft((d) => ({ ...d, criticalFunction: e.target.value }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Accountable owner</Label>
        <Input
          value={draft.accountableOwner}
          onChange={(e) =>
            setDraft((d) => ({ ...d, accountableOwner: e.target.value }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Oversight committee</Label>
        <Input
          value={draft.oversightCommittee}
          onChange={(e) =>
            setDraft((d) => ({ ...d, oversightCommittee: e.target.value }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Existing policy</Label>
        <Textarea
          value={draft.existingPolicy}
          onChange={(e) =>
            setDraft((d) => ({ ...d, existingPolicy: e.target.value }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Gap severity (1–5)</Label>
        <Input
          type="number"
          min={1}
          max={5}
          value={draft.gapSeverity}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              gapSeverity: Number(e.target.value) || 1,
            }))
          }
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Framework reuse tags</Label>
        <div className="flex flex-col gap-2">
          {FRAMEWORK_TAG_OPTIONS.map((tag) => {
            const checked = draft.frameworkTags.includes(tag);
            return (
              <label key={tag} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={checked}
                  onCheckedChange={(v) =>
                    setDraft((d) => ({
                      ...d,
                      frameworkTags: v
                        ? [...d.frameworkTags, tag]
                        : d.frameworkTags.filter((t) => t !== tag),
                    }))
                  }
                />
                {tag}
              </label>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={save} disabled={pending}>
          {editingId ? (
            <Save data-icon="inline-start" />
          ) : (
            <Plus data-icon="inline-start" />
          )}
          {editingId ? "Update" : "Add"}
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
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Day 1 · Pillar &amp; RACI Mapper
          </h1>
          <p className="text-sm text-muted-foreground">
            Map pillars to critical functions, owners, committees and gap severity.
          </p>
        </div>
        <a
          href={`/api/sessions/${code}/export?format=csv&scope=pillars`}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "w-full shrink-0 sm:w-auto"
          )}
        >
          <Download data-icon="inline-start" />
          <span className="sm:hidden">Export CSV</span>
          <span className="hidden sm:inline">Export CSV for Day 5 remediation</span>
        </a>
      </div>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)]">
        {/* Mobile: stacked cards */}
        <div className="flex min-w-0 flex-col gap-3 md:hidden">
          {optimistic.map((m) => (
            <div
              key={m.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium">
                    {PILLAR_LABELS[m.pillar] ?? m.pillar}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {m.criticalFunction}
                  </p>
                </div>
                <Badge
                  variant={m.gapSeverity >= 4 ? "destructive" : "secondary"}
                  className="shrink-0"
                >
                  Gap {m.gapSeverity}
                </Badge>
              </div>
              <dl className="grid gap-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Owner</dt>
                  <dd>{m.accountableOwner}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Committee</dt>
                  <dd className="break-words">{m.oversightCommittee}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Policy</dt>
                  <dd className="break-words">{m.existingPolicy}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-1">
                {m.frameworkTags.map((t) => (
                  <Badge key={t} variant="outline">
                    {t}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => loadEdit(m)}
                  disabled={pending}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => remove(m.id)}
                  disabled={pending}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop/tablet: full-width table */}
        <div className="hidden min-w-0 rounded-xl border border-border md:block">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[14%]">Pillar</TableHead>
                <TableHead className="w-[22%]">Function</TableHead>
                <TableHead className="w-[10%]">Owner</TableHead>
                <TableHead className="w-[16%]">Committee</TableHead>
                <TableHead className="w-[6%]">Gap</TableHead>
                <TableHead className="w-[18%]">Tags</TableHead>
                <TableHead className="w-[14%]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {optimistic.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="align-top font-medium whitespace-normal">
                    {PILLAR_LABELS[m.pillar] ?? m.pillar}
                  </TableCell>
                  <TableCell className="align-top whitespace-normal break-words">
                    {m.criticalFunction}
                  </TableCell>
                  <TableCell className="align-top whitespace-normal">
                    {m.accountableOwner}
                  </TableCell>
                  <TableCell className="align-top whitespace-normal break-words">
                    {m.oversightCommittee}
                  </TableCell>
                  <TableCell className="align-top">
                    <Badge
                      variant={m.gapSeverity >= 4 ? "destructive" : "secondary"}
                    >
                      {m.gapSeverity}
                    </Badge>
                  </TableCell>
                  <TableCell className="align-top whitespace-normal">
                    <div className="flex flex-wrap gap-1">
                      {m.frameworkTags.map((t) => (
                        <Badge key={t} variant="outline">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="align-top">
                    <div className="flex flex-wrap gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => loadEdit(m)}
                        disabled={pending}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => remove(m.id)}
                        disabled={pending}
                      >
                        Del
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {formPanel}
      </div>

      <div className="min-w-0 rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 font-semibold">High-severity gaps (≥4)</h2>
        <AnimatedList className="w-full gap-2" delay={400}>
          {highGaps.map((m) => (
            <div
              key={m.id}
              className="flex w-full min-w-0 items-start justify-between gap-3 rounded-lg border border-border bg-background-50/40 px-3 py-2"
            >
              <span className="min-w-0 flex-1 text-sm break-words">
                {PILLAR_LABELS[m.pillar]} — {m.criticalFunction}
              </span>
              <Badge variant="destructive" className="shrink-0">
                {m.gapSeverity}
              </Badge>
            </div>
          ))}
        </AnimatedList>
        {highGaps.length === 0 ? (
          <p className="text-sm text-muted-foreground">No high-severity gaps yet.</p>
        ) : null}
      </div>
    </div>
  );
}
