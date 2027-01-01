"use client";

import { useEffect, useRef } from "react";
import { ChartBarIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { useUI } from "@/components/app-shell/ui-context";
import { cn } from "@/lib/utils";
import { WeekPulseContent } from "./week-pulse-content";

/** Below 1280 px: Week Pulse in a modal drawer that slides in from the right. */
export function WeekPulseDrawer() {
  const { pulseDrawerOpen, closePulseDrawer, openTaskFromPulseDrawer } = useUI();
  if (!pulseDrawerOpen) return null;
  return <DrawerDialog onClose={closePulseDrawer} onOpenTask={openTaskFromPulseDrawer} />;
}

function DrawerDialog({ onClose, onOpenTask }: { onClose: () => void; onOpenTask: (id: string) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // No close() in a cleanup: it would fire "close" when React re-runs effects.
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="week-pulse-drawer-title"
      onClose={onClose}
      className={cn(
        "m-0 ml-auto h-dvh max-h-none w-[min(340px,100%)] max-w-none overflow-y-auto border-l border-border bg-surface px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-foreground backdrop:bg-ink/40",
        "transition-transform duration-200 ease-out starting:translate-x-full",
      )}
    >
      <div className="mb-5 flex items-center justify-between gap-2">
        <h2 id="week-pulse-drawer-title" className="inline-flex items-center gap-2 text-lg font-semibold">
          <ChartBarIcon aria-hidden="true" className="size-6" />
          Week Pulse
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close Week Pulse"
          className="-mr-2 flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-surface-muted hover:text-foreground"
        >
          <XMarkIcon aria-hidden="true" className="size-6" />
        </button>
      </div>
      <WeekPulseContent onOpenTask={(id) => onOpenTask(id)} />
    </dialog>
  );
}
