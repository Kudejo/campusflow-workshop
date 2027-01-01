"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useUI } from "@/components/app-shell/ui-context";
import { logFocus } from "@/lib/task-store";

interface FocusSession {
  taskId: string;
  durationMs: number;
  /** Time (ms) elapsed before the current run. */
  elapsedMs: number;
  /** When the current run started (ms), or null while paused. */
  startedAt: number | null;
}

interface FocusContextValue {
  session: FocusSession | null;
  /** Elapsed milliseconds, refreshed every second while running. */
  elapsedMs: number;
  start: (taskId: string, minutes: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

const FocusContext = createContext<FocusContextValue | null>(null);

function elapsedAt(session: FocusSession, nowMs: number): number {
  return session.elapsedMs + (session.startedAt === null ? 0 : Math.max(0, nowMs - session.startedAt));
}

function minutesLabel(minutes: number): string {
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}

export function FocusProvider({ children }: { children: ReactNode }) {
  const { announce } = useUI();
  const [session, setSession] = useState<FocusSession | null>(null);
  // The last tick time. Updated only from event handlers and the interval, never while rendering.
  const [tick, setTick] = useState(0);

  const finish = useCallback(
    (ended: FocusSession, elapsedMs: number, completed: boolean) => {
      const minutes = Math.floor(elapsedMs / 60_000);
      logFocus(ended.taskId, minutes);
      setSession(null);
      if (completed) announce(`Focus session complete. ${minutesLabel(minutes)} logged.`);
      else announce(minutes > 0 ? `Focus session stopped. ${minutesLabel(minutes)} logged.` : "Focus session stopped.");
    },
    [announce],
  );

  useEffect(() => {
    if (!session || session.startedAt === null) return;
    const id = setInterval(() => {
      const now = Date.now();
      const elapsed = elapsedAt(session, now);
      if (elapsed >= session.durationMs) finish(session, session.durationMs, true);
      else setTick(now);
    }, 1000);
    return () => clearInterval(id);
  }, [session, finish]);

  const start = useCallback(
    (taskId: string, minutes: number) => {
      const now = Date.now();
      setTick(now);
      setSession({ taskId, durationMs: minutes * 60_000, elapsedMs: 0, startedAt: now });
      announce(`Focus session started: ${minutesLabel(minutes)}.`);
    },
    [announce],
  );

  const pause = useCallback(() => {
    const now = Date.now();
    setTick(now);
    setSession((s) => (s && s.startedAt !== null ? { ...s, elapsedMs: elapsedAt(s, now), startedAt: null } : s));
  }, []);

  const resume = useCallback(() => {
    const now = Date.now();
    setTick(now);
    setSession((s) => (s && s.startedAt === null ? { ...s, startedAt: now } : s));
  }, []);

  const stop = useCallback(() => {
    if (!session) return;
    finish(session, elapsedAt(session, Date.now()), false);
  }, [session, finish]);

  const value = useMemo(
    () => ({
      session,
      elapsedMs: session ? Math.min(elapsedAt(session, tick), session.durationMs) : 0,
      start,
      pause,
      resume,
      stop,
    }),
    [session, tick, start, pause, resume, stop],
  );

  return <FocusContext value={value}>{children}</FocusContext>;
}

export function useFocus(): FocusContextValue {
  const value = use(FocusContext);
  if (!value) throw new Error("useFocus must be used inside <FocusProvider>");
  return value;
}

/** "24:59" */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
