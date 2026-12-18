import type { ClassificationOutcome } from "@prisma/client";

export type CriterionScores = {
  clientsAffected: number;
  duration: number;
  geoSpread: number;
  dataLoss: number;
  criticality: number;
  economicImpact: number;
};

export type ClassificationResult = {
  outcome: ClassificationOutcome;
  rationale: string[];
  mean: number;
};

function clampScore(n: number) {
  return Math.min(5, Math.max(1, Math.round(n)));
}

export function classifyIncident(raw: CriterionScores): ClassificationResult {
  const scores: CriterionScores = {
    clientsAffected: clampScore(raw.clientsAffected),
    duration: clampScore(raw.duration),
    geoSpread: clampScore(raw.geoSpread),
    dataLoss: clampScore(raw.dataLoss),
    criticality: clampScore(raw.criticality),
    economicImpact: clampScore(raw.economicImpact),
  };

  const values = Object.values(scores);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const rationale: string[] = [];

  const highCount = values.filter((v) => v >= 4).length;
  const anyMax = values.some((v) => v >= 5);

  if (scores.dataLoss >= 4 && scores.criticality >= 4) {
    rationale.push(
      "Guardrail: high data loss (≥4) combined with high service criticality (≥4) forces MAJOR classification."
    );
    return { outcome: "MAJOR", rationale, mean };
  }

  if (anyMax || mean >= 3.5) {
    if (anyMax) {
      rationale.push("At least one classification criterion scored at the maximum (5).");
    }
    if (mean >= 3.5) {
      rationale.push(`Mean criterion score is ${mean.toFixed(2)} (≥ 3.5 threshold).`);
    }
    rationale.push("Deterministic engine outcome: MAJOR ICT-related incident.");
    return { outcome: "MAJOR", rationale, mean };
  }

  if (mean >= 2.5 || highCount >= 2) {
    if (mean >= 2.5) {
      rationale.push(`Mean criterion score is ${mean.toFixed(2)} (borderline band 2.5–3.49).`);
    }
    if (highCount >= 2) {
      rationale.push(`${highCount} criteria scored ≥4 — near-miss / multi-factor concern.`);
    }
    rationale.push(
      "Deterministic engine outcome: BORDERLINE_REVIEW — escalate for management-body / control-function confirmation before authority reporting."
    );
    return { outcome: "BORDERLINE_REVIEW", rationale, mean };
  }

  rationale.push(`Mean criterion score is ${mean.toFixed(2)} (< 2.5).`);
  rationale.push("Deterministic engine outcome: NON_MAJOR — retain internal incident record and lessons-learned.");
  return { outcome: "NON_MAJOR", rationale, mean };
}
