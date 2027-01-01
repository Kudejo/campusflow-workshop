import type { Metadata } from "next";
import { TasksView } from "@/components/tasks/tasks-view";

export const metadata: Metadata = { title: "Tasks" };

export default function TasksPage() {
  return (
    <div className="mx-auto w-full max-w-[800px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <header className="mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold lg:text-4xl">Tasks</h1>
        <p className="text-muted-foreground">Every task across your courses, filtered and sorted your way.</p>
      </header>
      <TasksView />
    </div>
  );
}
