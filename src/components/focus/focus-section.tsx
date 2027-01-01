"use client";

import { PlayIcon } from "@heroicons/react/20/solid";
import type { Task } from "@/types";
import { focusMinutes } from "@/lib/tasks";
import { formatCountdown, useFocus } from "./focus-context";

const LENGTHS = [25, 50] as const;

/** Start a focus session on a task and see how much focus time it has had. */
export function FocusSection({ task, now }: { task: Task; now: Date }) {
  const { session, elapsedMs, start } = useFocus();
  const { today, total } = focusMinutes(task, now);
  const runningHere = session?.taskId === task.id;
  const done = task.completedAt !== null;

  return (
    <section aria-labelledby="task-focus-heading" className="flex flex-col gap-2.5">
      <h3 id="task-focus-heading" className="text-sm font-semibold">
        Focus
      </h3>
      <p className="text-sm text-muted-foreground">
        {total > 0 ? `${today} min today · ${total} min in total` : "No focus time logged yet."}
      </p>

      {runningHere ? (
        <p className="inline-flex items-center gap-2 text-sm font-medium">
          <span aria-hidden="true" className="size-2 rounded-full bg-highlight" />
          {session.startedAt === null ? "Paused" : "Focusing"} · {formatCountdown(session.durationMs - elapsedMs)} left
        </p>
      ) : session ? (
        <p className="text-sm text-muted-foreground">
          Another focus session is running. Stop it to start one here.
        </p>
      ) : done ? (
        <p className="text-sm text-muted-foreground">Reopen the task to focus on it.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {LENGTHS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              onClick={() => start(task.id, minutes)}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-sm font-medium hover:bg-surface-muted"
            >
              <PlayIcon aria-hidden="true" className="size-5" />
              Focus {minutes} min
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
