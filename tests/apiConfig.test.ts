import { test } from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_DEV_API_BASE_URL,
  isAbsoluteHttpUrl,
  resolveApiConfig,
  trimTrailingSlashes,
} from "../src/services/apiConfig.ts";

test("an absolute base URL derives its origin", () => {
  const resolved = resolveApiConfig("https://api.example.edu/api", undefined);

  assert.equal(resolved.apiBaseUrl, "https://api.example.edu/api");
  assert.equal(resolved.apiOrigin, "https://api.example.edu");
  assert.deepEqual(resolved.warnings, []);
});

test("trailing slashes are trimmed from the base URL and origin", () => {
  const resolved = resolveApiConfig(
    "https://api.example.edu/api/",
    "https://files.example.edu/",
  );

  assert.equal(resolved.apiBaseUrl, "https://api.example.edu/api");
  assert.equal(resolved.apiOrigin, "https://files.example.edu");
});

test("a missing base URL keeps the local development fallback", () => {
  const resolved = resolveApiConfig(undefined, undefined);

  assert.equal(resolved.apiBaseUrl, DEFAULT_DEV_API_BASE_URL);
  assert.equal(resolved.apiOrigin, "http://127.0.0.1:8000");
});

test("a blank base URL falls back like a missing one", () => {
  const resolved = resolveApiConfig("   ", "");

  assert.equal(resolved.apiBaseUrl, DEFAULT_DEV_API_BASE_URL);
  assert.equal(resolved.apiOrigin, "http://127.0.0.1:8000");
});

test("a relative base URL disables the origin and warns", () => {
  const resolved = resolveApiConfig("/api", undefined);

  assert.equal(resolved.apiBaseUrl, "/api");
  assert.equal(resolved.apiOrigin, undefined);
  assert.equal(resolved.warnings.length, 1);
  assert.match(resolved.warnings[0], /VITE_API_BASE_URL/);
});

test("an absolute base URL without /api warns but still yields an origin", () => {
  const resolved = resolveApiConfig("https://api.example.edu", undefined);

  assert.equal(resolved.apiBaseUrl, "https://api.example.edu");
  assert.equal(resolved.apiOrigin, "https://api.example.edu");
  assert.equal(resolved.warnings.length, 1);
  assert.match(resolved.warnings[0], /\/api/);
});

test("an explicit absolute origin overrides the derived one", () => {
  const resolved = resolveApiConfig(
    "https://api.example.edu/api",
    "https://files.example.edu",
  );

  assert.equal(resolved.apiOrigin, "https://files.example.edu");
  assert.deepEqual(resolved.warnings, []);
});

test("an explicit absolute origin enables file URLs for a relative base", () => {
  const resolved = resolveApiConfig("/api", "https://files.example.edu");

  assert.equal(resolved.apiOrigin, "https://files.example.edu");
  assert.equal(resolved.warnings.length, 1);
});

test("a relative explicit origin is ignored with a warning", () => {
  const resolved = resolveApiConfig("/api", "/files");

  assert.equal(resolved.apiOrigin, undefined);
  assert.equal(resolved.warnings.length, 2);
});

test("a relative explicit origin is ignored even with an absolute base", () => {
  const resolved = resolveApiConfig("https://api.example.edu/api", "/files");

  assert.equal(resolved.apiOrigin, "https://api.example.edu");
  assert.equal(resolved.warnings.length, 1);
});

test("isAbsoluteHttpUrl accepts only http(s) URLs", () => {
  assert.equal(isAbsoluteHttpUrl("https://api.example.edu"), true);
  assert.equal(isAbsoluteHttpUrl("http://127.0.0.1:8000"), true);
  assert.equal(isAbsoluteHttpUrl("  https://api.example.edu  "), true);
  assert.equal(isAbsoluteHttpUrl("ftp://api.example.edu"), false);
  assert.equal(isAbsoluteHttpUrl("/api"), false);
  assert.equal(isAbsoluteHttpUrl("api.example.edu"), false);
  assert.equal(isAbsoluteHttpUrl(""), false);
  assert.equal(isAbsoluteHttpUrl(undefined), false);
  assert.equal(isAbsoluteHttpUrl(null), false);
});

test("trimTrailingSlashes keeps the protocol separator intact", () => {
  assert.equal(trimTrailingSlashes("https://api.example.edu/"), "https://api.example.edu");
  assert.equal(trimTrailingSlashes("https://api.example.edu///"), "https://api.example.edu");
  assert.equal(trimTrailingSlashes("https://api.example.edu/api"), "https://api.example.edu/api");
});
