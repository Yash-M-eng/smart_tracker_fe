import { config } from "../app/config";
import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";

import axios, { AxiosHeaders, type AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";

export type ApiError = Error & {
  status?: number;
  code?: string;
  details?: unknown;
};

function toApiError(err: unknown): ApiError {
  if (!axios.isAxiosError(err)) return err as ApiError;

  const axErr = err as AxiosError<any>;
  const status = axErr.response?.status;
  const data = axErr.response?.data;

  // Backend shape (server 2) is usually: { success: false, message: string }
  // Some APIs might nest: { error: { message, code } }
  const apiErr: ApiError = new Error(data?.message ?? data?.error?.message ?? axErr.message);
  apiErr.status = status;
  apiErr.code = data?.code ?? data?.error?.code;
  apiErr.details = data?.details;
  return apiErr;
}

export const api: AxiosInstance = axios.create({
  baseURL: config.apiBaseUrl,
  headers: { "content-type": "application/json" },
});

api.interceptors.request.use((req) => {
  // Helps diagnose "Network Error" (wrong host / cleartext / etc.)
  if (__DEV__) {
    // eslint-disable-next-line no-console
    console.log("[api]", req.method?.toUpperCase(), `${config.apiBaseUrl}${req.url ?? ""}`);
  }
  const token = storage.getString(storageKeys.authToken);
  req.headers = AxiosHeaders.from(req.headers ?? {});
  if (token) req.headers.set("Authorization", `Bearer ${token}`);
  else req.headers.delete("Authorization");
  return req;
});

api.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(toApiError(err)),
);

export async function apiRequest<T = unknown>(req: AxiosRequestConfig): Promise<T> {
  const res = await api.request<T>(req);
  return res.data;
}

export function apiGet<T = unknown>(path: string, req?: Omit<AxiosRequestConfig, "url" | "method">) {
  return apiRequest<T>({ ...req, url: path, method: "GET" });
}

export function apiPost<T = unknown>(
  path: string,
  data?: unknown,
  req?: Omit<AxiosRequestConfig, "url" | "method" | "data">,
) {
  return apiRequest<T>({ ...req, url: path, method: "POST", data });
}

export function apiPatch<T = unknown>(
  path: string,
  data?: unknown,
  req?: Omit<AxiosRequestConfig, "url" | "method" | "data">,
) {
  return apiRequest<T>({ ...req, url: path, method: "PATCH", data });
}

export function apiDelete<T = unknown>(path: string, req?: Omit<AxiosRequestConfig, "url" | "method">) {
  return apiRequest<T>({ ...req, url: path, method: "DELETE" });
}

