import { apiPost } from "../api/client";
import type { LoginInput, LoginResponse, SignupInput, SignupResponse } from "./auth.types";

export async function signup(input: SignupInput): Promise<SignupResponse> {
  return await apiPost<SignupResponse>("/api/auth/signup", {
    name: input.fullName,
    email: input.email,
    password: input.password,
  });
}

export async function login(input: LoginInput): Promise<LoginResponse> {
  return await apiPost<LoginResponse>("/api/auth/login", {
    email: input.email,
    password: input.password,
  });
}

export async function logout(): Promise<{ success: true; message: string }> {
  return await apiPost<{ success: true; message: string }>("/api/auth/logout");
}

