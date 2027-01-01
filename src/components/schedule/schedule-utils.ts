import type { Task } from "@/types";
import { addDays, atTime, formatTime, isSameDay, minutesOfDay } from "@/lib/dates";
import { sessionsOn, type SessionOccurrence } from "@/lib/schedule";

export const DAY_START = 8 * 60; // 08:00
export const DAY_END = 18 * 60; // 18:00
export const HOUR_PX = 64;

export interface DayPlan {
  date: Date;
  classes: SessionOccurrence[];
  /** Open tasks due this day between 08:00 and 18:00. */
  deadlines: Task[];
  /** Open tasks due this day before 08:00 or after 18:00. */
  outside: Task[];
}

export function planWeek(weekStart: Date, days: number, tasks: Task[]): DayPlan[] {
  const open = tasks
    .filter((t) => t.completedAt === null)
    .sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(weekStart, i);
    const due = open.filter((t) => isSameDay(new Date(t.due), date));
    const inHours = (t: Task) => {
      const m = minutesOfDay(new Date(t.due));
      return m >= DAY_START && m <= DAY_END;
    };
    return {
      date,
      classes: sessionsOn(date),
      deadlines: due.filter(inHours),
      outside: due.filter((t) => !inHours(t)),
    };
  });
}

/** Pixel offset from the top of the grid for a time of day in minutes. */
export function offsetFor(minutes: number): number {
  return ((minutes - DAY_START) / 60) * HOUR_PX;
}

export function hourLabels(): string[] {
  const labels: string[] = [];
  for (let m = DAY_START; m <= DAY_END; m += 60) {
    labels.push(formatTime(atTime(new Date(2000, 0, 1), `${String(m / 60).padStart(2, "0")}:00`)));
  }
  return labels;
}
