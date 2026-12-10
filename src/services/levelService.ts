import { apiClient } from "./api";
import type {
  LevelEntity,
  LevelsInfo,
  AddLevel,
  UpdateLevel,
  ApiResponse,
} from "../types/api";
import {
  toLevelResponse,
  toLevelsInfo,
  toLevelsResponse,
  type LevelWire,
  type LevelsInfoWire,
} from "./normalize/levels";

export const levelService = {
  /**
   * جلب المستويات الأكاديمية، مع إمكانية التصفية حسب القسم.
   *
   * The response is normalized at the service boundary so callers always
   * receive `name` regardless of the backend's `level_name` flattening.
   */
  fetchLevels: async (departmentId?: number): Promise<LevelsInfo> => {
    const response = await apiClient.get<LevelsInfoWire>("/levels", {
      params: departmentId ? { department_id: departmentId } : undefined,
    });
    return toLevelsInfo(response.data);
  },

  /**
   * إنشاء مستوى (واحد أو أكثر حسب الأقسام المحددة).
   */
  addLevel: async (payload: AddLevel): Promise<ApiResponse<LevelEntity[]>> => {
    const response = await apiClient.post<ApiResponse<LevelWire[]>>(
      "/levels",
      payload,
    );
    return toLevelsResponse(response.data);
  },

  /**
   * تعديل مستوى واحد.
   *
   * Uses `department_id` (singular), which is what `PUT /api/levels/{id}`
   * actually validates.
   */
  updateLevel: async (
    id: number,
    payload: UpdateLevel,
  ): Promise<ApiResponse<LevelEntity>> => {
    const response = await apiClient.put<ApiResponse<LevelWire>>(
      `/levels/${id}`,
      payload,
    );
    return toLevelResponse(response.data);
  },

  /**
   * حذف مستوى.
   */
  deleteLevel: async (id: number): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(`/levels/${id}`);
    return response.data;
  },
};

export default levelService;
