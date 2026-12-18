import { z } from "zod";

export const activeDaySchema = z.enum(["DAY_1", "DAY_3", "DAY_4"]);

export const pillarSchema = z.enum([
  "ICT_RISK_MANAGEMENT",
  "INCIDENT_REPORTING",
  "RESILIENCE_TESTING",
  "THIRD_PARTY_RISK",
  "INFORMATION_SHARING",
]);

export const scoreSchema = z.number().int().min(1).max(5);

export const updateActiveDaySchema = z.object({
  code: z.string().min(1),
  activeDay: activeDaySchema,
});

export const upsertPillarMappingSchema = z.object({
  code: z.string().min(1),
  id: z.string().optional(),
  pillar: pillarSchema,
  criticalFunction: z.string().min(1),
  accountableOwner: z.string().min(1),
  oversightCommittee: z.string().min(1),
  existingPolicy: z.string().min(1),
  gapSeverity: scoreSchema,
  frameworkTags: z.array(z.string()).default([]),
});

export const deleteByIdSchema = z.object({
  code: z.string().min(1),
  id: z.string().min(1),
});

export const updateIncidentScoresSchema = z.object({
  code: z.string().min(1),
  incidentId: z.string().min(1),
  clientsAffected: scoreSchema,
  duration: scoreSchema,
  geoSpread: scoreSchema,
  dataLoss: scoreSchema,
  criticality: scoreSchema,
  economicImpact: scoreSchema,
});

export const selectScenarioSchema = z.object({
  code: z.string().min(1),
  incidentId: z.string().min(1),
  scenarioKey: z.string().min(1),
});

export const upsertVendorSchema = z.object({
  code: z.string().min(1),
  id: z.string().optional(),
  contractId: z.string().min(1),
  vendorLegalName: z.string().min(1),
  isCriticalFunction: z.boolean(),
  hostingRegion: z.string().min(1),
  subProcessorCount: z.number().int().min(0),
  auditRights: z.boolean(),
  exitAssistance: z.boolean(),
  incidentNotice: z.boolean(),
  exitPlanTested: z.boolean(),
  exitWindowDays: z.number().int().min(1).max(365),
});

export const updateSessionKpisSchema = z.object({
  code: z.string().min(1),
  rtoRpoAdherencePct: z.number().min(0).max(100).optional(),
  cleanRoomRestorePassPct: z.number().min(0).max(100).optional(),
  notificationSlaHitPct: z.number().min(0).max(100).optional(),
  roiCompletenessPct: z.number().min(0).max(100).optional(),
  overdueHighRiskGaps: z.number().int().min(0).optional(),
});
