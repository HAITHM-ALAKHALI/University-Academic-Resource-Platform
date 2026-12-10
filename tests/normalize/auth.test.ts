import { test } from "node:test";
import assert from "node:assert/strict";

import {
  interpretLoginResponse,
  normalizeAuthenticatedUser,
} from "../../src/services/normalize/auth.ts";

test("maps the backend login payload to the canonical user", () => {
  const user = normalizeAuthenticatedUser({
    user_id: 5,
    full_name: "أ. أيمن",
    email: "user@example.edu",
    role_id: 1,
    status: "active",
  });

  assert.deepEqual(user, {
    user_id: 5,
    full_name: "أ. أيمن",
    email: "user@example.edu",
    role_id: 1,
  });
});

test("accepts the legacy id alias used by older stored sessions", () => {
  const user = normalizeAuthenticatedUser({
    id: 8,
    full_name: "Legacy",
    email: "legacy@example.edu",
    role_id: 2,
  });

  assert.equal(user?.user_id, 8);
});

test("prefers user_id over the legacy id alias", () => {
  const user = normalizeAuthenticatedUser({
    user_id: 10,
    id: 99,
    full_name: "Both",
    email: "both@example.edu",
    role_id: 1,
  });

  assert.equal(user?.user_id, 10);
});

test("falls back to an empty full name", () => {
  const user = normalizeAuthenticatedUser({
    user_id: 1,
    email: "user@example.edu",
    role_id: 1,
  });

  assert.equal(user?.full_name, "");
});

test("falls back to the legacy name alias", () => {
  const user = normalizeAuthenticatedUser({
    user_id: 1,
    name: "Alias",
    email: "user@example.edu",
    role_id: 1,
  });

  assert.equal(user?.full_name, "Alias");
});

test("rejects records without a usable identifier", () => {
  assert.equal(normalizeAuthenticatedUser(null), null);
  assert.equal(normalizeAuthenticatedUser(undefined), null);
  assert.equal(
    normalizeAuthenticatedUser({ email: "a@b.c", role_id: 1 }),
    null,
  );
  assert.equal(
    normalizeAuthenticatedUser({ user_id: 0, email: "a@b.c", role_id: 1 }),
    null,
  );
  assert.equal(
    normalizeAuthenticatedUser({ user_id: -3, email: "a@b.c", role_id: 1 }),
    null,
  );
});

test("rejects records without a role_id", () => {
  assert.equal(
    normalizeAuthenticatedUser({
      user_id: 1,
      email: "user@example.edu",
    }),
    null,
  );
});

test("rejects records without a usable email", () => {
  assert.equal(
    normalizeAuthenticatedUser({ user_id: 1, role_id: 1 }),
    null,
  );
  assert.equal(
    normalizeAuthenticatedUser({
      user_id: 1,
      email: "   ",
      role_id: 1,
    }),
    null,
  );
});

test("interpretLoginResponse succeeds with a token and a valid user", () => {
  const outcome = interpretLoginResponse({
    status: true,
    message: "تم تسجيل الدخول بنجاح.",
    access_token: "token-1",
    expires_in: 3600,
    user: {
      user_id: 5,
      full_name: "أ. أيمن",
      email: "user@example.edu",
      role_id: 1,
    },
  });

  assert.equal(outcome.kind, "success");
  if (outcome.kind !== "success") return;

  assert.equal(outcome.accessToken, "token-1");
  assert.equal(outcome.expiresIn, 3600);
  assert.equal(outcome.user.user_id, 5);
  assert.equal(outcome.user.role_id, 1);
});

test("interpretLoginResponse preserves a genuine backend rejection message", () => {
  const outcome = interpretLoginResponse({
    status: false,
    message: "بيانات الدخول غير صحيحة.",
  });

  assert.equal(outcome.kind, "rejected");
  if (outcome.kind !== "rejected") return;

  assert.equal(outcome.backendMessage, "بيانات الدخول غير صحيحة.");
});

test("interpretLoginResponse flags a success-like response with an unusable user", () => {
  const outcome = interpretLoginResponse({
    status: true,
    message: "تم تسجيل الدخول بنجاح.",
    access_token: "token-1",
    user: { user_id: 5, email: "user@example.edu" },
  });

  assert.equal(outcome.kind, "invalid");
  if (outcome.kind !== "invalid") return;

  assert.equal(outcome.backendMessage, "تم تسجيل الدخول بنجاح.");
});

test("interpretLoginResponse flags a success-like response without a token", () => {
  const outcome = interpretLoginResponse({
    status: true,
    user: {
      user_id: 5,
      full_name: "أ. أيمن",
      email: "user@example.edu",
      role_id: 1,
    },
  });

  assert.equal(outcome.kind, "invalid");
  if (outcome.kind !== "invalid") return;

  assert.equal(outcome.backendMessage, undefined);
});

test("interpretLoginResponse treats blank tokens as invalid", () => {
  const outcome = interpretLoginResponse({
    status: true,
    access_token: "   ",
    user: {
      user_id: 5,
      full_name: "أ. أيمن",
      email: "user@example.edu",
      role_id: 1,
    },
  });

  assert.equal(outcome.kind, "invalid");
});

test("interpretLoginResponse treats a missing response as a rejection", () => {
  assert.equal(interpretLoginResponse(null).kind, "rejected");
  assert.equal(interpretLoginResponse(undefined).kind, "rejected");
});
