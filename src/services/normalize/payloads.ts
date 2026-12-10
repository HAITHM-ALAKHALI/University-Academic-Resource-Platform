import type { UpdateDoctor, UpdateLevel } from "../../types/api";

export interface LevelUpdateInput {
  name: string;
  levelNumber: number;
  departmentId: number | null;
}

/**
 * Builds the `PUT /api/levels/{id}` payload.
 *
 * `department_id` is included only when a department is known; the backend
 * expects a singular value and must never receive a fabricated `0`.
 */
export function buildUpdateLevelPayload(input: LevelUpdateInput): UpdateLevel {
  const payload: UpdateLevel = {
    name: input.name,
    level_number: input.levelNumber,
  };

  if (input.departmentId !== null) {
    payload.department_id = input.departmentId;
  }

  return payload;
}

export interface DoctorUpdateInput {
  fullName: string;
}

/**
 * Builds the `PUT /api/doctors/{id}` payload.
 *
 * `name_en` is intentionally never included: the backend regenerates the
 * doctor's email whenever `name_en` is present.
 */
export function buildUpdateDoctorPayload(
  input: DoctorUpdateInput,
): UpdateDoctor {
  return { full_name: input.fullName };
}
