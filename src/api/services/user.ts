import type { User } from "../../data/types";
import { del, get, patch, put } from "../client";
import { imageForm, type UploadImage, uploadConfig } from "../upload";

export type ProfileChanges = Partial<{
  name: string;
  email: string;
  role: string;
  currentPassword: string;
  timezone: string;
}>;

export const getMe = () => get<User>("/users/me");

export const updateMe = (changes: ProfileChanges) =>
  patch<User>("/users/me", changes);

export const changePassword = (body: {
  currentPassword: string;
  newPassword: string;
}) => put<{ message: string }>("/users/me/password", body);

export const uploadAvatar = async (image: UploadImage) =>
  put<User>("/users/me/avatar", await imageForm(image), uploadConfig);

export const removeAvatar = () => del<User>("/users/me/avatar");

export const deleteAccount = (password: string) =>
  del<{ message: string }>("/users/me", { password });
