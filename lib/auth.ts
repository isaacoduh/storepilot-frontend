import { apiGet, apiPost } from "@/lib/api";

export type AuthUser = {
  id: string;
  email: string;
  full_name: string | null;
  role: "customer" | "admin";
};

export type RegisterRequest = {
  email: string;
  password: string;
  full_name: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: "bearer";
  user: AuthUser;
};

export function register(request: RegisterRequest) {
  return apiPost<AuthUser, RegisterRequest>("/auth/register", request);
}

export function login(request: LoginRequest) {
  return apiPost<LoginResponse, LoginRequest>("/auth/login", request);
}

export function getCurrentUser() {
  return apiGet<AuthUser>("/auth/me");
}
