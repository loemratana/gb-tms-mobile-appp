import fs from "fs";
import path from "path";

import { ICON_MAP } from "./iconMap";
import { MATERIAL_SYMBOL_GLYPHS } from "./materialSymbolGlyphs";

// The app's Ionicons names — the same vocabulary `Icon` accepts.
const IONICON_NAMES = new Set(
  Object.keys(
    JSON.parse(
      fs.readFileSync(
        path.join(process.cwd(), "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json"),
        "utf8",
      ),
    ),
  ),
);

/** Every source file except tests and the icon map itself. */
function sourceFiles(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(fullPath);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$|iconMap\.ts$/.test(entry.name) ? [fullPath] : [];
  });
}

const ASSIGNMENT = /\b(?:[a-zA-Z]*[iI]con|name)\s*[=:]\s*\{?\s*"([a-z0-9]+(?:-[a-z0-9]+)*)"/g;
const TERNARY_BRANCHES = /\?\s*"([a-z0-9]+(?:-[a-z0-9]+)*)"\s*:\s*(?:"([a-z0-9]+(?:-[a-z0-9]+)*)")?/g;

/**
 * Icon names used in the app: string literals that are Ionicons names and sit where an icon goes —
 * `icon` / `name` props and `icon:` keys, plus both branches of a ternary on a line that deals with
 * an icon (e.g. `name={isOpen ? "eye-off-outline" : "eye-outline"}`).
 */
function usedIconNames(): Map<string, string> {
  const found = new Map<string, string>();
  const add = (name: string | undefined, file: string) => {
    if (name && IONICON_NAMES.has(name) && !found.has(name)) found.set(name, path.relative(process.cwd(), file));
  };
  for (const file of sourceFiles(path.join(process.cwd(), "src"))) {
    const text = fs.readFileSync(file, "utf8");
    if (!/\bIcon\b|IconName|icon:/.test(text)) continue;
    for (const line of text.split(/\r?\n/)) {
      for (const match of line.matchAll(ASSIGNMENT)) add(match[1], file);
      if (!/[iI]con|\bname\s*[=:]/.test(line)) continue;
      for (const match of line.matchAll(TERNARY_BRANCHES)) {
        add(match[1], file);
        add(match[2], file);
      }
    }
  }
  return found;
}

describe("icon map", () => {
  it("gives every icon the app uses a native glyph on both platforms", () => {
    const unmapped = [...usedIconNames()]
      .filter(([name]) => !(name in ICON_MAP))
      .map(([name, file]) => `${name} (${file})`);
    // Add a row to src/shared/ui/iconMap.ts for each of these, then run `npm run icons:android`.
    expect(unmapped).toEqual([]);
  });

  it("has an Android glyph for every Material Symbol in the map", () => {
    const missing = Object.values(ICON_MAP)
      .map((glyph) => glyph?.md)
      .filter((md) => md !== undefined && MATERIAL_SYMBOL_GLYPHS[md] === undefined);
    // Run `npm run icons:android` to regenerate src/shared/ui/materialSymbolGlyphs.ts.
    expect(missing).toEqual([]);
  });
});
