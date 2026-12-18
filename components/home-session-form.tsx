"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function HomeSessionForm() {
  const router = useRouter();
  const [code, setCode] = useState("DORA-KL-01");
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="flex w-full max-w-md flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const next = code.trim().toUpperCase();
        if (!next) return;
        startTransition(() => router.push(`/sessions/${next}`));
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="session-code">Cohort session code</Label>
        <Input
          id="session-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="DORA-KL-01"
          className="font-mono uppercase"
          autoComplete="off"
        />
      </div>
      <ShimmerButton
        type="submit"
        disabled={pending}
        background="var(--primary-600)"
        shimmerColor="#ecf8f1"
        className="w-full text-sm font-medium"
      >
        {pending ? "Opening…" : "Enter trainer lobby"}
      </ShimmerButton>
    </form>
  );
}
