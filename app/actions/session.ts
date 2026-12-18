"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { classifyIncident } from "@/lib/classify-incident";
import { generateReportDrafts } from "@/lib/report-drafts";
import { getScenario } from "@/lib/scenarios";
import { requireSessionId } from "@/lib/session";
import {
  deleteByIdSchema,
  selectScenarioSchema,
  updateActiveDaySchema,
  updateIncidentScoresSchema,
  updateSessionKpisSchema,
  upsertPillarMappingSchema,
  upsertVendorSchema,
} from "@/lib/validators";

function revalidateSession(code: string) {
  const c = code.toUpperCase();
  revalidatePath(`/sessions/${c}`);
  revalidatePath(`/sessions/${c}/day-1`);
  revalidatePath(`/sessions/${c}/day-3`);
  revalidatePath(`/sessions/${c}/day-4`);
}

export async function updateActiveDay(input: unknown) {
  const data = updateActiveDaySchema.parse(input);
  const session = await requireSessionId(data.code);
  await prisma.cohortSession.update({
    where: { id: session.id },
    data: { activeDay: data.activeDay },
  });
  revalidateSession(session.code);
  return { ok: true as const };
}

export async function upsertPillarMapping(input: unknown) {
  const data = upsertPillarMappingSchema.parse(input);
  const session = await requireSessionId(data.code);

  if (data.id) {
    await prisma.pillarMapping.update({
      where: { id: data.id },
      data: {
        pillar: data.pillar,
        criticalFunction: data.criticalFunction,
        accountableOwner: data.accountableOwner,
        oversightCommittee: data.oversightCommittee,
        existingPolicy: data.existingPolicy,
        gapSeverity: data.gapSeverity,
        frameworkTags: data.frameworkTags,
      },
    });
  } else {
    await prisma.pillarMapping.create({
      data: {
        sessionId: session.id,
        pillar: data.pillar,
        criticalFunction: data.criticalFunction,
        accountableOwner: data.accountableOwner,
        oversightCommittee: data.oversightCommittee,
        existingPolicy: data.existingPolicy,
        gapSeverity: data.gapSeverity,
        frameworkTags: data.frameworkTags,
      },
    });
  }

  revalidateSession(session.code);
  return { ok: true as const };
}

export async function deletePillarMapping(input: unknown) {
  const data = deleteByIdSchema.parse(input);
  const session = await requireSessionId(data.code);
  await prisma.pillarMapping.delete({ where: { id: data.id } });
  revalidateSession(session.code);
  return { ok: true as const };
}

export async function updateIncidentScores(input: unknown) {
  const data = updateIncidentScoresSchema.parse(input);
  const session = await requireSessionId(data.code);
  const scores = {
    clientsAffected: data.clientsAffected,
    duration: data.duration,
    geoSpread: data.geoSpread,
    dataLoss: data.dataLoss,
    criticality: data.criticality,
    economicImpact: data.economicImpact,
  };
  const classification = classifyIncident(scores);
  const incident = await prisma.incidentSimulation.findFirst({
    where: { id: data.incidentId, sessionId: session.id },
  });
  if (!incident) throw new Error("Incident not found");

  const drafts = generateReportDrafts({
    sessionName: session.name,
    sessionCode: session.code,
    scenarioTitle: incident.scenarioTitle,
    injectNarrative: incident.injectNarrative,
    scores,
    outcome: classification.outcome,
    rationale: classification.rationale,
  });

  await prisma.incidentSimulation.update({
    where: { id: incident.id },
    data: {
      ...scores,
      outcome: classification.outcome,
      rationaleLog: classification.rationale,
      reportDrafts: drafts,
    },
  });

  revalidateSession(session.code);
  return {
    ok: true as const,
    outcome: classification.outcome,
    rationale: classification.rationale,
    reportDrafts: drafts,
  };
}

export async function selectScenario(input: unknown) {
  const data = selectScenarioSchema.parse(input);
  const session = await requireSessionId(data.code);
  const scenario = getScenario(data.scenarioKey);
  const classification = classifyIncident(scenario.defaults);
  const drafts = generateReportDrafts({
    sessionName: session.name,
    sessionCode: session.code,
    scenarioTitle: scenario.title,
    injectNarrative: scenario.narrative,
    scores: scenario.defaults,
    outcome: classification.outcome,
    rationale: classification.rationale,
  });

  await prisma.incidentSimulation.update({
    where: { id: data.incidentId },
    data: {
      scenarioKey: scenario.key,
      scenarioTitle: scenario.title,
      injectNarrative: scenario.narrative,
      ...scenario.defaults,
      outcome: classification.outcome,
      rationaleLog: classification.rationale,
      reportDrafts: drafts,
    },
  });

  revalidateSession(session.code);
  return { ok: true as const };
}

export async function upsertVendor(input: unknown) {
  const data = upsertVendorSchema.parse(input);
  const session = await requireSessionId(data.code);
  const payload = {
    contractId: data.contractId,
    vendorLegalName: data.vendorLegalName,
    isCriticalFunction: data.isCriticalFunction,
    hostingRegion: data.hostingRegion,
    subProcessorCount: data.subProcessorCount,
    auditRights: data.auditRights,
    exitAssistance: data.exitAssistance,
    incidentNotice: data.incidentNotice,
    exitPlanTested: data.exitPlanTested,
    exitWindowDays: data.exitWindowDays,
  };

  if (data.id) {
    await prisma.vendorRecord.update({ where: { id: data.id }, data: payload });
  } else {
    await prisma.vendorRecord.create({
      data: { sessionId: session.id, ...payload },
    });
  }

  revalidateSession(session.code);
  return { ok: true as const };
}

export async function deleteVendor(input: unknown) {
  const data = deleteByIdSchema.parse(input);
  const session = await requireSessionId(data.code);
  await prisma.vendorRecord.delete({ where: { id: data.id } });
  revalidateSession(session.code);
  return { ok: true as const };
}

export async function updateSessionKpis(input: unknown) {
  const data = updateSessionKpisSchema.parse(input);
  const session = await requireSessionId(data.code);
  const { code: _code, ...rest } = data;
  await prisma.cohortSession.update({
    where: { id: session.id },
    data: rest,
  });
  revalidateSession(session.code);
  return { ok: true as const };
}
