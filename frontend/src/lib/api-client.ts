const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type ApiEnvelope<T> = { success: boolean; data?: T; error?: { code: string; message: string } };

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
    ...init,
  });

  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.error?.code ?? 'NETWORK_ERROR',
      payload?.error?.message ?? 'Unable to reach Local Bridge right now. Please try again.',
      response.status,
      payload?.error ? (payload.error as unknown as Record<string, unknown>) : undefined,
    );
  }
  return payload.data as T;
}

/** Like request() but returns null on 401/403 instead of throwing. Used for session checks. */
async function requestOptional<T>(path: string): Promise<T | null> {
  try {
    return await request<T>(path);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return null;
    }
    throw error;
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  getOptional: <T>(path: string) => requestOptional<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T = { deleted: boolean }>(path: string) =>
    request<T>(path, { method: 'DELETE' }),
};

export const API_BASE_URL = API_BASE;
