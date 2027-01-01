"use client";

import type { ReactNode } from "react";
import { usePreference } from "@/hooks/use-preference";
import { pulseCollapsedPref } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { SaveNotice } from "./save-notice";
import { useUI } from "./ui-context";

/** The <main> landmark. Makes room for the Week Pulse sidebar and the desktop details panel. */
export function MainContent({ children }: { children: ReactNode }) {
  const { selectedTaskId } = useUI();
  const [pulseCollapsed] = usePreference(pulseCollapsedPref);
  return (
    <main
      id="main"
      tabIndex={-1}
      className={cn(
        "flex-1 pb-[calc(9rem+env(safe-area-inset-bottom))] outline-none md:pb-0 md:pl-16 lg:pl-60",
        // The details panel covers the Week Pulse sidebar while it is open.
        selectedTaskId ? "lg:pr-[420px]" : pulseCollapsed ? "xl:pr-14" : "xl:pr-[300px]",
      )}
    >
      <SaveNotice />
      {children}
    </main>
  );
}
