"use client";

import type { CSSProperties } from "react";
import { ClockIcon } from "@heroicons/react/16/solid";
import type { Task } from "@/types";
import { formatTime, isSameDay, minutesOfDay } from "@/lib/dates";
import { sessionKindLabel } from "@/lib/schedule";
import { getCourse } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import {
  DAY_END,
  DAY_START,
  HOUR_PX,
  hourLabels,
  offsetFor,
  type DayPlan,
} from "./schedule-utils";

const dayName = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const dayLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

interface WeekGridProps {
  days: DayPlan[];
  today: Date;
  clock: Date | null;
  onOpenTask: (taskId: string, trigger: HTMLElement) => void;
}

function DeadlineButton({
  task,
  onOpenTask,
  className,
  style,
}: {
  task: Task;
  onOpenTask: WeekGridProps["onOpenTask"];
  className?: string;
  style?: CSSProperties;
}) {
  const course = getCourse(task.courseId);
  const due = new Date(task.due);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => onOpenTask(task.id, e.currentTarget)}
      data-course={course?.color}
      style={style}
      className={cn(
        "flex min-h-6 items-center gap-1 rounded-sm border border-border-strong/60 bg-surface px-1.5 text-left text-xs shadow-sm hover:bg-surface-muted",
        className,
      )}
    >
      <span aria-hidden="true" className="course-dot size-1.5 shrink-0 rounded-full" />
      <span className="shrink-0 font-semibold tabular-nums">{formatTime(due)}</span>
      <span className="truncate">
        <span className="sr-only">Deadline: </span>
        {task.title}
      </span>
    </button>
  );
}

export function WeekGrid({ days, today, clock, onOpenTask }: WeekGridProps) {
  const labels = hourLabels();
  const height = ((DAY_END - DAY_START) / 60) * HOUR_PX;
  const cols = { gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(6.5rem, 1fr))` };
  const clockMinutes = clock ? minutesOfDay(clock) : null;
  const showNowLine = clockMinutes !== null && clockMinutes >= DAY_START && clockMinutes <= DAY_END;
  const hasOutside = days.some((d) => d.outside.length > 0);

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <div className="min-w-fit">
        {/* Day headings */}
        <div className="grid border-b border-border" style={cols}>
          <div aria-hidden="true" />
          {days.map(({ date }) => {
            const isToday = isSameDay(date, today);
            return (
              <div key={date.toISOString()} className="flex flex-col items-center gap-0.5 px-1 py-2.5 text-sm">
                <span className="text-muted-foreground">{dayName.format(date)}</span>
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full font-semibold tabular-nums",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  {date.getDate()}
                </span>
                {isToday && <span className="sr-only">(today)</span>}
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="relative grid" style={cols}>
          <div aria-hidden="true" className="relative" style={{ height }}>
            {labels.map((label, i) => (
              <span
                key={label}
                className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums first:translate-y-0"
                style={{ top: i * HOUR_PX }}
              >
                {label}
              </span>
            ))}
          </div>

          {days.map((day) => {
            const isToday = isSameDay(day.date, today);
            return (
              <section
                key={day.date.toISOString()}
                aria-label={dayLong.format(day.date).replace(",", "")}
                className={cn("relative border-l border-border", isToday && "bg-surface-muted/50")}
                style={{
                  height,
                  backgroundImage: `repeating-linear-gradient(to bottom, var(--cf-border) 0 1px, transparent 1px ${HOUR_PX}px)`,
                }}
              >
                <ul>
                  {day.classes.map(({ session, start, end }) => {
                    const course = getCourse(session.courseId);
                    const top = offsetFor(Math.max(minutesOfDay(start), DAY_START));
                    const bottom = offsetFor(Math.min(minutesOfDay(end), DAY_END));
                    return (
                      <li
                        key={session.id}
                        data-course={course?.color}
                        className="course-tint course-border absolute inset-x-1 overflow-hidden rounded-md border-l-[3px] px-2 py-1.5 text-xs"
                        style={{ top: top + 1, height: Math.max(bottom - top - 2, 24) }}
                      >
                        <p className="font-semibold">{course?.code}</p>
                        <p className="tabular-nums">
                          {formatTime(start)}–{formatTime(end)}
                        </p>
                        <p className="truncate text-muted-foreground">
                          {sessionKindLabel[session.kind]} · {session.location}
                        </p>
                      </li>
                    );
                  })}
                  {day.deadlines.map((task) => (
                    <li
                      key={task.id}
                      // Right-aligned so a class starting at the same time keeps its course code visible.
                      className="absolute right-1 z-10 w-[70%]"
                      style={{ top: offsetFor(minutesOfDay(new Date(task.due))) - 12 }}
                    >
                      <DeadlineButton task={task} onOpenTask={onOpenTask} className="w-full" />
                    </li>
                  ))}
                </ul>

                {isToday && showNowLine && clockMinutes !== null && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-highlight"
                    style={{ top: offsetFor(clockMinutes) }}
                  >
                    <span className="absolute -top-[5px] -left-[6px] size-3 rounded-full bg-highlight" />
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Deadlines outside class hours */}
        {hasOutside && (
          <div className="grid border-t border-border" style={cols}>
            <div aria-hidden="true" className="flex justify-end p-2">
              <ClockIcon className="size-4 text-muted-foreground" />
            </div>
            {days.map((day) => (
              <div key={day.date.toISOString()} className="flex flex-col gap-1.5 border-l border-border p-1.5">
                {day.outside.length > 0 && (
                  <>
                    <p className="text-xs text-muted-foreground">
                      Due outside class hours
                      <span className="sr-only"> on {dayLong.format(day.date).replace(",", "")}</span>
                    </p>
                    <ul className="flex flex-col gap-1">
                      {day.outside.map((task) => (
                        <li key={task.id}>
                          <DeadlineButton task={task} onOpenTask={onOpenTask} className="w-full" />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
