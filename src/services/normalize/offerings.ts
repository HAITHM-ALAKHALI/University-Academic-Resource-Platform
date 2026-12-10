import type { CourseOfferingEntity } from "../../types/api";

/**
 * Shape returned by `GET /api/course-offerings`.
 *
 * The backend flattens the relationship into `course_code`, `course_name`,
 * `semester_name` and a `doctors` list, and does **not** return `course_id` or
 * `semester_id`. The relational variants below are tolerated only so an
 * additive backend change would not break the client.
 */
export interface CourseOfferingDoctorWire {
  course_doctor_id: number;
  doctor_name?: string | null;
}

export interface CourseOfferingWire {
  offering_id: number;
  course_code?: string | null;
  course_name?: string | null;
  semester_name?: string | null;
  doctors?: CourseOfferingDoctorWire[] | null;
  course_id?: number | null;
  semester_id?: number | null;
  course?: {
    course_id?: number | null;
    course_code?: string | null;
    course_name_ar?: string | null;
  } | null;
  semester?: {
    semester_id?: number | null;
    name?: string | null;
  } | null;
}

function toFiniteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/**
 * Maps a course-offering wire record to the canonical model.
 *
 * Identifiers are taken **only** from numeric fields the API actually returns.
 * `semester_id` is never inferred from `semester_name`.
 */
export function normalizeOffering(
  wire: CourseOfferingWire,
): CourseOfferingEntity {
  return {
    offering_id: wire.offering_id,
    course_code: wire.course_code ?? wire.course?.course_code ?? null,
    course_name: wire.course_name ?? wire.course?.course_name_ar ?? "",
    semester_name: wire.semester_name ?? wire.semester?.name ?? "",
    doctors: (wire.doctors ?? []).map((doctor) => ({
      course_doctor_id: doctor.course_doctor_id,
      doctor_name: doctor.doctor_name ?? "",
    })),
    course_id:
      toFiniteNumber(wire.course_id) ??
      toFiniteNumber(wire.course?.course_id),
    semester_id:
      toFiniteNumber(wire.semester_id) ??
      toFiniteNumber(wire.semester?.semester_id),
  };
}

export function normalizeOfferings(
  wires: CourseOfferingWire[],
): CourseOfferingEntity[] {
  return wires.map(normalizeOffering);
}
