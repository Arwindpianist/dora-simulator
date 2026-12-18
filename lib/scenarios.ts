export type ScenarioDef = {
  key: string;
  title: string;
  narrative: string;
  defaults: {
    clientsAffected: number;
    duration: number;
    geoSpread: number;
    dataLoss: number;
    criticality: number;
    economicImpact: number;
  };
};

export const SCENARIOS: ScenarioDef[] = [
  {
    key: "payment-gateway-outage",
    title: "Regional payment-gateway outage",
    narrative:
      "A regional payment gateway supporting card-not-present and A2A rails experiences cascading partial timeouts. Vendor confirmation is delayed beyond the internal escalation SLA. Payment initiation succeeds intermittently while settlement acknowledgements are missing, raising a potential data-integrity risk on reconciliation files. Clients in two member states report failed checkouts; critical payment initiation services are degraded.",
    defaults: {
      clientsAffected: 4,
      duration: 3,
      geoSpread: 3,
      dataLoss: 3,
      criticality: 5,
      economicImpact: 4,
    },
  },
  {
    key: "core-banking-batch-delay",
    title: "Core banking overnight batch delay",
    narrative:
      "Overnight batch processing for core banking ledgers overruns the RTO window after a failed change. Customer statements are delayed; no confirmed data corruption yet. Impact currently limited to one jurisdiction with moderate economic exposure.",
    defaults: {
      clientsAffected: 3,
      duration: 2,
      geoSpread: 2,
      dataLoss: 1,
      criticality: 4,
      economicImpact: 2,
    },
  },
  {
    key: "identity-provider-degradation",
    title: "Workforce identity provider degradation",
    narrative:
      "Workforce SSO/MFA provider shows elevated error rates. Privileged access to ICT admin consoles is intermittent. External clients are largely unaffected so far; internal recovery operations are slowed.",
    defaults: {
      clientsAffected: 1,
      duration: 2,
      geoSpread: 1,
      dataLoss: 1,
      criticality: 3,
      economicImpact: 2,
    },
  },
];

export function getScenario(key: string) {
  return SCENARIOS.find((s) => s.key === key) ?? SCENARIOS[0];
}

export const PILLAR_LABELS: Record<string, string> = {
  ICT_RISK_MANAGEMENT: "ICT Risk Management",
  INCIDENT_REPORTING: "Incident Reporting",
  RESILIENCE_TESTING: "Resilience Testing",
  THIRD_PARTY_RISK: "Third-Party Risk",
  INFORMATION_SHARING: "Information Sharing",
};

export const FRAMEWORK_TAG_OPTIONS = ["BNM RMiT", "ISO 27001", "NIS2"] as const;
