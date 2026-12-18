import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  buildEvidencePack,
  evidencePackToCsv,
  pillarMappingsToCsv,
} from "@/lib/export";

type Params = { params: Promise<{ code: string }> };

export async function GET(request: Request, { params }: Params) {
  const { code } = await params;
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "json";
  const scope = searchParams.get("scope") ?? "all";

  const session = await prisma.cohortSession.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      pillarMappings: { orderBy: { pillar: "asc" } },
      incidents: true,
      vendors: { orderBy: { contractId: "asc" } },
    },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const { pillarMappings, incidents, vendors, ...sessionFields } = session;
  const pack = buildEvidencePack({
    session: sessionFields,
    pillarMappings,
    incidents,
    vendors,
  });

  if (format === "csv") {
    const body =
      scope === "pillars"
        ? pillarMappingsToCsv(pillarMappings)
        : evidencePackToCsv(pack);
    return new NextResponse(body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${session.code}-${scope === "pillars" ? "pillars" : "evidence"}.csv"`,
      },
    });
  }

  return NextResponse.json(pack, {
    headers: {
      "Content-Disposition": `attachment; filename="${session.code}-evidence.json"`,
    },
  });
}
