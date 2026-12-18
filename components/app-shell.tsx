import Link from "next/link";
import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { ProjectorToggle } from "@/components/projector-toggle";
import { Badge } from "@/components/ui/badge";

export function AppShell({
  children,
  sessionCode,
  activeDay,
}: {
  children: React.ReactNode;
  sessionCode?: string;
  activeDay?: string;
}) {
  const dayLabel =
    activeDay === "DAY_1"
      ? "Day 1"
      : activeDay === "DAY_3"
        ? "Day 3"
        : activeDay === "DAY_4"
          ? "Day 4"
          : null;

  return (
    <div className="flex min-h-full min-w-0 flex-col overflow-x-hidden bg-background-50 text-text-900">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[100vw] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="truncate font-heading text-base font-semibold tracking-tight text-primary-600 sm:text-lg dark:text-primary-500"
            >
              <span className="sm:hidden">DORA Simulator</span>
              <span className="hidden sm:inline">DORA Resilience Simulator</span>
            </Link>
            {sessionCode ? (
              <Badge variant="secondary" className="shrink-0 font-mono text-[10px] sm:text-xs">
                {sessionCode}
              </Badge>
            ) : null}
            {dayLabel ? (
              <Badge variant="outline" className="hidden shrink-0 sm:inline-flex">
                {dayLabel}
              </Badge>
            ) : null}
          </div>
          <div className="shrink-0">
            <ProjectorToggle />
          </div>
        </div>
      </header>
      <DisclaimerBanner />
      <main className="mx-auto w-full min-w-0 flex-1 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-border px-4 py-3 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
        Trainer: Arwin Kumar Sivakumar · Days 1, 3 &amp; 4 · EU DORA (Reg. 2022/2554) training aid
      </footer>
    </div>
  );
}
