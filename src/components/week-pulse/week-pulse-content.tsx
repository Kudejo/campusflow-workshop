"use client";

import Link from "next/link";
import { useId } from "react";
import { ArrowRightIcon, CheckCircleIcon, ClockIcon } from "@heroicons/react/16/solid";
import type { Task } from "@/types";
import { NextClassCard } from "@/components/today/next-class-card";
import { useClock } from "@/hooks/use-clock";
import { usePreference } from "@/hooks/use-preference";
import { useTasks } from "@/hooks/use-tasks";
import { addDays, formatDue, isSameDay, startOfDay, startOfWeek } from "@/lib/dates";
import { focusGoalPref } from "@/lib/preferences";
import { focusedThisWeek, getCourse, isOverdue } from "@/lib/tasks";
import { cn } from "@/lib/utils";

const dayShort = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const dayLong = new Intl.DateTimeFormat("en-GB", { weekday: "long" });

/** "in 45 min", "in 3 h 12 min", "in 2 days" */
function countdown(ms: number): string {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return rest ? `in ${hours} h ${rest} min` : `in ${hours} h`;
  }
  const days = Math.floor(hours / 24);
  return `in ${days} day${days === 1 ? "" : "s"}`;
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

const sectionHeading = "inline-flex items-center gap-1.5 text-sm font-semibold";

function NextDeadline({ id, tasks, now, onOpenTask }: { id: string; tasks: Task[]; now: Date; onOpenTask: (id: string, el: HTMLElement) => void }) {
  const open = tasks.filter((t) => t.completedAt === null);
  const overdue = open.filter((t) => isOverdue(t, now)).length;
  const next = open
    .filter((t) => Date.parse(t.due) >= now.getTime())
    .sort((a, b) => Date.parse(a.due) - Date.parse(b.due))[0];
  const course = next ? getCourse(next.courseId) : undefined;

  return (
    <section aria-labelledby={`${id}-deadline`} className="flex flex-col gap-2">
      <h3 id={`${id}-deadline`} className={sectionHeading}>
        <ClockIcon aria-hidden="true" className="size-4 text-muted-foreground" />
        Next deadline
      </h3>
      {next ? (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(e) => onOpenTask(next.id, e.currentTarget)}
          className="flex flex-col gap-1 rounded-md border border-border-strong/60 px-3 py-2.5 text-left hover:bg-surface-muted"
        >
          <span className="font-display text-2xl font-semibold tabular-nums">
            {countdown(Date.parse(next.due) - now.getTime())}
          </span>
          <span className="line-clamp-2 text-sm font-medium">{next.title}</span>
          <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground" data-course={course?.color}>
            <span aria-hidden="true" className="course-dot size-2 rounded-full" />
            {course ? course.code : "No course"} · {formatDue(next.due, now)}
          </span>
        </button>
      ) : (
        <p className="text-sm text-muted-foreground">Nothing coming up. Enjoy the calm.</p>
      )}
      {overdue > 0 && (
        <p className="text-sm font-semibold">
          <span aria-hidden="true">! </span>
          Plus {overdue} overdue
        </p>
      )}
    </section>
  );
}

function Workload({ id, tasks, now }: { id: string; tasks: Task[]; now: Date }) {
  const today = startOfDay(now);
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i);
    const count = tasks.filter(
      (t) =>
        t.completedAt === null &&
        isSameDay(new Date(t.due), date) &&
        Date.parse(t.due) >= now.getTime(),
    ).length;
    return { date, count };
  });
  const max = Math.max(...days.map((d) => d.count));
  const busiest = days.find((d) => d.count === max);

  return (
    <section aria-labelledby={`${id}-load`} className="flex flex-col gap-2.5">
      <h3 id={`${id}-load`} className={sectionHeading}>
        Next 7 days
      </h3>
      <ol className="flex flex-col gap-1.5">
        {days.map(({ date, count }, i) => (
          <li key={date.toISOString()} className="grid grid-cols-[2.75rem_1fr_1.5rem] items-center gap-2 text-sm">
            <span className={cn(i === 0 ? "font-semibold" : "text-muted-foreground")}>
              {i === 0 ? "Today" : dayShort.format(date)}
              <span className="sr-only"> {dayLong.format(date)}:</span>
            </span>
            <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-surface-muted">
              <span
                className="block h-full rounded-full bg-foreground"
                style={{ width: max === 0 ? 0 : `${(count / max) * 100}%` }}
              />
            </span>
            <span className="text-right font-medium tabular-nums">
              {count}
              <span className="sr-only"> {count === 1 ? "task" : "tasks"} due</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground">
        {max === 0 || !busiest
          ? "No deadlines in the next 7 days."
          : `Busiest: ${isSameDay(busiest.date, now) ? "today" : dayLong.format(busiest.date)}, ${plural(max, "task")}`}
      </p>
    </section>
  );
}

function FocusGoal({ id, tasks, now }: { id: string; tasks: Task[]; now: Date }) {
  const [goal] = usePreference(focusGoalPref);
  const minutes = focusedThisWeek(tasks, startOfWeek(now));
  const reached = minutes >= goal;

  return (
    <section aria-labelledby={`${id}-focus`} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 id={`${id}-focus`} className={sectionHeading}>
          Focus this week
        </h3>
        <Link href="/settings" className="-mr-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-medium hover:underline">
          Set goal
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div
        role="progressbar"
        aria-labelledby={`${id}-focus`}
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(minutes, goal)}
        aria-valuetext={`${minutes} of ${goal} minutes`}
        className="h-2.5 overflow-hidden rounded-full bg-surface-muted"
      >
        <div className="h-full rounded-full bg-foreground" style={{ width: `${Math.min(1, minutes / goal) * 100}%` }} />
      </div>
      <p className="inline-flex items-center gap-1.5 text-sm tabular-nums">
        {reached && <CheckCircleIcon aria-hidden="true" className="size-4" />}
        <span>
          <span className="font-semibold">{minutes}</span> of {goal} min
          {reached && <span className="font-medium"> · Goal reached</span>}
        </span>
      </p>
    </section>
  );
}

/** The four Week Pulse sections. Shared by the desktop sidebar and the drawer. */
export function WeekPulseContent({ onOpenTask }: { onOpenTask: (id: string, el: HTMLElement) => void }) {
  const state = useTasks();
  const clock = useClock();
  const id = useId();

  if (state.status !== "ready") {
    return (
      <div aria-busy="true" aria-label="Loading Week Pulse" className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-md bg-surface-muted" />
        ))}
      </div>
    );
  }

  // The live minute clock keeps the countdown fresh; fall back to the store's time until it starts.
  const now = clock ?? state.now;

  return (
    <div className="flex flex-col gap-6">
      <NextDeadline id={id} tasks={state.tasks} now={now} onOpenTask={onOpenTask} />
      <Workload id={id} tasks={state.tasks} now={now} />
      <FocusGoal id={id} tasks={state.tasks} now={now} />
      <NextClassCard now={now} headingLevel={3} variant="plain" />
    </div>
  );
}
