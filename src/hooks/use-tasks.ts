"use client";

import { useSyncExternalStore } from "react";
import {
  getServerSnapshot,
  getSnapshot,
  subscribe,
  type TaskState,
} from "@/lib/task-store";

/** Read the task store. "loading" on the server and during hydration. */
export function useTasks(): TaskState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
