
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  tokenType: string;
  accessToken: string;
  expiresIn: number;
  refreshToken?: string;
}

export interface RegisterResponse {
  message: string;
  status: "Pending";
}

export interface CurrentUser {
  id: string;
  fullName: string;
  email: string;
  accountStatus: "Active" | "Pending" | "Rejected" | "Deactivated";
  roles: string[];
}
