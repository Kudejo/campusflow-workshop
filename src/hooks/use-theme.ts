"use client";

import { useCallback, useSyncExternalStore } from "react";
import { readTheme, THEME_KEY, writeTheme, type ThemePreference } from "@/lib/theme";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other open tabs in step.
  function onStorage(event: StorageEvent) {
    if (event.key !== THEME_KEY) return;
    writeTheme(readTheme());
    listener();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The saved appearance preference and a setter. "system" on the server. */
export function useTheme(): [ThemePreference, (preference: ThemePreference) => void] {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "system" as const);
  const setTheme = useCallback((preference: ThemePreference) => {
    writeTheme(preference);
    for (const listener of listeners) listener();
  }, []);
  return [theme, setTheme];
}
