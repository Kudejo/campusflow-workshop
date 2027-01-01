"use client";

import { CalendarDaysIcon, ClockIcon, MapPinIcon } from "@heroicons/react/16/solid";
import { PlusIcon } from "@heroicons/react/20/solid";
import { useUI } from "@/components/app-shell/ui-context";
import { TaskGroup } from "@/components/tasks/task-group";
import { useTasks } from "@/hooks/use-tasks";
import { addDays, formatShortDay, formatTime, isSameDay } from "@/lib/dates";
import { classSessions, courses } from "@/lib/sample-data";
import { nextSessions, sessionKindLabel } from "@/lib/schedule";
import { byDue } from "@/lib/tasks";

const weekdayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function dayLabel(start: Date, now: Date): string {
  if (isSameDay(start, now)) return "Today";
  if (isSameDay(start, addDays(now, 1))) return "Tomorrow";
  return formatShortDay(start);
}

export function CoursesView() {
  const state = useTasks();
  const { selectedTaskId, openTask, openAddTask } = useUI();

  if (state.status !== "ready") {
    return (
      <div aria-busy="true" aria-label="Loading courses" className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-48 animate-pulse rounded-lg bg-surface-muted" />
        ))}
      </div>
    );
  }

  const { now, tasks } = state;
  const open = tasks.filter((t) => t.completedAt === null).sort(byDue);
  const groupProps = { now, selectedTaskId, onOpenTask: openTask };
  const noCourse = open.filter((t) => t.courseId === null);

  return (
    <div className="flex flex-col gap-6">
      {courses.map((course) => {
        const sessions = classSessions
          .filter((s) => s.courseId === course.id)
          .sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));
        const [next] = nextSessions(now, 1, sessions);
        const courseTasks = open.filter((t) => t.courseId === course.id);
        const headingId = `course-${course.id}`;

        return (
          <section
            key={course.id}
            aria-labelledby={headingId}
            data-course={course.color}
            className="course-border flex flex-col gap-5 rounded-lg border border-l-[3px] border-border bg-surface p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h2 id={headingId} className="flex flex-col gap-0.5">
                <span className="font-sans text-sm font-semibold text-muted-foreground">{course.code}</span>
                <span className="text-2xl font-semibold">{course.title}</span>
              </h2>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(e) => openAddTask(e.currentTarget, course.id)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium hover:bg-surface-muted"
              >
                <PlusIcon aria-hidden="true" className="size-5" />
                Add task<span className="sr-only"> to {course.code}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold">
                  <CalendarDaysIcon aria-hidden="true" className="size-4 text-muted-foreground" />
                  Weekly classes
                </h3>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {sessions.map((s) => (
                    <li key={s.id} className="flex flex-wrap gap-x-2">
                      <span className="w-9 font-medium">{weekdayNames[s.weekday - 1]}</span>
                      <span className="tabular-nums">
                        {s.start}–{s.end}
                      </span>
                      <span className="text-muted-foreground">
                        {sessionKindLabel[s.kind]} · {s.location}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold">
                  <ClockIcon aria-hidden="true" className="size-4 text-muted-foreground" />
                  Next class
                </h3>
                {next ? (
                  <div className="course-tint flex flex-col gap-0.5 rounded-md px-3 py-2.5 text-sm">
                    <span className="font-medium tabular-nums">
                      {dayLabel(next.start, now)} · {formatTime(next.start)}–{formatTime(next.end)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
                      {sessionKindLabel[next.session.kind]} · {next.session.location}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No upcoming classes.</p>
                )}
              </div>
            </div>

            <TaskGroup
              id={`${headingId}-tasks`}
              title="Open tasks"
              tasks={courseTasks}
              headingLevel={3}
              emptyText="No open tasks for this course."
              {...groupProps}
            />
          </section>
        );
      })}

      <TaskGroup
        id="no-course-tasks"
        title="Tasks with no course"
        tasks={noCourse}
        emptyText="Every open task belongs to a course."
        {...groupProps}
      />
    </div>
  );
}
