import type {
  ClassificationOutcome,
  PillarMapping,
  VendorRecord,
} from "@prisma/client";

export type SessionKpis = {
  rtoRpoAdherencePct: number;
  cleanRoomRestorePassPct: number;
  notificationSlaHitPct: number;
  roiCompletenessPct: number;
  overdueHighRiskGaps: number;
};

export function exitReadinessScore(vendor: VendorRecord): number {
  let score = 0;
  if (vendor.auditRights) score += 20;
  if (vendor.exitAssistance) score += 20;
  if (vendor.incidentNotice) score += 20;
  if (vendor.exitPlanTested) score += 25;
  if (vendor.exitWindowDays > 0 && vendor.exitWindowDays <= 90) score += 15;
  else if (vendor.exitWindowDays > 90) score += 5;
  return Math.min(100, score);
}

export function article30Completeness(vendor: VendorRecord): number {
  const flags = [vendor.auditRights, vendor.exitAssistance, vendor.incidentNotice];
  return Math.round((flags.filter(Boolean).length / flags.length) * 100);
}

export function concentrationRisk(vendors: VendorRecord[]) {
  const critical = vendors.filter((v) => v.isCriticalFunction);
  const nthParty = critical.reduce((sum, v) => sum + v.subProcessorCount, 0);
  const maxSub = critical.reduce((max, v) => Math.max(max, v.subProcessorCount), 0);
  return {
    criticalVendorCount: critical.length,
    nthPartySubProcessors: nthParty,
    maxSubProcessorsOnCritical: maxSub,
  };
}

export function deriveSessionKpis(input: {
  mappings: Pick<PillarMapping, "gapSeverity">[];
  vendors: VendorRecord[];
  incidentOutcome?: ClassificationOutcome | null;
  overrides?: Partial<SessionKpis>;
}): SessionKpis {
  const { mappings, vendors, incidentOutcome, overrides } = input;

  const highGaps = mappings.filter((m) => m.gapSeverity >= 4).length;
  const avgSeverity =
    mappings.length === 0
      ? 0
      : mappings.reduce((s, m) => s + m.gapSeverity, 0) / mappings.length;

  const roiFieldsPerVendor = 5;
  const filled = vendors.reduce((acc, v) => {
    let n = 0;
    if (v.contractId) n++;
    if (v.vendorLegalName) n++;
    if (v.hostingRegion) n++;
    if (v.subProcessorCount >= 0) n++;
    if (v.exitWindowDays > 0) n++;
    return acc + n;
  }, 0);
  const roiCompletenessPct =
    vendors.length === 0
      ? 0
      : Math.round((filled / (vendors.length * roiFieldsPerVendor)) * 100);

  const exitScores = vendors.map(exitReadinessScore);
  const avgExit =
    exitScores.length === 0
      ? 0
      : exitScores.reduce((a, b) => a + b, 0) / exitScores.length;

  const articleAvg =
    vendors.length === 0
      ? 0
      : vendors.reduce((s, v) => s + article30Completeness(v), 0) / vendors.length;

  const base: SessionKpis = {
    rtoRpoAdherencePct: Math.max(0, Math.min(100, Math.round(100 - avgSeverity * 12))),
    cleanRoomRestorePassPct: Math.round(avgExit),
    notificationSlaHitPct: Math.round(
      incidentOutcome === "MAJOR"
        ? Math.min(100, articleAvg + 10)
        : Math.max(articleAvg, 70)
    ),
    roiCompletenessPct,
    overdueHighRiskGaps: highGaps,
  };

  return { ...base, ...overrides };
}
