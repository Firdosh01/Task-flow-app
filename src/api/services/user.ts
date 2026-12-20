import type { User } from "../../interfaces/models";
import type { ProfileChanges } from "../../interfaces/user";
import { del, get, patch, put } from "../client";

export const getMe = () => get<User>("/users/me");

export const updateMe = (changes: ProfileChanges) =>
  patch<User>("/users/me", changes);

export const changePassword = (body: {
  currentPassword: string;
  newPassword: string;
}) => put<{ message: string }>("/users/me/password", body);

export const deleteAccount = (password: string) =>
  del<{ message: string }>("/users/me", { password });
