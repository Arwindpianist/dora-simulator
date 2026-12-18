import { AppShell } from "@/components/app-shell";
import { Day4Register } from "@/components/sessions/day4-register";
import { getSessionByCode } from "@/lib/session";

type Props = { params: Promise<{ code: string }> };

export default async function Day4Page({ params }: Props) {
  const { code } = await params;
  const session = await getSessionByCode(code);

  return (
    <AppShell sessionCode={session.code} activeDay="DAY_4">
      <Day4Register code={session.code} vendors={session.vendors} />
    </AppShell>
  );
}
