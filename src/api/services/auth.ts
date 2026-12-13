import type { User } from "../../data/types";
import { post, type Tokens } from "../client";

export type AuthResult = Tokens & { user: User };
type Message = { message: string };

const open = { public: true };

export const register = (body: {
  name: string;
  email: string;
  password: string;
  timezone?: string;
}) => post<AuthResult>("/auth/register", body, open);

export const login = (body: { email: string; password: string }) =>
  post<AuthResult>("/auth/login", body, open);

export const logout = (refreshToken: string) =>
  post<Message>("/auth/logout", { refreshToken }, { ...open, timeout: 5_000 });

export const logoutAll = () => post<Message>("/auth/logout-all");

export const forgotPassword = (email: string) =>
  post<Message>("/auth/forgot-password", { email }, open);

export const resetPassword = (body: {
  email: string;
  code: string;
  newPassword: string;
}) => post<Message>("/auth/reset-password", body, open);
