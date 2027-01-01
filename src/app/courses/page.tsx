import type { Metadata } from "next";
import { CoursesView } from "@/components/courses/courses-view";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <div className="mx-auto w-full max-w-[800px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <header className="mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold lg:text-4xl">Courses</h1>
        <p className="text-muted-foreground">Each course with its classes and open tasks.</p>
      </header>
      <CoursesView />
    </div>
  );
}
