import { test } from "node:test";
import assert from "node:assert/strict";

import {
  buildUpdateDoctorPayload,
  buildUpdateLevelPayload,
} from "../../src/services/normalize/payloads.ts";

test("level update includes a singular department_id", () => {
  const payload = buildUpdateLevelPayload({
    name: "المستوى الأول",
    levelNumber: 1,
    departmentId: 3,
  });

  assert.deepEqual(payload, {
    name: "المستوى الأول",
    level_number: 1,
    department_id: 3,
  });
});

test("level update omits department_id when unknown (never 0)", () => {
  const payload = buildUpdateLevelPayload({
    name: "المستوى الأول",
    levelNumber: 2,
    departmentId: null,
  });

  assert.equal("department_id" in payload, false);
  assert.deepEqual(payload, {
    name: "المستوى الأول",
    level_number: 2,
  });
});

test("level update never sends an array of departments", () => {
  const payload = buildUpdateLevelPayload({
    name: "x",
    levelNumber: 1,
    departmentId: 4,
  });

  assert.equal("department_ids" in payload, false);
});

test("doctor update sends the canonical full_name", () => {
  const payload = buildUpdateDoctorPayload({ fullName: "د. محمد" });

  assert.deepEqual(payload, { full_name: "د. محمد" });
});

test("doctor update never sends name_en", () => {
  const payload = buildUpdateDoctorPayload({ fullName: "د. محمد" });

  assert.equal("name_en" in payload, false);
  assert.equal("name_ar" in payload, false);
});
