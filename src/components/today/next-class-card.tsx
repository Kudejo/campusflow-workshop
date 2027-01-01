import Link from "next/link";
import { useId } from "react";
import { ArrowRightIcon, MapPinIcon } from "@heroicons/react/16/solid";
import { formatShortDay, formatTime, isSameDay, addDays } from "@/lib/dates";
import { nextSessions, sessionKindLabel } from "@/lib/schedule";
import { getCourse } from "@/lib/tasks";
import { cn } from "@/lib/utils";

function dayLabel(start: Date, now: Date): string {
  if (isSameDay(start, now)) return "Today";
  if (isSameDay(start, addDays(now, 1))) return "Tomorrow";
  return formatShortDay(start);
}

interface NextClassCardProps {
  now: Date;
  headingLevel?: 2 | 3;
  /** "plain" drops the card frame, for use inside another panel. */
  variant?: "card" | "plain";
}

export function NextClassCard({ now, headingLevel = 2, variant = "card" }: NextClassCardProps) {
  const upcoming = nextSessions(now, 2);
  const headingId = useId();
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "flex flex-col gap-3",
        variant === "card" && "rounded-lg border border-border bg-surface p-4",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Heading
          id={headingId}
          className={headingLevel === 2 ? "text-xl font-semibold" : "font-sans text-sm font-semibold"}
        >
          Next class
        </Heading>
        <Link
          href="/schedule"
          className="-mr-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-medium text-primary hover:underline"
        >
          Week view
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </div>
      {upcoming.length === 0 ? (
        <p className="text-sm text-muted-foreground">No classes in the next two weeks.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {upcoming.map(({ session, start, end }) => {
            const course = getCourse(session.courseId);
            return (
              <li
                key={`${session.id}-${start.toISOString()}`}
                data-course={course?.color}
                className="course-tint course-border flex flex-col gap-0.5 rounded-md border-l-[3px] px-3 py-2.5"
              >
                <p className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className="font-semibold whitespace-nowrap">{course?.code}</span>
                  <span className="text-sm tabular-nums">
                    {dayLabel(start, now)} · {formatTime(start)}–{formatTime(end)}
                  </span>
                </p>
                <p className="text-sm">{course?.title}</p>
                <p className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPinIcon aria-hidden="true" className="size-4 shrink-0" />
                  {sessionKindLabel[session.kind]} · {session.location}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
