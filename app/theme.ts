import { colorDark, colorLight } from "./seo/site";

export type Theme = "light" | "dark";

const storageKey = "theme";
const darkSchemeQuery = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

const themeColors: Record<Theme, string> = { light: colorLight, dark: colorDark };

export const themeBootScript = `try{var t=localStorage.getItem("${storageKey}");if(t==="light"||t==="dark"){document.documentElement.dataset.theme=t;document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=t==="dark"?"${colorDark}":"${colorLight}"})})}}catch(e){}`;

function syncThemeColor(theme: Theme) {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = themeColors[theme];
  });
}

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
  syncThemeColor(theme);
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
