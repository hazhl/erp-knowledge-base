
import apiClient from "../../../services/api/apiClient";

import type {
  LoginRequest,
  RegisterRequest,
  AuthTokenResponse,
  RegisterResponse,
  CurrentUser,
} from "../types/auth.types";

export const authService = {
  async login(
    credentials: LoginRequest
  ): Promise<AuthTokenResponse> {
    const response = await apiClient.post<AuthTokenResponse>(
      "/api/auth/login",
      credentials
    );

    return response.data;
  },

  async register(
    registration: RegisterRequest
  ): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>(
      "/api/auth/register",
      registration
    );

    return response.data;
  },

  async getCurrentUser(): Promise<CurrentUser> {
    const response = await apiClient.get<CurrentUser>(
      "/api/auth/me"
    );

    return response.data;
  },
};
