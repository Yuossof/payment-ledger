import type { LoginPayload, RegisterPayload, User } from "@/types/api";
import { apiRequest } from "./client";

export const authApi = {
  login: (payload: LoginPayload) =>
    apiRequest<User>("/auth/login", {
      method: "POST",
      body: payload,
      skipAuthRefresh: true,
    }),

  register: (payload: RegisterPayload) =>
    apiRequest<User>("/auth/register", {
      method: "POST",
      body: payload,
      skipAuthRefresh: true,
    }),

  refresh: () =>
    apiRequest<null>("/auth/refresh", {
      method: "POST",
      skipAuthRefresh: true,
    }),

  logout: () =>
    apiRequest<null>("/auth/logout", {
      method: "POST",
      skipAuthRefresh: true,
    }),

  getProfile: () =>
    apiRequest<User>("/profile/", {
      method: "GET",
    }),
};
