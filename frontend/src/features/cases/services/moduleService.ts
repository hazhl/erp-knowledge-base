
import apiClient from "../../../services/api/apiClient";
import type { ErpModule } from "../types/module.types";

export const moduleService = {
  async getModules(): Promise<ErpModule[]> {
    const response = await apiClient.get<ErpModule[]>("/api/modules");

    return response.data;
  },
};
