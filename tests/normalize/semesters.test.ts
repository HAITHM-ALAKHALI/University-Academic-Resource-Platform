import { test } from "node:test";
import assert from "node:assert/strict";

import {
  normalizeSemester,
  toSemesterResponse,
  toSemestersInfo,
} from "../../src/services/normalize/semesters.ts";

test("maps the flattened index payload (semester_name) to name", () => {
  const semester = normalizeSemester({
    semester_id: 3,
    level_id: 1,
    semester_number: 1,
    academic_year: "2024/2025",
    semester_name: "الفصل الأول",
    level_name: "المستوى الأول",
    department_name: "علوم حاسوب",
    department_code: "CS",
  });

  assert.equal(semester.name, "الفصل الأول");
  assert.equal(semester.academic_year, "2024/2025");
  assert.equal(semester.department_name, "علوم حاسوب");
});

test("maps store/update payloads that already carry name", () => {
  const semester = normalizeSemester({
    semester_id: 4,
    level_id: 2,
    semester_number: 2,
    academic_year: "2024/2025",
    name: "الفصل الثاني",
  });

  assert.equal(semester.name, "الفصل الثاني");
});

test("normalizes a nested level (chained runtime import)", () => {
  const semester = normalizeSemester({
    semester_id: 5,
    level_id: 2,
    semester_number: 1,
    academic_year: "2025/2026",
    semester_name: "الفصل الأول",
    level: {
      level_id: 2,
      department_id: 1,
      level_number: 2,
      level_name: "المستوى الثاني",
    },
  });

  assert.equal(semester.level?.name, "المستوى الثاني");
  assert.equal(semester.level?.level_id, 2);
});

test("falls back to an empty string when no name field is present", () => {
  const semester = normalizeSemester({
    semester_id: 6,
    level_id: 1,
    semester_number: 1,
    academic_year: "2024/2025",
  });

  assert.equal(semester.name, "");
});

test("toSemestersInfo normalizes the list and keeps the reported count", () => {
  const info = toSemestersInfo({
    status: true,
    count: 2,
    data: [
      {
        semester_id: 1,
        level_id: 1,
        semester_number: 1,
        academic_year: "2024/2025",
        semester_name: "الأول",
      },
      {
        semester_id: 2,
        level_id: 1,
        semester_number: 2,
        academic_year: "2024/2025",
        semester_name: "الثاني",
      },
    ],
  });

  assert.equal(info.count, 2);
  assert.deepEqual(
    info.data.map((semester) => semester.name),
    ["الأول", "الثاني"],
  );
});

test("toSemestersInfo tolerates a missing data array", () => {
  const info = toSemestersInfo({ status: true });

  assert.equal(info.count, 0);
  assert.deepEqual(info.data, []);
});

test("toSemesterResponse normalizes a single updated semester", () => {
  const response = toSemesterResponse({
    status: true,
    data: {
      semester_id: 9,
      level_id: 3,
      semester_number: 1,
      academic_year: "2026/2027",
      name: "الفصل الأول",
    },
  });

  assert.equal(response.data?.name, "الفصل الأول");
});
