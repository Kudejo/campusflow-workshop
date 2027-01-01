export type ThemePreference = "system" | "light" | "dark";

export const THEME_KEY = "campusflow:theme";

/**
 * Runs in <head> before the first paint so a saved Light or Dark choice never flashes.
 * Keep it tiny and dependency-free.
 */
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function readTheme(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

/** Apply and save the preference. Returns false if it couldn't be saved. */
export function writeTheme(preference: ThemePreference): boolean {
  const root = document.documentElement;
  if (preference === "system") delete root.dataset.theme;
  else root.dataset.theme = preference;
  try {
    if (preference === "system") window.localStorage.removeItem(THEME_KEY);
    else window.localStorage.setItem(THEME_KEY, preference);
    return true;
  } catch {
    return false;
  }
}
