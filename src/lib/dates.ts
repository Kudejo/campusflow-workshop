const LOCALE = "en-GB";

const timeFormat = new Intl.DateTimeFormat(LOCALE, {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const longDateFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const weekdayShortFormat = new Intl.DateTimeFormat(LOCALE, { weekday: "short" });
const dayMonthFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
});
const shortDayFormat = new Intl.DateTimeFormat(LOCALE, {
  weekday: "short",
  day: "numeric",
  month: "short",
});

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** "14:00" */
export function formatTime(date: Date): string {
  return timeFormat.format(date);
}

/** "Wednesday 18 December" */
export function formatLongDate(date: Date): string {
  return longDateFormat.format(date).replace(",", "");
}

/** "Thu 19 Dec" */
export function formatShortDay(date: Date): string {
  return shortDayFormat.format(date).replace(",", "");
}

/** "Today · 23:59", "Tomorrow · 10:00", "Yesterday · 17:00", "Thu · 14:00" or "18 Dec". */
export function formatDue(due: string | Date, now: Date): string {
  const date = typeof due === "string" ? new Date(due) : due;
  const today = startOfDay(now);
  const dayDiff = Math.round(
    (startOfDay(date).getTime() - today.getTime()) / 86_400_000,
  );
  const time = formatTime(date);

  if (dayDiff === 0) return `Today · ${time}`;
  if (dayDiff === 1) return `Tomorrow · ${time}`;
  if (dayDiff === -1) return `Yesterday · ${time}`;
  if (dayDiff > 1 && dayDiff < 7) return `${weekdayShortFormat.format(date)} · ${time}`;
  return dayMonthFormat.format(date);
}

/** Monday = 1 … Sunday = 7 */
export function isoWeekday(date: Date): number {
  const day = date.getDay();
  return day === 0 ? 7 : day;
}

/** Monday 00:00 of the week containing `date`. */
export function startOfWeek(date: Date): Date {
  return addDays(startOfDay(date), 1 - isoWeekday(date));
}

/** A date on `day` at "HH:MM". */
export function atTime(day: Date, hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
}

/** Minutes since midnight. */
export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}
