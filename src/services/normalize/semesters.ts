import type { ApiResponse, SemesterEntity, SemestersInfo } from "../../types/api";
import { normalizeLevel, type LevelWire } from "./levels.ts";

/**
 * Shape returned by `GET /api/semesters`.
 *
 * `SemesterController@index` flattens the payload and renames `name` to
 * `semester_name`. `store`/`update` return the raw Eloquent model, which
 * carries `name`. Both shapes are accepted.
 */
export interface SemesterWire {
  semester_id: number;
  level_id: number;
  semester_number: number;
  academic_year: string;
  /** Present on `store`/`update` responses. */
  name?: string;
  /** Present on `index` responses. */
  semester_name?: string;
  level_name?: string;
  department_name?: string;
  department_code?: string | null;
  created_at?: string;
  level?: LevelWire;
}

export interface SemestersInfoWire {
  status: boolean;
  count?: number;
  data?: SemesterWire[];
}

/** Maps a semester wire record to the canonical frontend model. */
export function normalizeSemester(wire: SemesterWire): SemesterEntity {
  return {
    semester_id: wire.semester_id,
    level_id: wire.level_id,
    name: wire.name ?? wire.semester_name ?? "",
    semester_number: wire.semester_number,
    academic_year: wire.academic_year,
    level_name: wire.level_name,
    department_name: wire.department_name,
    department_code: wire.department_code ?? null,
    created_at: wire.created_at,
    level: wire.level ? normalizeLevel(wire.level) : undefined,
  };
}

export function normalizeSemesters(wires: SemesterWire[]): SemesterEntity[] {
  return wires.map(normalizeSemester);
}

/** Maps the list envelope returned by `GET /api/semesters`. */
export function toSemestersInfo(wire: SemestersInfoWire): SemestersInfo {
  const semesters = wire.data ?? [];

  return {
    status: wire.status,
    count: wire.count ?? semesters.length,
    data: normalizeSemesters(semesters),
  };
}

/** Maps a single-semester mutation envelope. */
export function toSemesterResponse(
  response: ApiResponse<SemesterWire>,
): ApiResponse<SemesterEntity> {
  const { data, ...rest } = response;

  return data ? { ...rest, data: normalizeSemester(data) } : rest;
}
