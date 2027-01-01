"use client";

import { PauseIcon, PlayIcon, StopIcon } from "@heroicons/react/20/solid";
import { useUI } from "@/components/app-shell/ui-context";
import { useTasks } from "@/hooks/use-tasks";
import { formatCountdown, useFocus } from "./focus-context";

/** The running focus session, pinned on screen on every page. */
export function FocusBar() {
  const { session, elapsedMs, pause, resume, stop } = useFocus();
  const { openTask } = useUI();
  const state = useTasks();

  if (!session || state.status !== "ready") return null;
  const task = state.tasks.find((t) => t.id === session.taskId);
  const remaining = session.durationMs - elapsedMs;
  const progress = Math.min(1, elapsedMs / session.durationMs);
  const paused = session.startedAt === null;

  const iconButton =
    "flex size-11 shrink-0 items-center justify-center rounded-full text-primary-foreground hover:bg-primary-foreground/15";

  return (
    <section
      aria-label="Focus session"
      className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 overflow-hidden rounded-xl bg-primary text-primary-foreground shadow-overlay md:inset-x-auto md:bottom-4 md:left-20 md:w-[360px] lg:left-[16.5rem]"
    >
      <div className="flex items-center gap-2 py-1.5 pr-1.5 pl-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-xs opacity-80">{paused ? "Focus paused" : "Focusing on"}</span>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(e) => openTask(session.taskId, e.currentTarget)}
            className="truncate rounded-sm text-left text-sm font-semibold hover:underline"
          >
            {task?.title ?? "Task"}
          </button>
        </div>
        <span
          role="timer"
          aria-label={`${formatCountdown(remaining)} remaining`}
          className="font-display text-2xl font-semibold tabular-nums"
        >
          {formatCountdown(remaining)}
        </span>
        <button
          type="button"
          onClick={paused ? resume : pause}
          aria-label={paused ? "Resume focus session" : "Pause focus session"}
          className={iconButton}
        >
          {paused ? <PlayIcon aria-hidden="true" className="size-5" /> : <PauseIcon aria-hidden="true" className="size-5" />}
        </button>
        <button type="button" onClick={stop} aria-label="Stop focus session and log time" className={iconButton}>
          <StopIcon aria-hidden="true" className="size-5" />
        </button>
      </div>
      <div aria-hidden="true" className="h-1 bg-primary-foreground/20">
        <div className="h-full origin-left bg-primary-foreground transition-transform duration-1000 ease-linear" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </section>
  );
}
