import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const authMock = { currentUser: null };
vi.mock('./firebase', () => ({ auth: authMock }));

const { apiFetch, AuthRequiredError, RateLimitedError, ApiError, BACKEND_URL } = await import('./api');

const respond = (status, body, headers = {}) =>
  Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => headers[k] ?? null },
    json: () => Promise.resolve(body),
  });

describe('apiFetch', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
    authMock.currentUser = null;
  });
  afterEach(() => vi.restoreAllMocks());

  it('sends no Authorization header when signed out', async () => {
    fetch.mockReturnValue(respond(200, { status: 'ok' }));
    await apiFetch('/api/health');
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe(`${BACKEND_URL}/api/health`);
    expect(init.headers.Authorization).toBeUndefined();
  });

  it('adds the ID token and JSON body when signed in', async () => {
    authMock.currentUser = { getIdToken: vi.fn().mockResolvedValue('id-token-123') };
    fetch.mockReturnValue(respond(200, { text: 'hi' }));
    const data = await apiFetch('/api/chat', { method: 'POST', json: { message: 'hello' } });
    const [, init] = fetch.mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer id-token-123');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual({ message: 'hello' });
    expect(data).toEqual({ text: 'hi' });
  });

  it('maps 401 to AuthRequiredError', async () => {
    fetch.mockReturnValue(respond(401, { error: 'Sign in required' }));
    await expect(apiFetch('/api/chat', { method: 'POST', json: {} })).rejects.toBeInstanceOf(AuthRequiredError);
  });

  it('maps 429 to RateLimitedError with retry details', async () => {
    fetch.mockReturnValue(respond(429, { error: 'Daily assistant limit reached', resetsAt: '2026-12-22T18:30:00.000Z' }, { 'Retry-After': '60' }));
    const err = await apiFetch('/api/chat').catch((e) => e);
    expect(err).toBeInstanceOf(RateLimitedError);
    expect(err.retryAfterSeconds).toBe(60);
    expect(err.resetsAt).toBe('2026-12-22T18:30:00.000Z');
  });

  it('maps other failures to ApiError with the status', async () => {
    fetch.mockReturnValue(respond(502, { error: 'The assistant could not answer right now' }));
    const err = await apiFetch('/api/chat').catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(502);
    expect(err.message).toBe('The assistant could not answer right now');
  });
});
