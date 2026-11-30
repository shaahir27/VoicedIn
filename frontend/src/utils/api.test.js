import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, UNAUTHORIZED_EVENT } from './api';
import { getAuthToken, setAuthToken } from './authToken';

describe('api client', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('attaches Bearer token and parses JSON responses', async () => {
    setAuthToken('jwt-123', true);
    globalThis.fetch = vi.fn(async (_url, options) => {
      expect(options.headers.Authorization).toBe('Bearer jwt-123');
      return new Response(JSON.stringify({ success: true, count: 2 }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    const data = await api.get('/invoices');
    expect(data).toEqual({ success: true, count: 2 });
  });

  it('clears stored token and dispatches unauthorized event on 401 responses', async () => {
    setAuthToken('expired-jwt', true);
    const handler = vi.fn();
    window.addEventListener(UNAUTHORIZED_EVENT, handler);

    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({ message: 'Invalid or expired token' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    }));

    await expect(api.get('/users/me')).rejects.toThrow('Invalid or expired token');
    expect(getAuthToken()).toBeNull();
    expect(handler).toHaveBeenCalledTimes(1);

    window.removeEventListener(UNAUTHORIZED_EVENT, handler);
  });
});
