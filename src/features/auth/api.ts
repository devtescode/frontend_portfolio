import { apiClient } from "@/lib/apiClient";
import type { AdminUser, LoginCredentials, LoginResponse } from "@/types/api";

export interface AdminRegistrationStatus {
  isAdminRegistered: boolean;
}

export const checkAdminRegistration = async (): Promise<AdminRegistrationStatus> => {
  const { data } = await apiClient.get<AdminRegistrationStatus>("/portfolio/check");
  if (typeof data?.isAdminRegistered !== "boolean") {
    throw new Error("The server returned an invalid admin registration status.");
  }
  return data;
};

export const registerAdmin = async (credentials: LoginCredentials): Promise<{ message: string }> => {
  const { data } = await apiClient.post<{ message: string }>("/portfolio/register", credentials);
  return data;
};

/** `POST /portfolio/login` — exchanges credentials for a JWT (valid for 1h). */
export const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  const { data } = await apiClient.post<LoginResponse>("/portfolio/login", credentials);
  if (!data || data.status === false || typeof data.token !== "string" || !data.token.trim()) {
    throw new Error("The server did not return a valid sign-in token.");
  }
  return data;
};

/**
 * `GET /portfolio/me` — resolves the signed-in admin.
 *
 * The endpoint is optional on older backends, so failures must stay non-fatal
 * for callers; the normalized `ApiError` is thrown for them to handle/ignore.
 */
export const fetchCurrentUser = async (): Promise<AdminUser> => {
  const { data } = await apiClient.get<AdminUser>("/portfolio/me");
  return data;
};
