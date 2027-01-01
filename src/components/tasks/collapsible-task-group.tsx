"use client";

import { ChevronDownIcon } from "@heroicons/react/20/solid";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { TaskGroup } from "./task-group";

type CollapsibleTaskGroupProps = Omit<
  ComponentProps<typeof TaskGroup>,
  "headingContent" | "hideList" | "id"
> & {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** A TaskGroup whose heading is a disclosure button that shows or hides the list. */
export function CollapsibleTaskGroup({
  id,
  title,
  tasks,
  open,
  onOpenChange,
  ...rest
}: CollapsibleTaskGroupProps) {
  return (
    <TaskGroup
      id={id}
      title={title}
      tasks={tasks}
      hideList={!open}
      headingContent={
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          onClick={() => onOpenChange(!open)}
          className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-md px-2 hover:bg-surface-muted"
        >
          <ChevronDownIcon
            aria-hidden="true"
            className={cn("size-5 transition-transform", !open && "-rotate-90")}
          />
          {title}
          <span className="font-sans text-sm font-normal text-muted-foreground tabular-nums">
            {tasks.length}
          </span>
        </button>
      }
      {...rest}
    />
  );
}
