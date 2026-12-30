
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { authService } from "../../features/auth/services/authService";
import { setAccessToken } from "../../services/api/apiClient";

import type {
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  CurrentUser,
} from "../../features/auth/types/auth.types";

interface AuthContextValue {
  user: CurrentUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<CurrentUser>;
  register: (data: RegisterRequest) => Promise<RegisterResponse>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (
    credentials: LoginRequest
  ): Promise<CurrentUser> => {
    setIsLoading(true);

    try {
      const tokenResponse = await authService.login(credentials);

      setAccessToken(tokenResponse.accessToken);

      const currentUser = await authService.getCurrentUser();

      setUser(currentUser);

      return currentUser;
    } catch (error) {
      setAccessToken(null);
      setUser(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (
    data: RegisterRequest
  ): Promise<RegisterResponse> => {
    setIsLoading(true);

    try {
      return await authService.register(data);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setAccessToken(null);
    setUser(null);
  };

  const value: AuthContextValue = {
    user,
    isAuthenticated: user !== null,
    isLoading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
