
import apiClient from "../../../services/api/apiClient";

import type {
  ManagerDashboard,
} from "../types/managerDashboard.types";

export const managerDashboardService = {
  async getDashboard(): Promise<ManagerDashboard> {
    const response = await apiClient.get<ManagerDashboard>(
      "/api/manager/dashboard"
    );

    return response.data;
  },
};
