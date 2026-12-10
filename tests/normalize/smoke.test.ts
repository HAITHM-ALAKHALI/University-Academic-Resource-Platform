import { test } from "node:test";
import assert from "node:assert/strict";

import { normalizeLevel } from "../../src/services/normalize/levels.ts";

test("Node executes TypeScript test files with runtime imports", () => {
  const level = normalizeLevel({
    level_id: 1,
    department_id: 2,
    level_number: 3,
    level_name: "المستوى الأول",
  });

  assert.equal(level.name, "المستوى الأول");
  assert.equal(level.department_id, 2);
});
