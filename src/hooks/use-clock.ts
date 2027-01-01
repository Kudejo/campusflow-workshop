"use client";

import { useSyncExternalStore } from "react";

// One shared clock that ticks on each minute boundary while anything is subscribed.
let current: Date | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function tick() {
  current = new Date();
  for (const listener of listeners) listener();
  timer = setTimeout(tick, 60_000 - (current.getSeconds() * 1000 + current.getMilliseconds()));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === null) queueMicrotask(tick);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
}

/** The current time, updated every minute after mount. Null on the server and while hydrating. */
export function useClock(): Date | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
