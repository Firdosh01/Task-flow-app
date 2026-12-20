/** Transport-level shapes shared by the HTTP client and the services. */
export type Tokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type Meta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Envelope<T, M = Meta> = { success: boolean; data: T; meta?: M };

export type Page<T, M = Meta> = { items: T[]; meta: M };

export type Session = { accessToken: string; refreshToken: string };

export type ErrorDetail = { field: string | null; message: string };

export type ErrorBody = {
  error?: { code?: string; message?: string; details?: ErrorDetail[] };
};
