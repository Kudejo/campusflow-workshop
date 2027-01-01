"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  use,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface UIContextValue {
  selectedTaskId: string | null;
  openTask: (taskId: string, trigger?: HTMLElement | null) => void;
  closeTask: () => void;
  /** The add-task form, when open: the course to preselect and the default due value. */
  addTaskForm: { courseId: string | null; defaultDue: string } | null;
  openAddTask: (trigger: HTMLElement | null, courseId?: string | null) => void;
  /** Close the form. Pass a new task id to open its details instead of returning focus. */
  closeAddTask: (createdTaskId?: string) => void;
  /** The Week Pulse drawer used below 1280 px. */
  pulseDrawerOpen: boolean;
  openPulseDrawer: (trigger: HTMLElement | null) => void;
  closePulseDrawer: () => void;
  /** Close the drawer and show a task; closing the task returns focus to the drawer's button. */
  openTaskFromPulseDrawer: (taskId: string) => void;
  /** Read a short message to screen readers through a polite live region. */
  announce: (message: string) => void;
}

/** Today at 23:59 as a datetime-local value ("2027-01-04T23:59"). Call from event handlers only. */
function defaultDueValue(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T23:59`;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // The selection remembers the route it was made on, so it clears itself on navigation.
  const [selection, setSelection] = useState<{ taskId: string; pathname: string } | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [addTaskForm, setAddTaskForm] = useState<UIContextValue["addTaskForm"]>(null);
  const addTriggerRef = useRef<HTMLElement | null>(null);
  const [pulseDrawerOpen, setPulseDrawerOpen] = useState(false);
  const pulseTriggerRef = useRef<HTMLElement | null>(null);
  const [announcement, setAnnouncement] = useState({ message: "", key: 0 });

  const selectedTaskId = selection?.pathname === pathname ? selection.taskId : null;

  const openTask = useCallback(
    (taskId: string, trigger?: HTMLElement | null) => {
      triggerRef.current = trigger ?? null;
      setSelection({ taskId, pathname });
    },
    [pathname],
  );

  const closeTask = useCallback(() => {
    setSelection(null);
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger?.isConnected) requestAnimationFrame(() => trigger.focus());
  }, []);

  const openAddTask = useCallback((trigger: HTMLElement | null, courseId: string | null = null) => {
    addTriggerRef.current = trigger;
    setAddTaskForm({ courseId, defaultDue: defaultDueValue() });
  }, []);

  const closeAddTask = useCallback(
    (createdTaskId?: string) => {
      setAddTaskForm(null);
      const trigger = addTriggerRef.current;
      addTriggerRef.current = null;
      if (createdTaskId) {
        // Show the new task; closing its details returns focus to the Add task button.
        triggerRef.current = trigger;
        setSelection({ taskId: createdTaskId, pathname });
      } else if (trigger?.isConnected) {
        requestAnimationFrame(() => trigger.focus());
      }
    },
    [pathname],
  );

  const openPulseDrawer = useCallback((trigger: HTMLElement | null) => {
    pulseTriggerRef.current = trigger;
    setPulseDrawerOpen(true);
  }, []);

  const closePulseDrawer = useCallback(() => {
    setPulseDrawerOpen(false);
    const trigger = pulseTriggerRef.current;
    pulseTriggerRef.current = null;
    if (trigger?.isConnected) requestAnimationFrame(() => trigger.focus());
  }, []);

  const openTaskFromPulseDrawer = useCallback(
    (taskId: string) => {
      setPulseDrawerOpen(false);
      triggerRef.current = pulseTriggerRef.current;
      pulseTriggerRef.current = null;
      setSelection({ taskId, pathname });
    },
    [pathname],
  );

  const announce = useCallback((message: string) => {
    setAnnouncement((prev) => ({ message, key: prev.key + 1 }));
  }, []);

  const value = useMemo(
    () => ({
      selectedTaskId,
      openTask,
      closeTask,
      addTaskForm,
      openAddTask,
      closeAddTask,
      pulseDrawerOpen,
      openPulseDrawer,
      closePulseDrawer,
      openTaskFromPulseDrawer,
      announce,
    }),
    [
      selectedTaskId,
      openTask,
      closeTask,
      addTaskForm,
      openAddTask,
      closeAddTask,
      pulseDrawerOpen,
      openPulseDrawer,
      closePulseDrawer,
      openTaskFromPulseDrawer,
      announce,
    ],
  );

  return (
    <UIContext value={value}>
      {children}
      <div role="status" aria-live="polite" className="sr-only">
        {/* A new key re-mounts the text so a repeated message is announced again. */}
        <span key={announcement.key}>{announcement.message}</span>
      </div>
    </UIContext>
  );
}

export function useUI(): UIContextValue {
  const value = use(UIContext);
  if (!value) throw new Error("useUI must be used inside <UIProvider>");
  return value;
}
