export type CourseColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface Course {
  id: string;
  /** Short code, e.g. "CHM 201". */
  code: string;
  title: string;
  color: CourseColor;
}

export type Priority = "low" | "medium" | "high";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

/** One finished (or stopped) focus session on a task. */
export interface FocusEntry {
  /** ISO date string of when the session ended. */
  at: string;
  minutes: number;
}

export interface Task {
  id: string;
  title: string;
  courseId: string | null;
  /** ISO date string. */
  due: string;
  priority: Priority;
  notes: string;
  subtasks: Subtask[];
  /** ISO date string, or null while the task is open. */
  completedAt: string | null;
  /** Focus sessions logged on this task. Missing in older saved data. */
  focusLog?: FocusEntry[];
}

/** 1 = Monday … 7 = Sunday. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface ClassSession {
  id: string;
  courseId: string;
  weekday: Weekday;
  /** "HH:MM", 24-hour. */
  start: string;
  /** "HH:MM", 24-hour. */
  end: string;
  location: string;
  kind: "lecture" | "lab" | "tutorial";
}
