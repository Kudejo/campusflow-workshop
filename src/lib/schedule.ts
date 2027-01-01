import type { ClassSession } from "@/types";
import { addDays, atTime, isoWeekday, startOfDay } from "@/lib/dates";
import { classSessions } from "@/lib/sample-data";

export interface SessionOccurrence {
  session: ClassSession;
  start: Date;
  end: Date;
}

export function sessionsOn(day: Date, sessions: ClassSession[] = classSessions): SessionOccurrence[] {
  const weekday = isoWeekday(day);
  return sessions
    .filter((s) => s.weekday === weekday)
    .map((session) => ({
      session,
      start: atTime(day, session.start),
      end: atTime(day, session.end),
    }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** The next `count` class sessions starting after `now`, looking up to two weeks ahead. */
export function nextSessions(now: Date, count = 2, sessions: ClassSession[] = classSessions): SessionOccurrence[] {
  const result: SessionOccurrence[] = [];
  const today = startOfDay(now);
  for (let offset = 0; offset < 14 && result.length < count; offset++) {
    for (const occurrence of sessionsOn(addDays(today, offset), sessions)) {
      if (occurrence.start.getTime() > now.getTime()) result.push(occurrence);
      if (result.length === count) break;
    }
  }
  return result;
}

export const sessionKindLabel: Record<ClassSession["kind"], string> = {
  lecture: "Lecture",
  lab: "Lab",
  tutorial: "Tutorial",
};
