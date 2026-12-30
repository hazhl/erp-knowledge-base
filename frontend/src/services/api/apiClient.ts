
import axios from "axios";

// The access token stays in memory.
// Authentication will update it after a successful login.
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Attach the access token to protected API requests.
apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return config;
});

export default apiClient;
