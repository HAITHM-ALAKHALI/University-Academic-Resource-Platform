import { test } from "node:test";
import assert from "node:assert/strict";

import {
  normalizeLevel,
  toLevelResponse,
  toLevelsInfo,
  toLevelsResponse,
} from "../../src/services/normalize/levels.ts";

test("maps the flattened index payload (level_name) to name", () => {
  const level = normalizeLevel({
    level_id: 7,
    department_id: 2,
    level_number: 1,
    level_name: "المستوى الأول",
    department_name: "علوم حاسوب",
    department_code: "CS",
  });

  assert.equal(level.level_id, 7);
  assert.equal(level.name, "المستوى الأول");
  assert.equal(level.department_name, "علوم حاسوب");
  assert.equal(level.department_code, "CS");
});

test("maps store/update payloads that already carry name", () => {
  const level = normalizeLevel({
    level_id: 8,
    department_id: 2,
    level_number: 2,
    name: "المستوى الثاني",
  });

  assert.equal(level.name, "المستوى الثاني");
});

test("prefers name over level_name when both exist", () => {
  const level = normalizeLevel({
    level_id: 9,
    department_id: 1,
    level_number: 1,
    name: "canonical",
    level_name: "wire",
  });

  assert.equal(level.name, "canonical");
});

test("falls back to an empty string when neither key is present", () => {
  const level = normalizeLevel({
    level_id: 10,
    department_id: 1,
    level_number: 1,
  });

  assert.equal(level.name, "");
});

test("maps a nested eager-loaded department", () => {
  const level = normalizeLevel({
    level_id: 11,
    department_id: 3,
    level_number: 4,
    level_name: "المستوى الرابع",
    department: { department_id: 3, name: "الأمن السيبراني" },
  });

  assert.deepEqual(level.department, {
    department_id: 3,
    name: "الأمن السيبراني",
    code: "",
  });
});

test("toLevelsInfo normalizes the list and keeps the reported count", () => {
  const info = toLevelsInfo({
    status: true,
    count: 2,
    data: [
      {
        level_id: 1,
        department_id: 1,
        level_number: 1,
        level_name: "الأول",
      },
      {
        level_id: 2,
        department_id: 1,
        level_number: 2,
        level_name: "الثاني",
      },
    ],
  });

  assert.equal(info.status, true);
  assert.equal(info.count, 2);
  assert.deepEqual(
    info.data.map((level) => level.name),
    ["الأول", "الثاني"],
  );
});

test("toLevelsInfo derives the count when the backend omits it", () => {
  const info = toLevelsInfo({
    status: true,
    data: [{ level_id: 1, department_id: 1, level_number: 1, level_name: "x" }],
  });

  assert.equal(info.count, 1);
});

test("toLevelsInfo tolerates a missing data array", () => {
  const info = toLevelsInfo({ status: true });

  assert.equal(info.count, 0);
  assert.deepEqual(info.data, []);
});

test("toLevelResponse normalizes a single updated level", () => {
  const response = toLevelResponse({
    status: true,
    data: {
      level_id: 4,
      department_id: 2,
      level_number: 3,
      name: "المستوى الثالث",
    },
  });

  assert.equal(response.status, true);
  assert.equal(response.data?.name, "المستوى الثالث");
});

test("toLevelResponse omits data when the mutation returns none", () => {
  const response = toLevelResponse({ status: false, message: "failed" });

  assert.equal("data" in response, false);
  assert.equal(response.message, "failed");
});

test("toLevelsResponse normalizes batch creation results", () => {
  const response = toLevelsResponse({
    status: true,
    data: [
      { level_id: 20, department_id: 1, level_number: 1, name: "أ" },
      { level_id: 21, department_id: 2, level_number: 1, name: "ب" },
    ],
  });

  assert.deepEqual(
    response.data?.map((level) => level.level_id),
    [20, 21],
  );
});
