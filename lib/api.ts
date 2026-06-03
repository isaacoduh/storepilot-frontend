import axios, { AxiosError } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  const rawAuth = window.localStorage.getItem("storepilot-auth");

  if (!rawAuth) {
    return config;
  }

  try {
    const parsed = JSON.parse(rawAuth) as {
      state?: { accessToken?: string | null };
    };
    const token = parsed.state?.accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    window.localStorage.removeItem("storepilot-auth");
  }

  return config;
});

export async function apiGet<T>(path: string): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  try {
    const response = await apiClient.get<T>(path);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const detail = error.response?.data?.detail;

      throw new ApiError(
        typeof detail === "string" ? detail : "Request failed",
        error.response?.status ?? 500
      );
    }

    throw error;
  }
}

export async function apiPost<TResponse, TRequest>(
  path: string,
  body: TRequest
): Promise<TResponse> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
  }

  try {
    const response = await apiClient.post<TResponse>(path, body);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const detail = error.response?.data?.detail;
      throw new ApiError(
        typeof detail === "string"
          ? detail
          : (detail?.message ?? "Request failed"),
        error.response?.status ?? 500
      );
    }
    throw error;
  }
}

export async function apiPatch<TResponse, TRequest>(
  path: string,
  body: TRequest
): Promise<TResponse> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured");
  }

  try {
    const response = await apiClient.patch<TResponse>(path, body);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const detail = error.response?.data?.detail;
      throw new ApiError(
        typeof detail === "string"
          ? detail
          : (detail?.message ?? "Request failed"),
        error.response?.status ?? 500
      );
    }
    throw error;
  }
}
