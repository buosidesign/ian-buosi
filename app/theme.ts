export type Theme = "light" | "dark";

const storageKey = "theme";
const darkSchemeQuery = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

export const themeBootScript = `try{var t=localStorage.getItem("${storageKey}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function systemTheme(): Theme {
  return window.matchMedia(darkSchemeQuery).matches ? "dark" : "light";
}

export function readTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  return chosen === "light" || chosen === "dark" ? chosen : systemTheme();
}

export function serverTheme(): Theme {
  return "light";
}

function rememberTheme(theme: Theme) {
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    return;
  }
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((listener) => listener());
  rememberTheme(theme);
}

export function subscribeToTheme(listener: () => void) {
  const darkScheme = window.matchMedia(darkSchemeQuery);
  listeners.add(listener);
  darkScheme.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    darkScheme.removeEventListener("change", listener);
  };
}
