import type { Task } from "@/types";

export const STORAGE_KEY = "campusflow:v1";

interface StoredData {
  version: 1;
  tasks: Task[];
}

export type LoadResult =
  | { kind: "ok"; tasks: Task[] }
  | { kind: "empty" }
  | { kind: "corrupt" }
  | { kind: "unavailable" };

const isString = (v: unknown): v is string => typeof v === "string";
const isIsoDate = (v: unknown): v is string => isString(v) && !Number.isNaN(Date.parse(v));
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function isSubtask(v: unknown): boolean {
  return isObject(v) && isString(v.id) && isString(v.title) && typeof v.done === "boolean";
}

function isFocusEntry(v: unknown): boolean {
  return isObject(v) && isIsoDate(v.at) && typeof v.minutes === "number" && v.minutes >= 0;
}

function isTask(v: unknown): v is Task {
  return (
    isObject(v) &&
    isString(v.id) &&
    isString(v.title) &&
    (v.courseId === null || isString(v.courseId)) &&
    isIsoDate(v.due) &&
    (v.priority === "low" || v.priority === "medium" || v.priority === "high") &&
    isString(v.notes) &&
    Array.isArray(v.subtasks) &&
    v.subtasks.every(isSubtask) &&
    (v.completedAt === null || isIsoDate(v.completedAt)) &&
    (v.focusLog === undefined || (Array.isArray(v.focusLog) && v.focusLog.every(isFocusEntry)))
  );
}

export function isStoredData(v: unknown): v is StoredData {
  return isObject(v) && v.version === 1 && Array.isArray(v.tasks) && v.tasks.every(isTask);
}

export function loadTasks(): LoadResult {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { kind: "unavailable" };
  }
  if (raw === null) return { kind: "empty" };
  try {
    const parsed: unknown = JSON.parse(raw);
    return isStoredData(parsed) ? { kind: "ok", tasks: parsed.tasks } : { kind: "corrupt" };
  } catch {
    return { kind: "corrupt" };
  }
}

/** Returns false when the browser refuses to save (private mode, quota, disabled). */
export function saveTasks(tasks: Task[]): boolean {
  try {
    const data: StoredData = { version: 1, tasks };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
