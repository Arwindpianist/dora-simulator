-- CreateEnum
CREATE TYPE "ActiveDay" AS ENUM ('DAY_1', 'DAY_3', 'DAY_4');

-- CreateEnum
CREATE TYPE "Pillar" AS ENUM ('ICT_RISK_MANAGEMENT', 'INCIDENT_REPORTING', 'RESILIENCE_TESTING', 'THIRD_PARTY_RISK', 'INFORMATION_SHARING');

-- CreateEnum
CREATE TYPE "ClassificationOutcome" AS ENUM ('NON_MAJOR', 'BORDERLINE_REVIEW', 'MAJOR');

-- CreateTable
CREATE TABLE "CohortSession" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "activeDay" "ActiveDay" NOT NULL DEFAULT 'DAY_1',
    "rtoRpoAdherencePct" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cleanRoomRestorePassPct" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "notificationSlaHitPct" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "roiCompletenessPct" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "overdueHighRiskGaps" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CohortSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PillarMapping" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "pillar" "Pillar" NOT NULL,
    "criticalFunction" TEXT NOT NULL,
    "accountableOwner" TEXT NOT NULL,
    "oversightCommittee" TEXT NOT NULL,
    "existingPolicy" TEXT NOT NULL,
    "gapSeverity" INTEGER NOT NULL,
    "frameworkTags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PillarMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IncidentSimulation" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "scenarioKey" TEXT NOT NULL,
    "scenarioTitle" TEXT NOT NULL,
    "injectNarrative" TEXT NOT NULL,
    "clientsAffected" INTEGER NOT NULL DEFAULT 1,
    "duration" INTEGER NOT NULL DEFAULT 1,
    "geoSpread" INTEGER NOT NULL DEFAULT 1,
    "dataLoss" INTEGER NOT NULL DEFAULT 1,
    "criticality" INTEGER NOT NULL DEFAULT 1,
    "economicImpact" INTEGER NOT NULL DEFAULT 1,
    "outcome" "ClassificationOutcome" NOT NULL DEFAULT 'NON_MAJOR',
    "rationaleLog" JSONB NOT NULL DEFAULT '[]',
    "reportDrafts" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IncidentSimulation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VendorRecord" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "vendorLegalName" TEXT NOT NULL,
    "isCriticalFunction" BOOLEAN NOT NULL DEFAULT false,
    "hostingRegion" TEXT NOT NULL,
    "subProcessorCount" INTEGER NOT NULL DEFAULT 0,
    "auditRights" BOOLEAN NOT NULL DEFAULT false,
    "exitAssistance" BOOLEAN NOT NULL DEFAULT false,
    "incidentNotice" BOOLEAN NOT NULL DEFAULT false,
    "exitPlanTested" BOOLEAN NOT NULL DEFAULT false,
    "exitWindowDays" INTEGER NOT NULL DEFAULT 90,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VendorRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CohortSession_code_key" ON "CohortSession"("code");

-- CreateIndex
CREATE INDEX "PillarMapping_sessionId_idx" ON "PillarMapping"("sessionId");

-- CreateIndex
CREATE INDEX "IncidentSimulation_sessionId_idx" ON "IncidentSimulation"("sessionId");

-- CreateIndex
CREATE INDEX "VendorRecord_sessionId_idx" ON "VendorRecord"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "VendorRecord_sessionId_contractId_key" ON "VendorRecord"("sessionId", "contractId");

-- AddForeignKey
ALTER TABLE "PillarMapping" ADD CONSTRAINT "PillarMapping_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "CohortSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IncidentSimulation" ADD CONSTRAINT "IncidentSimulation_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "CohortSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorRecord" ADD CONSTRAINT "VendorRecord_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "CohortSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
