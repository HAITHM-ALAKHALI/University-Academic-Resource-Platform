import type { ApiResponse, LevelEntity, LevelsInfo } from "../../types/api";

/**
 * Shape returned by `GET /api/levels`.
 *
 * `LevelController@index` flattens the payload and renames `name` to
 * `level_name`. `store`/`update` return the raw Eloquent model instead, which
 * carries `name`. Both shapes are accepted so callers never depend on which
 * endpoint produced the record.
 */
export interface LevelWire {
  level_id: number;
  department_id: number;
  level_number: number;
  /** Present on `store`/`update` responses. */
  name?: string;
  /** Present on `index` responses. */
  level_name?: string;
  department_name?: string;
  department_code?: string | null;
  created_at?: string;
  department?: {
    department_id: number;
    name: string;
    code?: string;
  };
}

export interface LevelsInfoWire {
  status: boolean;
  count?: number;
  data?: LevelWire[];
}

/** Maps a level wire record to the canonical frontend model. */
export function normalizeLevel(wire: LevelWire): LevelEntity {
  return {
    level_id: wire.level_id,
    department_id: wire.department_id,
    name: wire.name ?? wire.level_name ?? "",
    level_number: wire.level_number,
    department_name: wire.department_name,
    department_code: wire.department_code ?? null,
    created_at: wire.created_at,
    department: wire.department
      ? {
          department_id: wire.department.department_id,
          name: wire.department.name,
          code: wire.department.code ?? "",
        }
      : undefined,
  };
}

export function normalizeLevels(wires: LevelWire[]): LevelEntity[] {
  return wires.map(normalizeLevel);
}

/** Maps the list envelope returned by `GET /api/levels`. */
export function toLevelsInfo(wire: LevelsInfoWire): LevelsInfo {
  const levels = wire.data ?? [];

  return {
    status: wire.status,
    count: wire.count ?? levels.length,
    data: normalizeLevels(levels),
  };
}

/** Maps a single-level mutation envelope (`PUT /api/levels/{id}`). */
export function toLevelResponse(
  response: ApiResponse<LevelWire>,
): ApiResponse<LevelEntity> {
  const { data, ...rest } = response;

  return data ? { ...rest, data: normalizeLevel(data) } : rest;
}

/** Maps the batch-create envelope (`POST /api/levels`). */
export function toLevelsResponse(
  response: ApiResponse<LevelWire[]>,
): ApiResponse<LevelEntity[]> {
  const { data, ...rest } = response;

  return data ? { ...rest, data: normalizeLevels(data) } : rest;
}
