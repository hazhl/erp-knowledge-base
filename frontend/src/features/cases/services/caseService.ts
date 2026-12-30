
import apiClient from "../../../services/api/apiClient";
import type { CaseDetails } from "../types/caseDetails.types";
import type {
  CaseListParams,
  PaginatedCasesResponse,
} from "../types/case.types";

export const caseService = {
  async getCases(
    params: CaseListParams = {}
  ): Promise<PaginatedCasesResponse> {
    const response = await apiClient.get<PaginatedCasesResponse>(
      "/api/cases",
      {
        params,
      }
    );

    return response.data;
  },
  async getCaseDetails(id: number): Promise<CaseDetails> {
  const response = await apiClient.get<CaseDetails>(
    `/api/cases/${id}`
  );

  return response.data;
},
};
