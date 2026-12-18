import { AppShell } from "@/components/app-shell";
import { Day1Mapper } from "@/components/sessions/day1-mapper";
import { getSessionByCode } from "@/lib/session";

type Props = { params: Promise<{ code: string }> };

export default async function Day1Page({ params }: Props) {
  const { code } = await params;
  const session = await getSessionByCode(code);

  return (
    <AppShell sessionCode={session.code} activeDay="DAY_1">
      <Day1Mapper code={session.code} mappings={session.pillarMappings} />
    </AppShell>
  );
}
