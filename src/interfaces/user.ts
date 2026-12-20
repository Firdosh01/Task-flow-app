import type { Tokens } from "./api";
import type { User } from "./models";

export type ProfileChanges = Partial<{
  name: string;
  email: string;
  role: string;
  currentPassword: string;
  timezone: string;
}>;

export type AuthResult = Tokens & { user: User };

export type Message = { message: string };
