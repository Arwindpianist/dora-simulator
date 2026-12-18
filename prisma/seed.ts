import {
  ActiveDay,
  ClassificationOutcome,
  Pillar,
  PrismaClient,
} from "@prisma/client";
import { classifyIncident } from "../lib/classify-incident";
import { generateReportDrafts } from "../lib/report-drafts";
import { getScenario } from "../lib/scenarios";

const prisma = new PrismaClient();

async function main() {
  const code = "DORA-KL-01";

  await prisma.vendorRecord.deleteMany({ where: { session: { code } } });
  await prisma.incidentSimulation.deleteMany({ where: { session: { code } } });
  await prisma.pillarMapping.deleteMany({ where: { session: { code } } });
  await prisma.cohortSession.deleteMany({ where: { code } });

  const session = await prisma.cohortSession.create({
    data: {
      code,
      name: "Kuala Lumpur Executive Cohort",
      activeDay: ActiveDay.DAY_1,
      rtoRpoAdherencePct: 78,
      cleanRoomRestorePassPct: 64,
      notificationSlaHitPct: 82,
      roiCompletenessPct: 71,
      overdueHighRiskGaps: 2,
    },
  });

  await prisma.pillarMapping.createMany({
    data: [
      {
        sessionId: session.id,
        pillar: Pillar.ICT_RISK_MANAGEMENT,
        criticalFunction: "ICT risk appetite & disruption tolerance",
        accountableOwner: "CRO",
        oversightCommittee: "Board Risk Committee",
        existingPolicy: "Enterprise Risk Management Policy v4",
        gapSeverity: 3,
        frameworkTags: ["BNM RMiT", "ISO 27001"],
      },
      {
        sessionId: session.id,
        pillar: Pillar.INCIDENT_REPORTING,
        criticalFunction: "Major ICT incident classification & authority reporting",
        accountableOwner: "CISO",
        oversightCommittee: "Operational Resilience Forum",
        existingPolicy: "Incident Management SOP — partial DORA mapping",
        gapSeverity: 4,
        frameworkTags: ["NIS2", "ISO 27001"],
      },
      {
        sessionId: session.id,
        pillar: Pillar.RESILIENCE_TESTING,
        criticalFunction: "Scenario-based & TLPT programme ownership",
        accountableOwner: "Head of Resilience",
        oversightCommittee: "Technology Risk Committee",
        existingPolicy: "BCM / DR Test Calendar",
        gapSeverity: 4,
        frameworkTags: ["BNM RMiT"],
      },
      {
        sessionId: session.id,
        pillar: Pillar.THIRD_PARTY_RISK,
        criticalFunction: "Critical ICT third-party oversight & RoI",
        accountableOwner: "Head of Outsourcing",
        oversightCommittee: "Vendor Risk Committee",
        existingPolicy: "Outsourcing Policy — Article 30 gaps open",
        gapSeverity: 5,
        frameworkTags: ["BNM RMiT", "NIS2"],
      },
      {
        sessionId: session.id,
        pillar: Pillar.INFORMATION_SHARING,
        criticalFunction: "Cyber threat information sharing arrangements",
        accountableOwner: "CISO",
        oversightCommittee: "Information Security Steering",
        existingPolicy: "Threat intel MoU draft",
        gapSeverity: 2,
        frameworkTags: ["ISO 27001"],
      },
    ],
  });

  const scenario = getScenario("payment-gateway-outage");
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

  await prisma.incidentSimulation.create({
    data: {
      sessionId: session.id,
      scenarioKey: scenario.key,
      scenarioTitle: scenario.title,
      injectNarrative: scenario.narrative,
      ...scenario.defaults,
      outcome: classification.outcome as ClassificationOutcome,
      rationaleLog: classification.rationale,
      reportDrafts: drafts,
    },
  });

  await prisma.vendorRecord.createMany({
    data: [
      {
        sessionId: session.id,
        contractId: "CTR-CLOUD-001",
        vendorLegalName: "Nimbus Finance Cloud EU B.V.",
        isCriticalFunction: true,
        hostingRegion: "eu-central-1",
        subProcessorCount: 7,
        auditRights: true,
        exitAssistance: true,
        incidentNotice: true,
        exitPlanTested: false,
        exitWindowDays: 90,
      },
      {
        sessionId: session.id,
        contractId: "CTR-MSP-014",
        vendorLegalName: "Peninsula Managed Services Sdn Bhd",
        isCriticalFunction: true,
        hostingRegion: "ap-southeast-1",
        subProcessorCount: 4,
        auditRights: true,
        exitAssistance: false,
        incidentNotice: true,
        exitPlanTested: false,
        exitWindowDays: 120,
      },
      {
        sessionId: session.id,
        contractId: "CTR-SAAS-088",
        vendorLegalName: "Deskflow Collaboration Ltd",
        isCriticalFunction: false,
        hostingRegion: "eu-west-1",
        subProcessorCount: 2,
        auditRights: false,
        exitAssistance: false,
        incidentNotice: false,
        exitPlanTested: false,
        exitWindowDays: 60,
      },
    ],
  });

  console.log(`Seeded cohort session ${code}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
