"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import type { Priority } from "@/types";
import { useUI } from "@/components/app-shell/ui-context";
import { courses } from "@/lib/sample-data";
import { addTask } from "@/lib/task-store";
import { cn } from "@/lib/utils";

const TITLE_MAX = 120;
const NOTES_MAX = 1000;

type FieldName = "title" | "due" | "notes";
type Errors = Partial<Record<FieldName, string>>;

const FIELD_ORDER: FieldName[] = ["title", "due", "notes"];

function validate(title: string, due: string, notes: string): Errors {
  const errors: Errors = {};
  if (title.length === 0) errors.title = "Enter a title for the task.";
  else if (title.length > TITLE_MAX) errors.title = `Keep the title to ${TITLE_MAX} characters or fewer (now ${title.length}).`;
  if (!due || Number.isNaN(Date.parse(due))) errors.due = "Choose a due date and time.";
  if (notes.length > NOTES_MAX) errors.notes = `Keep notes to ${NOTES_MAX} characters or fewer (now ${notes.length}).`;
  return errors;
}

const inputClass =
  "min-h-11 w-full rounded-md border bg-surface px-3 text-foreground aria-[invalid=true]:border-2 aria-[invalid=true]:border-danger";

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-semibold text-danger">
          <span aria-hidden="true">! </span>
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, error?: string, hasHint = false): string | undefined {
  if (error) return `${id}-error`;
  return hasHint ? `${id}-hint` : undefined;
}

/** The add-task form in a native modal dialog. Rendered by the app shell while open. */
export function AddTaskDialog() {
  const { addTaskForm, closeAddTask, announce } = useUI();
  if (!addTaskForm) return null;
  return (
    <AddTaskDialogInner
      courseId={addTaskForm.courseId}
      defaultDue={addTaskForm.defaultDue}
      onClose={closeAddTask}
      announce={announce}
    />
  );
}

function AddTaskDialogInner({
  courseId,
  defaultDue,
  onClose,
  announce,
}: {
  courseId: string | null;
  defaultDue: string;
  onClose: (createdTaskId?: string) => void;
  announce: (message: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    // No close() in a cleanup: it would fire "close" when React re-runs effects.
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      // showModal() focuses the first control (Close); start on the title instead.
      dialog.querySelector<HTMLInputElement>("#task-title")?.focus();
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    const due = String(data.get("due") ?? "");
    const notes = String(data.get("notes") ?? "").trim();
    const found = validate(title, due, notes);
    setErrors(found);

    const firstInvalid = FIELD_ORDER.find((name) => found[name]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const course = String(data.get("courseId") ?? "");
    const id = addTask({
      title,
      courseId: course === "" ? null : course,
      due: new Date(due).toISOString(),
      priority: String(data.get("priority")) as Priority,
      notes,
    });
    announce("Task added");
    onClose(id);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-task-title"
      onClose={() => onClose()}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-surface text-foreground backdrop:bg-ink/50 sm:m-auto sm:h-fit sm:max-h-[calc(100dvh-4rem)] sm:max-w-lg sm:rounded-xl sm:border sm:border-border sm:shadow-overlay"
    >
      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="add-task-title" className="text-2xl font-semibold">
            Add task
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="-mt-1 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <XMarkIcon aria-hidden="true" className="size-6" />
          </button>
        </div>

        {Object.keys(errors).length > 0 && (
          <p className="rounded-md border-2 border-danger px-3 py-2 text-sm font-medium">
            Check the highlighted fields and try again.
          </p>
        )}

        <Field id="task-title" label="Title (required)" hint={`Up to ${TITLE_MAX} characters.`} error={errors.title}>
          <input
            id="task-title"
            name="title"
            type="text"
            autoComplete="off"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={describedBy("task-title", errors.title, true)}
            className={cn(inputClass, "border-border-strong")}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="task-course" label="Course">
            <select
              id="task-course"
              name="courseId"
              defaultValue={courseId ?? ""}
              className={cn(inputClass, "border-border-strong")}
            >
              <option value="">No course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {c.title}
                </option>
              ))}
            </select>
          </Field>

          <Field id="task-priority" label="Priority">
            <select
              id="task-priority"
              name="priority"
              defaultValue="medium"
              className={cn(inputClass, "border-border-strong")}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </Field>
        </div>

        <Field id="task-due" label="Due date and time (required)" error={errors.due}>
          <input
            id="task-due"
            name="due"
            type="datetime-local"
            defaultValue={defaultDue}
            aria-invalid={errors.due ? true : undefined}
            aria-describedby={describedBy("task-due", errors.due)}
            className={cn(inputClass, "border-border-strong")}
          />
        </Field>

        <Field id="task-notes" label="Notes" hint={`Optional, up to ${NOTES_MAX} characters.`} error={errors.notes}>
          <textarea
            id="task-notes"
            name="notes"
            rows={4}
            aria-invalid={errors.notes ? true : undefined}
            aria-describedby={describedBy("task-notes", errors.notes, true)}
            className={cn(inputClass, "border-border-strong py-2")}
          />
        </Field>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-4 text-sm font-medium hover:bg-surface-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Add task
          </button>
        </div>
      </form>
    </dialog>
  );
}
