import type { ClassificationOutcome } from "@prisma/client";
import type { CriterionScores } from "@/lib/classify-incident";

export type ReportDrafts = {
  initial: string;
  intermediate: string;
  final: string;
};

type DraftInput = {
  sessionName: string;
  sessionCode: string;
  scenarioTitle: string;
  injectNarrative: string;
  scores: CriterionScores;
  outcome: ClassificationOutcome;
  rationale: string[];
};

const outcomeLabel: Record<ClassificationOutcome, string> = {
  NON_MAJOR: "Non-major ICT-related incident",
  BORDERLINE_REVIEW: "Borderline — internal review before authority notification",
  MAJOR: "Major ICT-related incident",
};

function scoreBlock(scores: CriterionScores) {
  return [
    `- Clients / counterparts affected: ${scores.clientsAffected}/5`,
    `- Duration: ${scores.duration}/5`,
    `- Geographical spread: ${scores.geoSpread}/5`,
    `- Data losses: ${scores.dataLoss}/5`,
    `- Criticality of services: ${scores.criticality}/5`,
    `- Economic impact: ${scores.economicImpact}/5`,
  ].join("\n");
}

export function generateReportDrafts(input: DraftInput): ReportDrafts {
  const stamp = new Date().toISOString();
  const header = `${input.sessionName} (${input.sessionCode}) — ${input.scenarioTitle}`;

  const initial = [
    `INITIAL NOTIFICATION — Competent Authority`,
    `Generated: ${stamp}`,
    `Cohort / Entity context: ${header}`,
    ``,
    `Classification (training engine): ${outcomeLabel[input.outcome]}`,
    ``,
    `Incident summary (inject):`,
    input.injectNarrative,
    ``,
    `Preliminary classification criteria (1–5 scale):`,
    scoreBlock(input.scores),
    ``,
    `Immediate actions underway:`,
    `- Incident logged and triage opened`,
    `- ICT third-party contacted for confirmation`,
    `- Crisis communications / legal coordination initiated`,
    `- Client alert decision pending classification confirmation`,
    ``,
    `Disclaimer: Training draft only — not legal advice or a filed regulatory submission.`,
  ].join("\n");

  const intermediate = [
    `INTERMEDIATE REPORT — Competent Authority`,
    `Generated: ${stamp}`,
    `Cohort / Entity context: ${header}`,
    ``,
    `Updated classification: ${outcomeLabel[input.outcome]}`,
    ``,
    `Progress since initial notification:`,
    `- Root-cause analysis in progress`,
    `- Service restoration / workaround status to be confirmed by ops`,
    `- Data integrity checks ongoing where data-loss criterion is elevated`,
    `- Vendor delayed-confirmation risk tracked in timeline`,
    ``,
    `Criteria snapshot:`,
    scoreBlock(input.scores),
    ``,
    `Rationale log:`,
    ...input.rationale.map((r) => `- ${r}`),
    ``,
    `Next update: Final report after closure / lessons learned.`,
    ``,
    `Disclaimer: Training draft only — not legal advice or a filed regulatory submission.`,
  ].join("\n");

  const final = [
    `FINAL REPORT — Competent Authority`,
    `Generated: ${stamp}`,
    `Cohort / Entity context: ${header}`,
    ``,
    `Final classification: ${outcomeLabel[input.outcome]}`,
    ``,
    `Closure summary:`,
    `- Incident lifecycle: detection → logging → triage → escalation → RCA → closure (simulated)`,
    `- Client / counterpart notifications: as required by classification and crisis plan`,
    `- Voluntary cyber-threat notice: consider if threat indicators are shareable`,
    `- Post-incident review scheduled for management body`,
    ``,
    `Final criteria:`,
    scoreBlock(input.scores),
    ``,
    `Engine rationale:`,
    ...input.rationale.map((r) => `- ${r}`),
    ``,
    `Evidence pack: attach RoI excerpts, vendor notices, timeline, and test results as applicable.`,
    ``,
    `Disclaimer: Training draft only — not legal advice or a filed regulatory submission.`,
  ].join("\n");

  return { initial, intermediate, final };
}
