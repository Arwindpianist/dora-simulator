import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { HomeSessionForm } from "@/components/home-session-form";
import { BlurFade } from "@/components/ui/blur-fade";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Spotlight } from "@/components/ui/spotlight";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <AppShell>
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-16 sm:px-10">
        <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="var(--primary-500)" />
        <DotPattern
          className={cn(
            "opacity-40 [mask-image:radial-gradient(400px_circle_at_center,white,transparent)]"
          )}
        />
        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-start gap-6">
          <BlurFade delay={0.05}>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-secondary-500">
              Corporate cohort training
            </p>
          </BlurFade>
          <BlurFade delay={0.1}>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-text-950 sm:text-5xl">
              DORA Resilience Simulator
            </h1>
          </BlurFade>
          <BlurFade delay={0.15}>
            <p className="text-base text-muted-foreground sm:text-lg">
              Live workshop tooling for Days 1, 3 and 4 — pillar RACI mapping,
              major-incident classification, Register of Information and exit
              readiness for financial-entity cohorts.
            </p>
          </BlurFade>
          <BlurFade delay={0.2} className="w-full">
            <HomeSessionForm />
          </BlurFade>
          <BlurFade delay={0.25}>
            <p className="text-sm text-muted-foreground">
              Demo cohort:{" "}
              <Link
                href="/sessions/DORA-KL-01"
                className="font-mono text-primary-600 underline-offset-4 hover:underline dark:text-primary-500"
              >
                DORA-KL-01
              </Link>
            </p>
          </BlurFade>
        </div>
      </div>
    </AppShell>
  );
}
