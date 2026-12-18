import { AppShell } from "@/components/app-shell";
import { Day3Simulator } from "@/components/sessions/day3-simulator";
import { getSessionByCode } from "@/lib/session";

type Props = { params: Promise<{ code: string }> };

export default async function Day3Page({ params }: Props) {
  const { code } = await params;
  const session = await getSessionByCode(code);
  const incident = session.incidents[0];

  if (!incident) {
    return (
      <AppShell sessionCode={session.code} activeDay="DAY_3">
        <p className="text-muted-foreground">
          No incident simulation seeded for this session.
        </p>
      </AppShell>
    );
  }

  return (
    <AppShell sessionCode={session.code} activeDay="DAY_3">
      <Day3Simulator
        code={session.code}
        sessionName={session.name}
        incident={incident}
      />
    </AppShell>
  );
}
