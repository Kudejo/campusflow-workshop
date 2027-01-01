"use client";

import { useState } from "react";
import { ExclamationCircleIcon } from "@heroicons/react/20/solid";
import { FireIcon } from "@heroicons/react/16/solid";
import type { Task } from "@/types";
import { useUI } from "@/components/app-shell/ui-context";
import { usePreference } from "@/hooks/use-preference";
import { pulseCollapsedPref } from "@/lib/preferences";
import { CollapsibleTaskGroup } from "@/components/tasks/collapsible-task-group";
import { TaskGroup } from "@/components/tasks/task-group";
import { useTasks } from "@/hooks/use-tasks";
import { addDays, formatLongDate, formatShortDay, isSameDay, startOfDay } from "@/lib/dates";
import { focusedToday, groupTasks } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import { NextClassCard } from "./next-class-card";

function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function summary(now: Date, dueToday: number, overdue: number): string {
  const parts: string[] = [];
  if (dueToday > 0) parts.push(`${plural(dueToday, "task")} due today`);
  if (overdue > 0) parts.push(`${overdue} overdue`);
  const rest = parts.length > 0 ? ` ${parts.join(", ")}.` : " Nothing due today.";
  return `${greeting(now)}.${rest}`;
}

/** Open tasks due in the next seven days, one bucket per day. */
function byDay(tasks: Task[], now: Date): { day: Date; tasks: Task[] }[] {
  const buckets: { day: Date; tasks: Task[] }[] = [];
  for (let offset = 1; offset <= 7; offset++) {
    const day = addDays(startOfDay(now), offset);
    const onDay = tasks.filter((t) => isSameDay(new Date(t.due), day));
    if (onDay.length > 0) buckets.push({ day, tasks: onDay });
  }
  return buckets;
}

function TodaySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your tasks" className="flex flex-col gap-6">
      <div className="h-10 w-72 max-w-full animate-pulse rounded-md bg-surface-muted" />
      <div className="h-5 w-80 max-w-full animate-pulse rounded-md bg-surface-muted" />
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-surface-muted" />
        ))}
      </div>
    </div>
  );
}

export function TodayView() {
  const state = useTasks();
  const { selectedTaskId, openTask } = useUI();
  const [completedOpen, setCompletedOpen] = useState(false);
  const [pulseCollapsed] = usePreference(pulseCollapsedPref);

  if (state.status !== "ready") {
    return (
      <div className="mx-auto w-full max-w-[720px] px-4 py-8 sm:px-6 lg:py-10">
        <TodaySkeleton />
      </div>
    );
  }

  const { now, tasks } = state;
  const groups = groupTasks(tasks, now);
  const week = byDay(groups.thisWeek, now);
  const focused = focusedToday(tasks, now);
  const detailsOpen = selectedTaskId !== null;
  const groupProps = { now, selectedTaskId, onOpenTask: openTask };

  return (
    <div
      className="mx-auto w-full max-w-[800px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
    >
      <div className="flex min-w-0 flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold lg:text-4xl">{formatLongDate(now)}</h1>
          <p className="text-muted-foreground">
            {summary(now, groups.today.length, groups.overdue.length)}
          </p>
          {focused > 0 && (
            <p className="inline-flex items-center gap-1.5 self-start rounded-full bg-surface-muted px-3 py-1 text-sm font-medium">
              <FireIcon aria-hidden="true" className="size-4 text-highlight" />
              {focused} min focused today
            </p>
          )}
        </header>

        <TaskGroup
          id="overdue"
          title="Overdue"
          tasks={groups.overdue}
          icon={ExclamationCircleIcon}
          tone="danger"
          {...groupProps}
        />

        <TaskGroup
          id="due-today"
          title="Due today"
          tasks={groups.today}
          emptyText="Nothing else due today."
          {...groupProps}
        />

        {/* From 1280 px the Week Pulse sidebar shows the next class, unless it is collapsed or covered. */}
        <div className={cn(!detailsOpen && !pulseCollapsed && "xl:hidden")}>
          <NextClassCard now={now} />
        </div>

        <section aria-labelledby="this-week-heading" className="flex flex-col gap-4">
          <h2 id="this-week-heading" className="flex items-center gap-2 text-xl font-semibold">
            This week
            <span className="font-sans text-sm font-normal text-muted-foreground tabular-nums">
              {groups.thisWeek.length}
            </span>
          </h2>
          {week.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border-strong/60 px-4 py-5 text-sm text-muted-foreground">
              Nothing due in the next seven days.
            </p>
          ) : (
            week.map(({ day, tasks: dayTasks }) => (
              <TaskGroup
                key={day.toISOString()}
                id={`day-${day.getDate()}`}
                title={formatShortDay(day)}
                tasks={dayTasks}
                headingLevel={3}
                {...groupProps}
              />
            ))
          )}
        </section>

        <CollapsibleTaskGroup
          id="completed-today"
          title="Completed today"
          tasks={groups.completedToday}
          open={completedOpen}
          onOpenChange={setCompletedOpen}
          emptyText="Nothing completed yet today."
          {...groupProps}
        />
      </div>
    </div>
  );
}
