/**
 * Small preferences saved in localStorage and read with useSyncExternalStore.
 * Each preference returns its default on the server and while hydrating.
 */
export interface Preference<T> {
  subscribe: (listener: () => void) => () => void;
  get: () => T;
  getServer: () => T;
  set: (value: T) => void;
}

function createPreference<T>(
  key: string,
  fallback: T,
  parse: (raw: string) => T | undefined,
  serialize: (value: T) => string,
): Preference<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T = fallback;

  function read(): T {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      // Storage unavailable: keep the default.
    }
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedValue = raw === null ? fallback : (parse(raw) ?? fallback);
    }
    return cachedValue;
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      const onStorage = (event: StorageEvent) => {
        if (event.key === key) listener();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    get: read,
    getServer: () => fallback,
    set(value) {
      try {
        window.localStorage.setItem(key, serialize(value));
      } catch {
        // Not saved, but still applied for this visit below.
        cachedRaw = serialize(value);
        cachedValue = value;
      }
      for (const listener of listeners) listener();
    },
  };
}

export const FOCUS_GOAL_MIN = 30;
export const FOCUS_GOAL_MAX = 3000;

/** Whether the desktop Week Pulse sidebar is collapsed to a thin strip. */
export const pulseCollapsedPref = createPreference<boolean>(
  "campusflow:pulse-collapsed",
  false,
  (raw) => (raw === "true" ? true : raw === "false" ? false : undefined),
  String,
);

/** Weekly focus goal in minutes. */
export const focusGoalPref = createPreference<number>(
  "campusflow:focus-goal",
  300,
  (raw) => {
    const n = Number(raw);
    return Number.isInteger(n) && n >= FOCUS_GOAL_MIN && n <= FOCUS_GOAL_MAX ? n : undefined;
  },
  String,
);
