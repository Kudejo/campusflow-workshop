import type { Course, Task } from "@/types";
import { addDays, isSameDay, startOfDay } from "@/lib/dates";
import { courses } from "@/lib/sample-data";

export interface TaskGroups {
  overdue: Task[];
  today: Task[];
  thisWeek: Task[];
  later: Task[];
  completedToday: Task[];
}

export function byDue(a: Task, b: Task): number {
  return new Date(a.due).getTime() - new Date(b.due).getTime();
}

export function isOverdue(task: Task, now: Date): boolean {
  return task.completedAt === null && new Date(task.due).getTime() < now.getTime();
}

export function groupTasks(tasks: Task[], now: Date): TaskGroups {
  const groups: TaskGroups = {
    overdue: [],
    today: [],
    thisWeek: [],
    later: [],
    completedToday: [],
  };
  const tomorrow = addDays(startOfDay(now), 1);
  const weekEnd = addDays(startOfDay(now), 8); // up to the end of day +7

  for (const task of tasks) {
    if (task.completedAt !== null) {
      if (isSameDay(new Date(task.completedAt), now)) groups.completedToday.push(task);
      continue;
    }
    const due = new Date(task.due);
    if (due.getTime() < now.getTime()) groups.overdue.push(task);
    else if (due < tomorrow) groups.today.push(task);
    else if (due < weekEnd) groups.thisWeek.push(task);
    else groups.later.push(task);
  }

  for (const list of Object.values(groups) as Task[][]) list.sort(byDue);
  return groups;
}

/** "2 of 5", or null when there are no subtasks. */
export function subtaskProgress(task: Task): string | null {
  if (task.subtasks.length === 0) return null;
  const done = task.subtasks.filter((s) => s.done).length;
  return `${done} of ${task.subtasks.length}`;
}

export function getCourse(courseId: string | null): Course | undefined {
  return courseId ? courses.find((c) => c.id === courseId) : undefined;
}

/** Minutes of focus logged on a task, in total and on the day of `now`. */
export function focusMinutes(task: Task, now: Date): { today: number; total: number } {
  let today = 0;
  let total = 0;
  for (const entry of task.focusLog ?? []) {
    total += entry.minutes;
    if (isSameDay(new Date(entry.at), now)) today += entry.minutes;
  }
  return { today, total };
}

/** Minutes of focus logged across all tasks on the day of `now`. */
export function focusedToday(tasks: Task[], now: Date): number {
  return tasks.reduce((sum, task) => sum + focusMinutes(task, now).today, 0);
}

export type TaskSort = "due-asc" | "due-desc" | "priority";

const priorityRank: Record<Task["priority"], number> = { high: 0, medium: 1, low: 2 };

/** A comparator for the chosen sort. Priority sorts high first, then by due date. */
export function taskComparator(sort: TaskSort): (a: Task, b: Task) => number {
  if (sort === "due-desc") return (a, b) => byDue(b, a);
  if (sort === "priority")
    return (a, b) => priorityRank[a.priority] - priorityRank[b.priority] || byDue(a, b);
  return byDue;
}

/** Minutes of focus logged across all tasks from `weekStart` (inclusive) for seven days. */
export function focusedThisWeek(tasks: Task[], weekStart: Date): number {
  const end = addDays(weekStart, 7).getTime();
  let sum = 0;
  for (const task of tasks) {
    for (const entry of task.focusLog ?? []) {
      const at = Date.parse(entry.at);
      if (at >= weekStart.getTime() && at < end) sum += entry.minutes;
    }
  }
  return sum;
}
