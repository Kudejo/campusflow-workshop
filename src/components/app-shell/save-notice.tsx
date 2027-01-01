"use client";

import { ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/20/solid";
import { useTasks } from "@/hooks/use-tasks";
import { dismissNotice } from "@/lib/task-store";

/** A non-blocking message when saved tasks can't be read or saved. */
export function SaveNotice() {
  const state = useTasks();
  if (state.status !== "ready" || !state.notice) return null;

  return (
    <div className="px-4 pt-4 sm:px-6 lg:px-10">
      <div
        role="status"
        className="mx-auto flex max-w-[800px] items-start gap-3 rounded-lg border border-border-strong/50 bg-surface px-4 py-3 text-sm"
      >
        <ExclamationTriangleIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
        <p className="flex-1">{state.notice}</p>
        <button
          type="button"
          onClick={dismissNotice}
          aria-label="Dismiss message"
          className="-my-2.5 -mr-2.5 flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-muted hover:text-foreground"
        >
          <XMarkIcon aria-hidden="true" className="size-5" />
        </button>
      </div>
    </div>
  );
}
