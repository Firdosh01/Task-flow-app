import { isAxiosError } from "axios";

export type ErrorDetail = { field: string | null; message: string };

type ErrorBody = {
  error?: { code?: string; message?: string; details?: ErrorDetail[] };
};

export class ApiError extends Error {
  code: string;
  status?: number;
  details: ErrorDetail[];

  constructor(
    message: string,
    code: string,
    status?: number,
    details: ErrorDetail[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }

  get isTransient() {
    if (this.code === "NETWORK_ERROR" || this.code === "TIMEOUT") return true;
    return this.status !== undefined && this.status >= 500;
  }
}

const STATUS_MESSAGES: Record<number, string> = {
  413: "That file or request is too large.",
  429: "Too many attempts, please try again later.",
  503: "The server is unavailable. Please try again shortly.",
};

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!isAxiosError(error)) {
    return new ApiError("Something went wrong. Please try again.", "UNKNOWN");
  }

  const { response } = error;

  if (!response) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return new ApiError("The server took too long to respond.", "TIMEOUT");
    }
    return new ApiError(
      "Can’t reach the server. Check your connection and try again.",
      "NETWORK_ERROR",
    );
  }

  const body = (response.data as ErrorBody | undefined)?.error;
  const message =
    body?.message ??
    STATUS_MESSAGES[response.status] ??
    "Something went wrong on the server.";
  const details = Array.isArray(body?.details) ? body.details : [];

  return new ApiError(
    message,
    body?.code ?? "HTTP_ERROR",
    response.status,
    details,
  );
}

export function fieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (!(error instanceof ApiError)) return result;

  for (const detail of error.details) {
    if (!detail.field) continue;
    const name = detail.field.split(".")[0];
    if (!result[name]) result[name] = detail.message;
  }
  return result;
}

export function errorMessage(error: unknown) {
  const apiError = toApiError(error);
  if (apiError.details.length === 0) return apiError.message;
  return apiError.details.map((detail) => detail.message).join("\n");
}
