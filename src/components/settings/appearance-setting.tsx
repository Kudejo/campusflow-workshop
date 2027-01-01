"use client";

import { ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";
import { useTheme } from "@/hooks/use-theme";
import type { ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";

const OPTIONS: {
  value: ThemePreference;
  label: string;
  hint: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}[] = [
  { value: "system", label: "System", hint: "Match your device", icon: ComputerDesktopIcon },
  { value: "light", label: "Light", hint: "Black on white", icon: SunIcon },
  { value: "dark", label: "Dark", hint: "White on black", icon: MoonIcon },
];

/** Choose System, Light or Dark. Saved in this browser and applied before the page paints. */
export function AppearanceSetting() {
  const [theme, setTheme] = useTheme();

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 font-display text-xl font-semibold">Appearance</legend>
      <p className="text-sm text-muted-foreground">
        Choose how CampusFlow looks. Your choice is saved in this browser.
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        {OPTIONS.map(({ value, label, hint, icon: Icon }) => {
          const checked = theme === value;
          return (
            <label
              key={value}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border bg-surface px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
                checked ? "border-primary ring-1 ring-primary" : "border-border-strong/60 hover:bg-surface-muted",
              )}
            >
              <input
                type="radio"
                name="theme"
                value={value}
                checked={checked}
                onChange={() => setTheme(value)}
                className="sr-only"
              />
              <Icon aria-hidden="true" className="size-6 shrink-0" />
              <span className="flex flex-col">
                <span className="font-medium">{label}</span>
                <span className="text-sm text-muted-foreground">{hint}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
