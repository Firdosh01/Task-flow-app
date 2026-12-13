import { get } from "../client";

export const getHealth = () =>
  get<{ status: string }>("/health", undefined, {
    public: true,
    timeout: 8_000,
  });
