import apiClient from "../../../services/api/apiClient";

import type {
  PendingRegistration,
  RegistrationDecisionResponse,
  RejectRegistrationRequest,
} from "../types/manager.types";

export const managerRegistrationService = {
  async getPendingRegistrations(): Promise<PendingRegistration[]> {
    const response = await apiClient.get<PendingRegistration[]>(
      "/api/manager/registrations/pending"
    );

    return response.data;
  },

  async approveRegistration(
    id: number
  ): Promise<RegistrationDecisionResponse> {
    const response = await apiClient.post<RegistrationDecisionResponse>(
      `/api/manager/registrations/${id}/approve`
    );

    return response.data;
  },

async rejectRegistration(
  id: number,
  data: RejectRegistrationRequest
): Promise<RegistrationDecisionResponse> {
  const response = await apiClient.post<RegistrationDecisionResponse>(
    `/api/manager/registrations/${id}/reject`,
    data
  );

  return response.data;
},

};