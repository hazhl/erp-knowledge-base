import apiClient from "../../../services/api/apiClient";

import type {
  ManagerEmployee,
  EmployeeStatusResponse,
} from "../types/manager.types";

export const managerUserService = {
  async getEmployees(): Promise<ManagerEmployee[]> {
    const response = await apiClient.get<ManagerEmployee[]>(
      "/api/manager/users"
    );

    return response.data;
  },

  async getEmployee(id: string): Promise<ManagerEmployee> {
    const response = await apiClient.get<ManagerEmployee>(
      `/api/manager/users/${id}`
    );

    return response.data;
  },

  async deactivateEmployee(
    id: string
  ): Promise<EmployeeStatusResponse> {
    const response = await apiClient.post<EmployeeStatusResponse>(
      `/api/manager/users/${id}/deactivate`
    );

    return response.data;
  },

  async reactivateEmployee(
    id: string
  ): Promise<EmployeeStatusResponse> {
    const response = await apiClient.post<EmployeeStatusResponse>(
      `/api/manager/users/${id}/reactivate`
    );

    return response.data;
  },
};