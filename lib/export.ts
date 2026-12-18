import type {
  CohortSession,
  IncidentSimulation,
  PillarMapping,
  VendorRecord,
} from "@prisma/client";
import { exitReadinessScore, article30Completeness } from "@/lib/kpi";

export type EvidencePack = {
  exportedAt: string;
  session: CohortSession;
  pillarMappings: PillarMapping[];
  incidents: IncidentSimulation[];
  vendors: Array<VendorRecord & { exitReadinessScore: number; article30Pct: number }>;
};

export function buildEvidencePack(input: {
  session: CohortSession;
  pillarMappings: PillarMapping[];
  incidents: IncidentSimulation[];
  vendors: VendorRecord[];
}): EvidencePack {
  return {
    exportedAt: new Date().toISOString(),
    session: input.session,
    pillarMappings: input.pillarMappings,
    incidents: input.incidents,
    vendors: input.vendors.map((v) => ({
      ...v,
      exitReadinessScore: exitReadinessScore(v),
      article30Pct: article30Completeness(v),
    })),
  };
}

function csvEscape(value: unknown) {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function pillarMappingsToCsv(mappings: PillarMapping[]) {
  const header = [
    "pillar",
    "criticalFunction",
    "accountableOwner",
    "oversightCommittee",
    "existingPolicy",
    "gapSeverity",
    "frameworkTags",
  ];
  const rows = mappings.map((m) =>
    [
      m.pillar,
      m.criticalFunction,
      m.accountableOwner,
      m.oversightCommittee,
      m.existingPolicy,
      m.gapSeverity,
      m.frameworkTags.join("|"),
    ]
      .map(csvEscape)
      .join(",")
  );
  return [header.join(","), ...rows].join("\n");
}

export function vendorsToCsv(vendors: VendorRecord[]) {
  const header = [
    "contractId",
    "vendorLegalName",
    "isCriticalFunction",
    "hostingRegion",
    "subProcessorCount",
    "auditRights",
    "exitAssistance",
    "incidentNotice",
    "exitPlanTested",
    "exitWindowDays",
    "exitReadinessScore",
  ];
  const rows = vendors.map((v) =>
    [
      v.contractId,
      v.vendorLegalName,
      v.isCriticalFunction,
      v.hostingRegion,
      v.subProcessorCount,
      v.auditRights,
      v.exitAssistance,
      v.incidentNotice,
      v.exitPlanTested,
      v.exitWindowDays,
      exitReadinessScore(v),
    ]
      .map(csvEscape)
      .join(",")
  );
  return [header.join(","), ...rows].join("\n");
}

export function evidencePackToCsv(pack: EvidencePack) {
  const sections = [
    `# Session ${pack.session.code}`,
    `name,${csvEscape(pack.session.name)}`,
    `activeDay,${pack.session.activeDay}`,
    `exportedAt,${pack.exportedAt}`,
    "",
    "# Pillar Mappings",
    pillarMappingsToCsv(pack.pillarMappings),
    "",
    "# Vendors",
    vendorsToCsv(pack.vendors),
    "",
    "# Incidents",
    "scenarioKey,scenarioTitle,outcome,clientsAffected,duration,geoSpread,dataLoss,criticality,economicImpact",
    ...pack.incidents.map((i) =>
      [
        i.scenarioKey,
        i.scenarioTitle,
        i.outcome,
        i.clientsAffected,
        i.duration,
        i.geoSpread,
        i.dataLoss,
        i.criticality,
        i.economicImpact,
      ]
        .map(csvEscape)
        .join(",")
    ),
  ];
  return sections.join("\n");
}
