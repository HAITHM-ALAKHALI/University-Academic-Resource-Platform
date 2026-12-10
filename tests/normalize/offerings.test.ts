import { test } from "node:test";
import assert from "node:assert/strict";

import {
  normalizeOffering,
  normalizeOfferings,
} from "../../src/services/normalize/offerings.ts";

test("maps the flattened payload without inventing identifiers", () => {
  const offering = normalizeOffering({
    offering_id: 12,
    course_code: "CS101",
    course_name: "برمجة 1",
    semester_name: "الفصل الأول",
    doctors: [{ course_doctor_id: 4, doctor_name: "د. أحمد" }],
  });

  assert.equal(offering.offering_id, 12);
  assert.equal(offering.course_code, "CS101");
  assert.equal(offering.course_name, "برمجة 1");
  assert.equal(offering.semester_name, "الفصل الأول");
  assert.equal(offering.course_id, undefined);
  assert.equal(offering.semester_id, undefined);
  assert.deepEqual(offering.doctors, [
    { course_doctor_id: 4, doctor_name: "د. أحمد" },
  ]);
});

test("never derives semester_id from semester_name", () => {
  const offering = normalizeOffering({
    offering_id: 1,
    course_name: "أي مقرر",
    semester_name: "الفصل الأول",
    doctors: [],
  });

  assert.equal("semester_id" in offering, true);
  assert.equal(offering.semester_id, undefined);
});

test("preserves identifiers when the API explicitly provides them", () => {
  const offering = normalizeOffering({
    offering_id: 2,
    course_id: 30,
    semester_id: 40,
    course_code: "IT200",
    course_name: "شبكات",
    semester_name: "الفصل الثاني",
    doctors: [],
  });

  assert.equal(offering.course_id, 30);
  assert.equal(offering.semester_id, 40);
});

test("ignores non-numeric identifiers instead of coercing them", () => {
  const offering = normalizeOffering({
    offering_id: 3,
    course_id: "30" as unknown as number,
    semester_id: Number.NaN,
    course_name: "مقرر",
    semester_name: "ترم",
    doctors: [],
  });

  assert.equal(offering.course_id, undefined);
  assert.equal(offering.semester_id, undefined);
});

test("tolerates a relational payload shape", () => {
  const offering = normalizeOffering({
    offering_id: 5,
    course: { course_id: 9, course_code: "AI300", course_name_ar: "ذكاء" },
    semester: { semester_id: 11, name: "الفصل الثالث" },
    doctors: [],
  });

  assert.equal(offering.course_id, 9);
  assert.equal(offering.semester_id, 11);
  assert.equal(offering.course_code, "AI300");
  assert.equal(offering.course_name, "ذكاء");
  assert.equal(offering.semester_name, "الفصل الثالث");
});

test("tolerates missing doctors and missing doctor names", () => {
  const empty = normalizeOffering({
    offering_id: 6,
    course_name: "مقرر",
    semester_name: "ترم",
  });

  assert.deepEqual(empty.doctors, []);

  const partial = normalizeOffering({
    offering_id: 7,
    course_name: "مقرر",
    semester_name: "ترم",
    doctors: [{ course_doctor_id: 1 }],
  });

  assert.deepEqual(partial.doctors, [
    { course_doctor_id: 1, doctor_name: "" },
  ]);
});

test("normalizeOfferings maps every record", () => {
  const offerings = normalizeOfferings([
    { offering_id: 1, course_name: "أ", semester_name: "ت", doctors: [] },
    { offering_id: 2, course_name: "ب", semester_name: "ت", doctors: [] },
  ]);

  assert.deepEqual(
    offerings.map((offering) => offering.offering_id),
    [1, 2],
  );
});
