"use client";

import { useSyncExternalStore } from "react";
import type { Preference } from "@/lib/preferences";

/** Read a saved preference and get its setter. */
export function usePreference<T>(pref: Preference<T>): [T, (value: T) => void] {
  const value = useSyncExternalStore(pref.subscribe, pref.get, pref.getServer);
  return [value, pref.set];
}
