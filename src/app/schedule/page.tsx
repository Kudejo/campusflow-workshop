import type { Metadata } from "next";
import { ScheduleView } from "@/components/schedule/schedule-view";

export const metadata: Metadata = { title: "Schedule" };

export default function SchedulePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <header className="mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold lg:text-4xl">Schedule</h1>
        <p className="text-muted-foreground">Your classes and deadlines, week by week.</p>
      </header>
      <ScheduleView />
    </div>
  );
}
