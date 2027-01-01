"use client";

import type { ReactNode } from "react";
import type { Course, Priority } from "@/types";
import type { TaskSort } from "@/lib/tasks";

export type CourseFilter = "all" | "none" | string;
export type StatusFilter = "open" | "completed" | "all";
export type PriorityFilter = "any" | Priority;

export interface TaskFilterValues {
  course: CourseFilter;
  status: StatusFilter;
  priority: PriorityFilter;
  sort: TaskSort;
}

export const DEFAULT_FILTERS: TaskFilterValues = {
  course: "all",
  status: "open",
  priority: "any",
  sort: "due-asc",
};

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

const selectClass =
  "min-h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-foreground";

interface TaskFiltersProps {
  values: TaskFilterValues;
  courses: Course[];
  onChange: (values: TaskFilterValues) => void;
}

/** Four labelled selects: course, status, priority and sort. */
export function TaskFilters({ values, courses, onChange }: TaskFiltersProps) {
  return (
    <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-4">
      <Field id="filter-course" label="Course">
        <select
          id="filter-course"
          value={values.course}
          onChange={(e) => onChange({ ...values, course: e.target.value })}
          className={selectClass}
        >
          <option value="all">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} · {c.title}
            </option>
          ))}
          <option value="none">No course</option>
        </select>
      </Field>
      <Field id="filter-status" label="Status">
        <select
          id="filter-status"
          value={values.status}
          onChange={(e) => onChange({ ...values, status: e.target.value as StatusFilter })}
          className={selectClass}
        >
          <option value="open">Open</option>
          <option value="completed">Completed</option>
          <option value="all">All</option>
        </select>
      </Field>
      <Field id="filter-priority" label="Priority">
        <select
          id="filter-priority"
          value={values.priority}
          onChange={(e) => onChange({ ...values, priority: e.target.value as PriorityFilter })}
          className={selectClass}
        >
          <option value="any">Any</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </Field>
      <Field id="filter-sort" label="Sort">
        <select
          id="filter-sort"
          value={values.sort}
          onChange={(e) => onChange({ ...values, sort: e.target.value as TaskSort })}
          className={selectClass}
        >
          <option value="due-asc">Due soonest</option>
          <option value="due-desc">Due latest</option>
          <option value="priority">Priority</option>
        </select>
      </Field>
    </div>
  );
}
