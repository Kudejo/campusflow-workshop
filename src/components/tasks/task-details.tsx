"use client";

import { useEffect, useRef } from "react";
import { CheckCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { CheckIcon } from "@heroicons/react/16/solid";
import { ArrowUturnLeftIcon, CheckIcon as CheckMiniIcon } from "@heroicons/react/20/solid";
import type { Task } from "@/types";
import { useUI } from "@/components/app-shell/ui-context";
import { FocusSection } from "@/components/focus/focus-section";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useTasks } from "@/hooks/use-tasks";
import { formatDue, formatLongDate, formatTime } from "@/lib/dates";
import { getCourse, isOverdue, subtaskProgress } from "@/lib/tasks";
import { setTaskDone } from "@/lib/task-store";
import { cn } from "@/lib/utils";

const priorityLabel: Record<Task["priority"], string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

function statusOf(task: Task, now: Date) {
  if (task.completedAt) return { label: "Completed", className: "text-success" };
  if (isOverdue(task, now)) return { label: "Overdue", className: "text-danger" };
  return { label: "Open", className: "text-foreground" };
}

interface TaskDetailsContentProps {
  task: Task;
  now: Date;
  onClose: () => void;
}

/** The shared body of the desktop panel and the mobile sheet. */
export function TaskDetailsContent({ task, now, onClose }: TaskDetailsContentProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { announce } = useUI();
  const done = task.completedAt !== null;
  const course = getCourse(task.courseId);
  const progress = subtaskProgress(task);
  const status = statusOf(task, now);
  const due = new Date(task.due);

  // Move focus to the title whenever a (different) task opens.
  useEffect(() => {
    headingRef.current?.focus();
  }, [task.id]);

  return (
    <div className="flex flex-col gap-6 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground"
            data-course={course?.color}
          >
            <span aria-hidden="true" className="course-dot size-2.5 rounded-full" />
            {course ? `${course.code} · ${course.title}` : "No course"}
          </p>
          <h2
            ref={headingRef}
            tabIndex={-1}
            id="task-details-title"
            className="text-2xl font-semibold text-balance break-words outline-none"
          >
            {task.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close task details"
          className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-muted hover:text-foreground"
        >
          <XMarkIcon aria-hidden="true" className="size-6" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          setTaskDone(task.id, !done);
          announce(done ? "Task reopened" : "Task completed");
        }}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-md px-4 text-sm font-semibold transition-colors",
          done
            ? "border border-border-strong bg-surface text-foreground hover:bg-surface-muted"
            : "bg-primary text-primary-foreground hover:bg-primary-hover",
        )}
      >
        {done ? (
          <ArrowUturnLeftIcon aria-hidden="true" className="size-5" />
        ) : (
          <CheckMiniIcon aria-hidden="true" className="size-5" />
        )}
        {done ? "Reopen" : "Mark complete"}
      </button>

      <dl className="grid grid-cols-[6rem_1fr] gap-x-4 gap-y-3 rounded-lg bg-surface-muted p-4 text-sm">
        <dt className="text-muted-foreground">Status</dt>
        <dd className={cn("font-medium", status.className)}>{status.label}</dd>
        <dt className="text-muted-foreground">Due</dt>
        <dd className="tabular-nums">
          {formatLongDate(due)} at {formatTime(due)}
          <span className="block text-muted-foreground">{formatDue(due, now)}</span>
        </dd>
        <dt className="text-muted-foreground">Course</dt>
        <dd>{course ? course.title : "No course"}</dd>
        <dt className="text-muted-foreground">Priority</dt>
        <dd>{priorityLabel[task.priority]}</dd>
      </dl>

      <FocusSection task={task} now={now} />

      <section aria-labelledby="task-notes-heading" className="flex flex-col gap-2">
        <h3 id="task-notes-heading" className="text-sm font-semibold">
          Notes
        </h3>
        {task.notes ? (
          <p className="text-sm leading-relaxed whitespace-pre-line">{task.notes}</p>
        ) : (
          <p className="text-sm text-muted-foreground">No notes.</p>
        )}
      </section>

      <section aria-labelledby="task-subtasks-heading" className="flex flex-col gap-2">
        <h3 id="task-subtasks-heading" className="flex items-baseline gap-2 text-sm font-semibold">
          Subtasks
          {progress && (
            <span className="font-normal text-muted-foreground tabular-nums">{progress}</span>
          )}
        </h3>
        {task.subtasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No subtasks.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {task.subtasks.map((subtask) => (
              <li key={subtask.id} className="flex items-center gap-2.5 text-sm">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                    subtask.done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border-strong",
                  )}
                >
                  {subtask.done && <CheckIcon className="size-3" />}
                </span>
                <span className={cn(subtask.done && "text-muted-foreground line-through")}>
                  {subtask.title}
                </span>
                <span className="sr-only">{subtask.done ? "(done)" : "(not done)"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {task.completedAt && (
        <p className="inline-flex items-center gap-2 text-sm text-success">
          <CheckCircleIcon aria-hidden="true" className="size-5" />
          Completed {formatDue(task.completedAt, now)}
        </p>
      )}
    </div>
  );
}

/** Desktop (≥1024 px): a non-modal panel fixed to the right. */
function TaskDetailsPanel({ task, now, onClose }: TaskDetailsContentProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <aside
      aria-labelledby="task-details-title"
      className="fixed inset-y-0 right-0 z-30 w-[420px] overflow-y-auto border-l border-border bg-surface"
    >
      <TaskDetailsContent task={task} now={now} onClose={onClose} />
    </aside>
  );
}

/** Mobile and tablet (<1024 px): a full-screen modal sheet. */
function TaskDetailsSheet({ task, now, onClose }: TaskDetailsContentProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // No close() in a cleanup: that fires "close", which would clear the selection
    // when React re-runs effects. Unmounting removes the dialog anyway.
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("#task-details-title")?.focus();
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="task-details-title"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-foreground backdrop:bg-ink/40"
    >
      <TaskDetailsContent task={task} now={now} onClose={() => dialogRef.current?.close()} />
    </dialog>
  );
}

/** Renders the details for the selected task, as a panel or a sheet depending on width. */
export function TaskDetailsHost() {
  const { selectedTaskId, closeTask } = useUI();
  const state = useTasks();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  if (!selectedTaskId || state.status !== "ready") return null;
  const task = state.tasks.find((t) => t.id === selectedTaskId);
  if (!task) return null;

  return isDesktop ? (
    <TaskDetailsPanel task={task} now={state.now} onClose={closeTask} />
  ) : (
    <TaskDetailsSheet task={task} now={state.now} onClose={closeTask} />
  );
}
