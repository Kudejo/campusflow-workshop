import type { Priority, Task } from "@/types";
import { createSampleTasks } from "@/lib/sample-data";
import { loadTasks, saveTasks } from "@/lib/storage";

export type TaskState =
  | { status: "loading" }
  | {
      status: "ready";
      tasks: Task[];
      /** Captured when the store starts and refreshed on every change. */
      now: Date;
      /** A non-blocking message about saving, or null. */
      notice: string | null;
    };

type ReadyState = Extract<TaskState, { status: "ready" }>;

/** Constant so prerendered HTML never depends on the current time. */
const SERVER_SNAPSHOT: TaskState = { status: "loading" };

const NOTICE_CORRUPT =
  "Your saved tasks couldn't be read, so sample tasks are shown. Your next change will replace the saved data.";
const NOTICE_UNAVAILABLE =
  "This browser isn't letting CampusFlow save, so changes will be lost when you reload.";

let state: TaskState = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/** Create the browser state once, on the first subscription. */
function init() {
  if (state.status === "ready") return;
  const now = new Date();
  const loaded = loadTasks();

  if (loaded.kind === "ok") {
    state = { status: "ready", tasks: loaded.tasks, now, notice: null };
    return;
  }

  const tasks = createSampleTasks(now);
  let notice: string | null = null;
  if (loaded.kind === "empty") {
    if (!saveTasks(tasks)) notice = NOTICE_UNAVAILABLE;
  } else if (loaded.kind === "corrupt") {
    // Don't overwrite the corrupt data until the user makes a change.
    notice = NOTICE_CORRUPT;
  } else {
    notice = NOTICE_UNAVAILABLE;
  }
  state = { status: "ready", tasks, now, notice };
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (state.status === "loading") {
    init();
    // Notify after subscription so this component re-reads the ready snapshot.
    queueMicrotask(emit);
  }
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): TaskState {
  return state;
}

export function getServerSnapshot(): TaskState {
  return SERVER_SNAPSHOT;
}

/** Apply a change to the task list, save it and notify subscribers. */
function updateTasks(change: (tasks: Task[], now: Date) => Task[]) {
  if (state.status !== "ready") return;
  const now = new Date();
  const tasks = change(state.tasks, now);
  const saved = saveTasks(tasks);
  const notice: ReadyState["notice"] = saved
    ? state.notice === NOTICE_CORRUPT
      ? null
      : state.notice
    : NOTICE_UNAVAILABLE;
  state = { status: "ready", tasks, now, notice };
  emit();
}

export function setTaskDone(id: string, done: boolean) {
  updateTasks((tasks, now) =>
    tasks.map((t) =>
      t.id === id ? { ...t, completedAt: done ? now.toISOString() : null } : t,
    ),
  );
}

export interface NewTaskInput {
  title: string;
  courseId: string | null;
  /** ISO date string. */
  due: string;
  priority: Priority;
  notes: string;
}

/** Add a task and return its id. */
export function addTask(input: NewTaskInput): string {
  const id = crypto.randomUUID();
  updateTasks((tasks) => [
    ...tasks,
    { id, ...input, subtasks: [], completedAt: null, focusLog: [] },
  ]);
  return id;
}

export function logFocus(id: string, minutes: number) {
  if (minutes <= 0) return;
  updateTasks((tasks, now) =>
    tasks.map((t) =>
      t.id === id
        ? { ...t, focusLog: [...(t.focusLog ?? []), { at: now.toISOString(), minutes }] }
        : t,
    ),
  );
}

export function dismissNotice() {
  if (state.status !== "ready" || state.notice === null) return;
  state = { ...state, notice: null };
  emit();
}
