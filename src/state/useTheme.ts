import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "bim-app:theme";
const listeners = new Set<() => void>();

function readInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

let current: Theme = readInitialTheme();

function apply(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

apply(current);

/**
 * The theme lives outside React because the 3D scene has to react to it too,
 * and the viewer is not part of the component tree.
 */
export function setTheme(theme: Theme) {
  if (theme === current) return;
  current = theme;
  localStorage.setItem(STORAGE_KEY, theme);
  apply(theme);
  for (const listener of listeners) listener();
}

export function getTheme() {
  return current;
}

export function subscribeToTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme() {
  return useSyncExternalStore(subscribeToTheme, getTheme, getTheme);
}
