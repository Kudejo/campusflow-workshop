"use client";

import { useState } from "react";
import { ExclamationCircleIcon } from "@heroicons/react/20/solid";
import type { Task } from "@/types";
import { useUI } from "@/components/app-shell/ui-context";
import { useTasks } from "@/hooks/use-tasks";
import { courses } from "@/lib/sample-data";
import { groupTasks, taskComparator } from "@/lib/tasks";
import { CollapsibleTaskGroup } from "./collapsible-task-group";
import { TaskGroup } from "./task-group";
import { DEFAULT_FILTERS, TaskFilters, type TaskFilterValues } from "./task-filters";

function matches(task: Task, f: TaskFilterValues): boolean {
  if (f.course === "none" && task.courseId !== null) return false;
  if (f.course !== "all" && f.course !== "none" && task.courseId !== f.course) return false;
  const done = task.completedAt !== null;
  if (f.status === "open" && done) return false;
  if (f.status === "completed" && !done) return false;
  if (f.priority !== "any" && task.priority !== f.priority) return false;
  return true;
}

export function TasksView() {
  const state = useTasks();
  const { selectedTaskId, openTask } = useUI();
  const [filters, setFilters] = useState<TaskFilterValues>(DEFAULT_FILTERS);
  const [completedOpen, setCompletedOpen] = useState(false);

  if (state.status !== "ready") {
    return (
      <div aria-busy="true" aria-label="Loading tasks" className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-lg bg-surface-muted" />
        ))}
      </div>
    );
  }

  const { now, tasks } = state;
  const filtered = tasks.filter((t) => matches(t, filters));
  const compare = taskComparator(filters.sort);
  const groups = groupTasks(filtered, now);
  const completed = filtered.filter((t) => t.completedAt !== null).sort(compare);
  for (const list of [groups.overdue, groups.today, groups.thisWeek, groups.later]) list.sort(compare);

  const isDefault =
    filters.course === DEFAULT_FILTERS.course &&
    filters.status === DEFAULT_FILTERS.status &&
    filters.priority === DEFAULT_FILTERS.priority &&
    filters.sort === DEFAULT_FILTERS.sort;
  const groupProps = { now, selectedTaskId, onOpenTask: openTask };

  function changeFilters(next: TaskFilterValues) {
    // Showing completed tasks opens the Completed group.
    if (next.status !== filters.status) setCompletedOpen(next.status !== "open");
    setFilters(next);
  }

  return (
    <div className="flex flex-col gap-6">
      <TaskFilters values={filters} courses={courses} onChange={changeFilters} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
          {filtered.length === 1 ? "1 task matches" : `${filtered.length} tasks match`}
        </p>
        <button
          type="button"
          onClick={() => changeFilters(DEFAULT_FILTERS)}
          disabled={isDefault}
          className="inline-flex min-h-11 items-center rounded-md border border-border-strong bg-surface px-4 text-sm font-medium hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Clear filters
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-border-strong/60 px-5 py-8">
          <p className="font-medium">No tasks match these filters</p>
          <p className="text-sm text-muted-foreground">Try another course or status, or clear the filters.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <TaskGroup id="tasks-overdue" title="Overdue" tasks={groups.overdue} icon={ExclamationCircleIcon} tone="danger" {...groupProps} />
          <TaskGroup id="tasks-today" title="Today" tasks={groups.today} {...groupProps} />
          <TaskGroup id="tasks-week" title="Next 7 days" tasks={groups.thisWeek} {...groupProps} />
          <TaskGroup id="tasks-later" title="Later" tasks={groups.later} {...groupProps} />
          {completed.length > 0 && (
            <CollapsibleTaskGroup
              id="tasks-completed"
              title="Completed"
              tasks={completed}
              open={completedOpen}
              onOpenChange={setCompletedOpen}
              {...groupProps}
            />
          )}
        </div>
      )}
    </div>
  );
}
