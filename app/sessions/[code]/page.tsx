import Link from "next/link";
import { Download } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DaySwitcher } from "@/components/sessions/day-switcher";
import { KpiStrip } from "@/components/sessions/kpi-strip";
import { ModuleLinks } from "@/components/sessions/module-links";
import { BlurFade } from "@/components/ui/blur-fade";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BorderBeam } from "@/components/ui/border-beam";
import { getSessionByCode } from "@/lib/session";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ code: string }> };

export default async function SessionLobbyPage({ params }: Props) {
  const { code } = await params;
  const session = await getSessionByCode(code);

  return (
    <AppShell sessionCode={session.code} activeDay={session.activeDay}>
      <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
        <BlurFade>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {session.name}
              </h1>
              <p className="text-muted-foreground">
                Trainer lobby &amp; executive KPI dashboard
              </p>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <Link
                href={`/api/sessions/${session.code}/export?format=json`}
                className={cn(buttonVariants(), "flex-1 sm:flex-none")}
              >
                <Download data-icon="inline-start" />
                Export JSON
              </Link>
              <Link
                href={`/api/sessions/${session.code}/export?format=csv`}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "flex-1 sm:flex-none"
                )}
              >
                <Download data-icon="inline-start" />
                Export CSV
              </Link>
            </div>
          </div>
        </BlurFade>

        <BlurFade delay={0.05}>
          <Card className="relative overflow-hidden">
            <BorderBeam
              size={120}
              duration={10}
              colorFrom="var(--primary-500)"
              colorTo="var(--accent-500)"
            />
            <CardHeader>
              <CardTitle className="text-base">Active workshop day</CardTitle>
            </CardHeader>
            <CardContent>
              <DaySwitcher code={session.code} activeDay={session.activeDay} />
            </CardContent>
          </Card>
        </BlurFade>

        <BlurFade delay={0.1}>
          <KpiStrip
            items={[
              {
                label: "RTO/RPO adherence",
                value: Math.round(session.rtoRpoAdherencePct),
                suffix: "%",
                emphasize: true,
              },
              {
                label: "Clean-room restore pass",
                value: Math.round(session.cleanRoomRestorePassPct),
                suffix: "%",
              },
              {
                label: "Notification SLA hit",
                value: Math.round(session.notificationSlaHitPct),
                suffix: "%",
              },
              {
                label: "RoI completeness",
                value: Math.round(session.roiCompletenessPct),
                suffix: "%",
              },
              {
                label: "Overdue high-risk gaps",
                value: session.overdueHighRiskGaps,
              },
            ]}
          />
        </BlurFade>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Modules</h2>
          <ModuleLinks code={session.code} />
        </section>
      </div>
    </AppShell>
  );
}
