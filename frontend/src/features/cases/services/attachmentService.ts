
import apiClient from "../../../services/api/apiClient";

export const attachmentService = {
  async downloadAttachment(attachmentId: number): Promise<Blob> {
    const response = await apiClient.get(
      `/api/attachments/${attachmentId}/download`,
      {
        responseType: "blob",
      }
    );

    return response.data;
  },
};
