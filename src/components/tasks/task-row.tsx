"use client";

import type { MouseEvent } from "react";
import { ExclamationCircleIcon, FlagIcon } from "@heroicons/react/16/solid";
import { CheckIcon } from "@heroicons/react/20/solid";
import type { Task } from "@/types";
import { formatDue } from "@/lib/dates";
import { getCourse, isOverdue, subtaskProgress } from "@/lib/tasks";
import { setTaskDone } from "@/lib/task-store";
import { cn } from "@/lib/utils";
import { useUI } from "@/components/app-shell/ui-context";

interface TaskRowProps {
  task: Task;
  now: Date;
  selected?: boolean;
  onOpen?: (taskId: string, trigger: HTMLElement) => void;
}

export function TaskRow({ task, now, selected = false, onOpen }: TaskRowProps) {
  const course = getCourse(task.courseId);
  const progress = subtaskProgress(task);
  const overdue = isOverdue(task, now);
  const done = task.completedAt !== null;
  const { announce } = useUI();

  function handleToggle() {
    setTaskDone(task.id, !done);
    announce(done ? "Task reopened" : "Task completed");
  }

  function handleOpen(event: MouseEvent<HTMLButtonElement>) {
    onOpen?.(task.id, event.currentTarget);
  }

  return (
    <div
      className={cn(
        "@container relative flex items-start gap-1 pr-3 transition-colors",
        selected ? "bg-surface-muted" : "hover:bg-surface-muted/60",
      )}
    >
      {selected && (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-primary" />
      )}

      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`Mark "${task.title}" as done`}
        onClick={handleToggle}
        className="group flex size-11 shrink-0 items-center justify-center rounded-full"
      >
        <span
          className={cn(
            "flex size-5 items-center justify-center rounded-full border-2 transition-colors",
            done
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border-strong group-hover:border-primary",
          )}
        >
          {done && <CheckIcon aria-hidden="true" className="size-3.5" />}
        </span>
      </button>

      <button
        type="button"
        onClick={handleOpen}
        aria-haspopup="dialog"
        className="flex min-h-11 min-w-0 flex-1 flex-col gap-x-4 gap-y-1 rounded-md py-2.5 text-left @min-[25rem]:flex-row @min-[25rem]:items-start"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span
            className={cn(
              "line-clamp-2 font-medium",
              done && "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5" data-course={course?.color}>
              <span aria-hidden="true" className="course-dot size-2 rounded-full" />
              {course ? course.code : "No course"}
            </span>
            {progress && <span>{progress} subtasks</span>}
            {task.priority === "high" && (
              <span className="inline-flex items-center gap-1 font-medium text-warning">
                <FlagIcon aria-hidden="true" className="size-4" />
                High priority
              </span>
            )}
          </span>
        </span>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 text-sm tabular-nums @min-[25rem]:pt-0.5 @min-[25rem]:text-right",
            overdue ? "font-medium text-danger" : "text-muted-foreground",
          )}
        >
          {overdue && <ExclamationCircleIcon aria-hidden="true" className="size-4" />}
          {overdue && "Overdue · "}
          {formatDue(task.due, now)}
        </span>
      </button>
    </div>
  );
}
