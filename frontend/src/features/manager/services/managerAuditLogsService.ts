
import apiClient from "../../../services/api/apiClient";

import type {
  AuditLogDetails,
  AuditLogQuery,
  PaginatedAuditLogsResponse,
} from "../types/managerAuditLogs.types";

export const managerAuditLogsService = {
  async getAuditLogs(
    query: AuditLogQuery = {}
  ): Promise<PaginatedAuditLogsResponse> {
    const response =
      await apiClient.get<PaginatedAuditLogsResponse>(
        "/api/manager/audit-logs",
        { params: query }
      );

    return response.data;
  },

  async getAuditLogDetails(
    id: number
  ): Promise<AuditLogDetails> {
    const response =
      await apiClient.get<AuditLogDetails>(
        `/api/manager/audit-logs/${id}`
      );

    return response.data;
  },
};
