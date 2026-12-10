import { apiClient } from "./api";
import type {
  SemesterEntity,
  SemestersInfo,
  AddSemester,
  ApiResponse,
} from "../types/api";
import {
  toSemesterResponse,
  toSemestersInfo,
  type SemesterWire,
  type SemestersInfoWire,
} from "./normalize/semesters";

export interface SemesterFilterParams {
  levelId?: number;
  academicYear?: string;
}

export const semesterService = {
  /**
   * جلب الترمات، مع إمكانية التصفية حسب المستوى والعام الجامعي.
   *
   * The response is normalized at the service boundary so callers always
   * receive `name` regardless of the backend's `semester_name` flattening.
   */
  fetchSemesters: async (
    filters?: SemesterFilterParams,
  ): Promise<SemestersInfo> => {
    const params: Record<string, string | number> = {};
    if (filters?.levelId) params.level_id = filters.levelId;
    if (filters?.academicYear) params.academic_year = filters.academicYear;

    const response = await apiClient.get<SemestersInfoWire>("/semesters", {
      params: Object.keys(params).length > 0 ? params : undefined,
    });
    return toSemestersInfo(response.data);
  },

  addSemester: async (
    payload: AddSemester,
  ): Promise<ApiResponse<SemesterEntity>> => {
    const response = await apiClient.post<ApiResponse<SemesterWire>>(
      "/semesters",
      payload,
    );
    return toSemesterResponse(response.data);
  },

  updateSemester: async (
    id: number,
    payload: AddSemester,
  ): Promise<ApiResponse<SemesterEntity>> => {
    const response = await apiClient.put<ApiResponse<SemesterWire>>(
      `/semesters/${id}`,
      payload,
    );
    return toSemesterResponse(response.data);
  },

  deleteSemester: async (id: number): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(
      `/semesters/${id}`,
    );
    return response.data;
  },
};

export default semesterService;
