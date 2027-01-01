"use client";

import { FlagIcon, MapPinIcon } from "@heroicons/react/16/solid";
import type { Task } from "@/types";
import type { SessionOccurrence } from "@/lib/schedule";
import { formatTime, isSameDay } from "@/lib/dates";
import { sessionKindLabel } from "@/lib/schedule";
import { getCourse } from "@/lib/tasks";
import { cn } from "@/lib/utils";
import type { DayPlan } from "./schedule-utils";

const dayName = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const dayLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

type AgendaItem =
  | { kind: "class"; at: number; occurrence: SessionOccurrence }
  | { kind: "deadline"; at: number; task: Task };

interface DayAgendaProps {
  days: DayPlan[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  today: Date;
  onOpenTask: (taskId: string, trigger: HTMLElement) => void;
}

export function DayAgenda({ days, selectedIndex, onSelect, today, onOpenTask }: DayAgendaProps) {
  const day = days[selectedIndex];
  const items: AgendaItem[] = [
    ...day.classes.map((occurrence) => ({
      kind: "class" as const,
      at: occurrence.start.getTime(),
      occurrence,
    })),
    ...[...day.deadlines, ...day.outside].map((task) => ({
      kind: "deadline" as const,
      at: Date.parse(task.due),
      task,
    })),
  ].sort((a, b) => a.at - b.at);

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Day" className="grid grid-cols-7 gap-1">
        {days.map(({ date }, i) => {
          const isToday = isSameDay(date, today);
          const selected = i === selectedIndex;
          return (
            <button
              key={date.toISOString()}
              type="button"
              aria-pressed={selected}
              aria-label={`${dayLong.format(date).replace(",", "")}${isToday ? " (today)" : ""}`}
              onClick={() => onSelect(i)}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-md text-xs transition-colors",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface text-foreground hover:bg-surface-muted",
              )}
            >
              <span className={cn(!selected && "text-muted-foreground")}>{dayName.format(date)}</span>
              <span className="text-base font-semibold tabular-nums">{date.getDate()}</span>
              {isToday && (
                <span
                  aria-hidden="true"
                  className={cn("size-1 rounded-full", selected ? "bg-primary-foreground" : "bg-highlight")}
                />
              )}
            </button>
          );
        })}
      </div>

      <h2 className="text-xl font-semibold">{dayLong.format(day.date).replace(",", "")}</h2>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border-strong/60 px-4 py-5 text-sm text-muted-foreground">
          No classes or deadlines this day.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => {
            if (item.kind === "class") {
              const { session, start, end } = item.occurrence;
              const course = getCourse(session.courseId);
              return (
                <li
                  key={`c-${session.id}`}
                  data-course={course?.color}
                  className="course-tint course-border flex gap-3 rounded-md border-l-[3px] px-3 py-2.5"
                >
                  <span className="w-12 shrink-0 text-sm font-semibold tabular-nums">{formatTime(start)}</span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-semibold">
                      {course?.code} <span className="font-normal">{course?.title}</span>
                    </span>
                    <span className="text-sm tabular-nums">
                      {formatTime(start)}–{formatTime(end)} · {sessionKindLabel[session.kind]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
                      {session.location}
                    </span>
                  </span>
                </li>
              );
            }
            const course = getCourse(item.task.courseId);
            return (
              <li key={`d-${item.task.id}`}>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={(e) => onOpenTask(item.task.id, e.currentTarget)}
                  className="flex min-h-11 w-full gap-3 rounded-md border border-border bg-surface px-3 py-2.5 text-left hover:bg-surface-muted"
                >
                  <span className="w-12 shrink-0 text-sm font-semibold tabular-nums">
                    {formatTime(new Date(item.task.due))}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <FlagIcon aria-hidden="true" className="size-4" />
                      Deadline
                    </span>
                    <span className="line-clamp-2 font-medium">{item.task.title}</span>
                    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground" data-course={course?.color}>
                      <span aria-hidden="true" className="course-dot size-2 rounded-full" />
                      {course ? course.code : "No course"}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
