import type { ComponentType, ReactNode, SVGProps } from "react";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";
import { TaskRow } from "./task-row";

interface TaskGroupProps {
  title: string;
  tasks: Task[];
  now: Date;
  headingLevel?: 2 | 3;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: "default" | "danger";
  emptyText?: string;
  /** Count shown next to the title. Defaults to the number of tasks. */
  count?: number;
  selectedTaskId?: string | null;
  onOpenTask?: (taskId: string, trigger: HTMLElement) => void;
  /** Replaces the heading text, e.g. with a disclosure button. */
  headingContent?: ReactNode;
  hideList?: boolean;
  id?: string;
}

export function TaskGroup({
  title,
  tasks,
  now,
  headingLevel = 2,
  icon: Icon,
  tone = "default",
  emptyText,
  count,
  selectedTaskId,
  onOpenTask,
  headingContent,
  hideList = false,
  id,
}: TaskGroupProps) {
  if (tasks.length === 0 && !emptyText && !headingContent) return null;

  const Heading = headingLevel === 2 ? "h2" : "h3";
  const shownCount = count ?? tasks.length;

  return (
    <section aria-labelledby={id ? `${id}-heading` : undefined} className="flex flex-col gap-2.5">
      <Heading
        id={id ? `${id}-heading` : undefined}
        className={cn(
          "flex items-center gap-2",
          headingLevel === 2 ? "text-xl font-semibold" : "font-sans text-base font-semibold",
          tone === "danger" ? "text-danger" : "text-foreground",
        )}
      >
        {headingContent ?? (
          <>
            {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
            {title}
            <span className="font-sans text-sm font-normal text-muted-foreground tabular-nums">
              {shownCount}
            </span>
          </>
        )}
      </Heading>

      {!hideList &&
        (tasks.length === 0 ? (
          emptyText ? (
            <p className="rounded-lg border border-dashed border-border-strong/60 px-4 py-5 text-sm text-muted-foreground">
              {emptyText}
            </p>
          ) : null
        ) : (
          <ul
            id={id ? `${id}-list` : undefined}
            className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface"
          >
            {tasks.map((task) => (
              <li key={task.id}>
                <TaskRow
                  task={task}
                  now={now}
                  selected={selectedTaskId === task.id}
                  onOpen={onOpenTask}
                />
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}
