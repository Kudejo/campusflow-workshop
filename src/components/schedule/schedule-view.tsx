"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import { useUI } from "@/components/app-shell/ui-context";
import { useClock } from "@/hooks/use-clock";
import { useTasks } from "@/hooks/use-tasks";
import { addDays, isoWeekday, startOfWeek } from "@/lib/dates";
import { DayAgenda } from "./day-agenda";
import { planWeek } from "./schedule-utils";
import { WeekGrid } from "./week-grid";

const rangeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function ScheduleView() {
  const state = useTasks();
  const clock = useClock();
  const { openTask } = useUI();
  const [weekOffset, setWeekOffset] = useState(0);
  const [showWeekend, setShowWeekend] = useState(false);
  // null = today's weekday in the current week.
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (state.status !== "ready") {
    return <div aria-busy="true" aria-label="Loading schedule" className="h-96 animate-pulse rounded-lg bg-surface-muted" />;
  }

  const today = state.now;
  const weekStart = addDays(startOfWeek(today), weekOffset * 7);
  const fullWeek = planWeek(weekStart, 7, state.tasks);
  const gridDays = showWeekend ? fullWeek : fullWeek.slice(0, 5);
  const dayIndex = selectedIndex ?? isoWeekday(today) - 1;
  const gridRange = rangeFormat.formatRange(weekStart, addDays(weekStart, showWeekend ? 6 : 4));
  const fullRange = rangeFormat.formatRange(weekStart, addDays(weekStart, 6));

  const button =
    "inline-flex min-h-11 items-center justify-center gap-1 rounded-md border border-border-strong bg-surface px-3 text-sm font-medium hover:bg-surface-muted";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium tabular-nums" aria-live="polite">
          <span className="hidden md:inline">{gridRange}</span>
          <span className="md:hidden">{fullRange}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={button} aria-label="Previous week" onClick={() => setWeekOffset((w) => w - 1)}>
            <ChevronLeftIcon aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            className={button}
            aria-pressed={weekOffset === 0}
            onClick={() => {
              setWeekOffset(0);
              setSelectedIndex(null);
            }}
          >
            This week
          </button>
          <button type="button" className={button} aria-label="Next week" onClick={() => setWeekOffset((w) => w + 1)}>
            <ChevronRightIcon aria-hidden="true" className="size-5" />
          </button>
          <label className="ml-1 hidden min-h-11 cursor-pointer items-center gap-2 text-sm md:inline-flex">
            <input
              type="checkbox"
              checked={showWeekend}
              onChange={(e) => setShowWeekend(e.target.checked)}
              className="size-4 accent-primary"
            />
            Show weekend
          </label>
        </div>
      </div>

      <div className="hidden md:block">
        <WeekGrid days={gridDays} today={today} clock={clock} onOpenTask={openTask} />
      </div>
      <div className="md:hidden">
        <DayAgenda
          days={fullWeek}
          selectedIndex={dayIndex}
          onSelect={setSelectedIndex}
          today={today}
          onOpenTask={openTask}
        />
      </div>
    </div>
  );
}
