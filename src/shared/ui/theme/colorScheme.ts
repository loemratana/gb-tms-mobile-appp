import { useSyncExternalStore } from "react";
import { Appearance } from "react-native";

import tokens from "./tokens.json";

export type ColorSchemeName = "light" | "dark";

type TokenTree = { [key: string]: string | TokenTree };

/** Plain JSON data only, so a JSON round-trip is a complete deep copy. */
function copyTokens<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function readSystemScheme(): ColorSchemeName {
  return Appearance.getColorScheme() === "dark" ? "dark" : "light";
}

function tokensFor(scheme: ColorSchemeName): typeof tokens.color {
  return scheme === "dark" ? tokens.colorDark : tokens.color;
}

/** Copies `source` into `target` key by key, so objects other modules already hold stay current. */
export function assignDeep(target: TokenTree, source: TokenTree): void {
  for (const [key, value] of Object.entries(source)) {
    const current = target[key];
    if (typeof value === "object" && typeof current === "object") {
      assignDeep(current, value);
    } else {
      target[key] = typeof value === "object" ? copyTokens(value) : value;
    }
  }
}

let currentScheme: ColorSchemeName = readSystemScheme();

/**
 * The active token set (`color` in light mode, `colorDark` in dark mode, same shape). It is one
 * long-lived object updated in place when the phone's appearance changes, so `colors`, `palette`
 * and the other JS tokens — which read from it — always return the current scheme's values.
 */
export const themeTokens: typeof tokens.color = copyTokens(tokensFor(currentScheme));

const listeners = new Set<() => void>();
/** Theme modules that keep their own derived copies (e.g. `palette`) refresh themselves here. */
const refreshers: ((scheme: ColorSchemeName) => void)[] = [];

export function registerSchemeRefresher(refresh: (scheme: ColorSchemeName) => void): void {
  refreshers.push(refresh);
}

export function getColorScheme(): ColorSchemeName {
  return currentScheme;
}

/** True while the dark token set is active. A function, not a constant: the answer can change at runtime. */
export function isDarkMode(): boolean {
  return currentScheme === "dark";
}

function applyColorScheme(scheme: ColorSchemeName): void {
  if (scheme === currentScheme) return;
  currentScheme = scheme;
  assignDeep(themeTokens as unknown as TokenTree, tokensFor(scheme) as unknown as TokenTree);
  for (const refresh of refreshers) refresh(scheme);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

Appearance.addChangeListener(({ colorScheme }) => {
  applyColorScheme(colorScheme === "dark" ? "dark" : "light");
});

/**
 * The active colour scheme, re-rendering when the phone switches between light and dark.
 * The root layout keys its content on this, so every screen redraws with the new tokens.
 */
export function useColorSchemeName(): ColorSchemeName {
  return useSyncExternalStore(subscribe, getColorScheme, getColorScheme);
}
