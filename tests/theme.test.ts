import { test } from "node:test";
import assert from "node:assert/strict";

import {
  SYSTEM_DARK_QUERY,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  applyTheme,
  getSystemPrefersDark,
  isThemePreference,
  readStoredTheme,
  resolveTheme,
  storeTheme,
  type ThemeDocumentRoot,
  type ThemeStorage,
} from "../src/services/theme.ts";

function fakeStorage(initial: Record<string, string> = {}): ThemeStorage & {
  values: Map<string, string>;
  failReads: boolean;
  failWrites: boolean;
} {
  const values = new Map(Object.entries(initial));

  return {
    values,
    failReads: false,
    failWrites: false,
    getItem(key: string) {
      if (this.failReads) throw new Error("read blocked");
      return values.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (this.failWrites) throw new Error("write blocked");
      values.set(key, value);
    },
  };
}

test("explicit light and dark preferences win over the system flag", () => {
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("light", false), "light");
  assert.equal(resolveTheme("dark", true), "dark");
  assert.equal(resolveTheme("dark", false), "dark");
});

test("missing or malformed preferences fall back to the system flag", () => {
  for (const stored of [null, undefined, "", "system", "LIGHT", "blue", 0, {}]) {
    assert.equal(resolveTheme(stored, true), "dark");
    assert.equal(resolveTheme(stored, false), "light");
  }
});

test("unknown system preference defaults to light", () => {
  assert.equal(resolveTheme(null, null), "light");
  assert.equal(resolveTheme(null, undefined), "light");
  assert.equal(resolveTheme("blue", null), "light");
});

test("isThemePreference accepts only light and dark", () => {
  assert.equal(isThemePreference("light"), true);
  assert.equal(isThemePreference("dark"), true);
  assert.equal(isThemePreference("Dark"), false);
  assert.equal(isThemePreference(""), false);
  assert.equal(isThemePreference(null), false);
  assert.equal(isThemePreference(undefined), false);
  assert.equal(isThemePreference(1), false);
});

test("readStoredTheme returns a valid preference", () => {
  assert.equal(
    readStoredTheme(fakeStorage({ [THEME_STORAGE_KEY]: "dark" })),
    "dark",
  );
  assert.equal(
    readStoredTheme(fakeStorage({ [THEME_STORAGE_KEY]: "light" })),
    "light",
  );
});

test("readStoredTheme rejects malformed values", () => {
  assert.equal(
    readStoredTheme(fakeStorage({ [THEME_STORAGE_KEY]: "sepia" })),
    null,
  );
  assert.equal(readStoredTheme(fakeStorage()), null);
});

test("readStoredTheme never throws when storage is unavailable or blocked", () => {
  assert.equal(readStoredTheme(null), null);

  const storage = fakeStorage({ [THEME_STORAGE_KEY]: "dark" });
  storage.failReads = true;
  assert.equal(readStoredTheme(storage), null);
});

test("storeTheme persists the preference under the canonical key", () => {
  const storage = fakeStorage();

  assert.equal(storeTheme("dark", storage), true);
  assert.equal(storage.values.get(THEME_STORAGE_KEY), "dark");

  assert.equal(storeTheme("light", storage), true);
  assert.equal(storage.values.get(THEME_STORAGE_KEY), "light");
});

test("storeTheme reports failure without throwing", () => {
  assert.equal(storeTheme("dark", null), false);

  const storage = fakeStorage();
  storage.failWrites = true;
  assert.equal(storeTheme("dark", storage), false);
});

test("getSystemPrefersDark reads a provided media list", () => {
  assert.equal(getSystemPrefersDark({ matches: true }), true);
  assert.equal(getSystemPrefersDark({ matches: false }), false);
});

test("getSystemPrefersDark returns null when the API is unavailable", () => {
  // The Node test environment has no window or matchMedia.
  assert.equal(getSystemPrefersDark(), null);
});

test("the system query constant matches the CSS media feature", () => {
  assert.equal(SYSTEM_DARK_QUERY, "(prefers-color-scheme: dark)");
});

test("applyTheme writes the derived attribute and colour scheme", () => {
  const root: ThemeDocumentRoot = { dataset: {}, style: { colorScheme: "" } };

  applyTheme("dark", root);
  assert.equal(root.dataset.theme, "dark");
  assert.equal(root.style.colorScheme, "dark");

  applyTheme("light", root);
  assert.equal(root.dataset.theme, "light");
  assert.equal(root.style.colorScheme, "light");
});

test("applyTheme is a safe no-op without a document root", () => {
  assert.doesNotThrow(() => applyTheme("dark", null));
});

test("theme chrome colours match the canvas tokens", () => {
  assert.equal(THEME_COLORS.light, "#f4f0e6");
  assert.equal(THEME_COLORS.dark, "#14140f");
});
