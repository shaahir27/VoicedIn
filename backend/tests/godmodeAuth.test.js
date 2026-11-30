import { describe, expect, it, vi } from 'vitest';
import config from '../src/config/index.js';
import { godmodeAuth } from '../src/middleware/godmodeAuth.js';

function runMiddleware(providedKey) {
  const req = { headers: providedKey === undefined ? {} : { 'x-godmode-key': providedKey } };
  const next = vi.fn();
  godmodeAuth(req, {}, next);
  return next;
}

describe('godmodeAuth middleware', () => {
  it('fails closed when godmode adminKey is empty', () => {
    const original = config.godmode.adminKey;
    config.godmode.adminKey = '';
    try {
      const next = runMiddleware('');
      expect(next).toHaveBeenCalledTimes(1);
      expect(next.mock.calls[0][0]).toBeInstanceOf(Error);
      expect(next.mock.calls[0][0].statusCode).toBe(401);
    } finally {
      config.godmode.adminKey = original;
    }
  });

  it('rejects keys with different length or mismatched content', () => {
    const original = config.godmode.adminKey;
    config.godmode.adminKey = 'super-secret-godmode-key';
    try {
      const shortNext = runMiddleware('short');
      expect(shortNext.mock.calls[0][0]?.statusCode).toBe(401);

      const wrongNext = runMiddleware('super-secret-godmode-kex');
      expect(wrongNext.mock.calls[0][0]?.statusCode).toBe(401);
    } finally {
      config.godmode.adminKey = original;
    }
  });

  it('allows matching x-godmode-key header without passing an error', () => {
    const original = config.godmode.adminKey;
    config.godmode.adminKey = 'super-secret-godmode-key';
    try {
      const next = runMiddleware('super-secret-godmode-key');
      expect(next).toHaveBeenCalledWith();
    } finally {
      config.godmode.adminKey = original;
    }
  });
});
