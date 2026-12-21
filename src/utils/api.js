import { auth } from './firebase';

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

/** The server needs a signed-in user for this call. */
export class AuthRequiredError extends Error {
  constructor(message = 'Sign in required') {
    super(message);
    this.name = 'AuthRequiredError';
  }
}

/** Too many requests; retryAfterSeconds / resetsAt say when to try again, if known. */
export class RateLimitedError extends Error {
  constructor(message, { retryAfterSeconds = null, resetsAt = null } = {}) {
    super(message);
    this.name = 'RateLimitedError';
    this.retryAfterSeconds = retryAfterSeconds;
    this.resetsAt = resetsAt;
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function currentIdToken() {
  const user = auth?.currentUser;
  return user ? user.getIdToken() : null;
}

/**
 * Calls our backend. Adds the signed-in user's Firebase ID token, sends `json` as the body,
 * and returns the parsed JSON response. Throws AuthRequiredError (401), RateLimitedError (429)
 * or ApiError (anything else not OK).
 */
export async function apiFetch(path, { method = 'GET', json, headers = {}, signal } = {}) {
  const token = await currentIdToken();
  const response = await fetch(`${BACKEND_URL}${path}`, {
    method,
    signal,
    headers: {
      ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;

  const message = data?.error || `Request failed (${response.status})`;
  if (response.status === 401) throw new AuthRequiredError(message);
  if (response.status === 429) {
    const retry = Number(response.headers.get('Retry-After'));
    throw new RateLimitedError(message, {
      retryAfterSeconds: Number.isFinite(retry) && retry > 0 ? retry : null,
      resetsAt: data?.resetsAt || null,
    });
  }
  throw new ApiError(message, response.status);
}
