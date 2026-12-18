import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

export async function getSessionByCode(code: string) {
  const session = await prisma.cohortSession.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      pillarMappings: { orderBy: { pillar: "asc" } },
      incidents: { orderBy: { updatedAt: "desc" } },
      vendors: { orderBy: { contractId: "asc" } },
    },
  });
  if (!session) notFound();
  return session;
}

export async function requireSessionId(code: string) {
  const session = await prisma.cohortSession.findUnique({
    where: { code: code.toUpperCase() },
    select: { id: true, code: true, name: true },
  });
  if (!session) throw new Error("Session not found");
  return session;
}
