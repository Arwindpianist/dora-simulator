"use client";

import { useTheme } from "next-themes";
import { Moon, Monitor, Sun } from "lucide-react";
import {
  ThemeTogglerButton,
  ThemeTogglerButtonIcon,
} from "@/components/animate-ui/buttons/theme-toggler";

export function ProjectorToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-muted-foreground sm:inline">
        Projector
      </span>
      <ThemeTogglerButton
        theme={(theme as "light" | "dark" | "system") ?? "dark"}
        resolvedTheme={(resolvedTheme as "light" | "dark") ?? "dark"}
        setTheme={setTheme}
        modes={["dark", "light"]}
        variant="outline"
        size="sm"
        aria-label="Toggle projector light mode"
      >
        <ThemeTogglerButtonIcon
          light={<Sun />}
          dark={<Moon />}
          system={<Monitor />}
        />
      </ThemeTogglerButton>
    </div>
  );
}
