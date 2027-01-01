"use client";

import { ChartBarIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from "@heroicons/react/24/outline";
import { useUI } from "@/components/app-shell/ui-context";
import { usePreference } from "@/hooks/use-preference";
import { pulseCollapsedPref } from "@/lib/preferences";
import { cn } from "@/lib/utils";
import { WeekPulseContent } from "./week-pulse-content";

const iconButton =
  "flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground";

/** From 1280 px: the right-hand Week Pulse sidebar, collapsible to a thin strip. */
export function WeekPulseRail() {
  const [collapsed, setCollapsed] = usePreference(pulseCollapsedPref);
  const { openTask } = useUI();

  return (
    <aside
      aria-label="Week Pulse"
      className={cn(
        "fixed inset-y-0 right-0 z-20 hidden flex-col border-l border-border bg-surface xl:flex",
        collapsed ? "w-14 items-center px-1.5 py-4" : "w-[300px] overflow-y-auto px-5 py-4",
      )}
    >
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-expanded={false}
          aria-label="Expand Week Pulse"
          className={cn(iconButton, "flex-col gap-0.5 h-auto py-2")}
        >
          <ChevronDoubleLeftIcon aria-hidden="true" className="size-5" />
          <ChartBarIcon aria-hidden="true" className="size-6" />
        </button>
      ) : (
        <>
          <div className="mb-5 flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-lg font-semibold">
              <ChartBarIcon aria-hidden="true" className="size-6" />
              Week Pulse
            </h2>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-expanded={true}
              aria-controls="week-pulse-rail-content"
              aria-label="Collapse Week Pulse"
              className={cn(iconButton, "-mr-2")}
            >
              <ChevronDoubleRightIcon aria-hidden="true" className="size-5" />
            </button>
          </div>
          <div id="week-pulse-rail-content">
            <WeekPulseContent onOpenTask={openTask} />
          </div>
        </>
      )}
    </aside>
  );
}
