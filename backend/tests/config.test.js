import { describe, expect, it, vi } from 'vitest';
import { createConfig, loadEnvFiles } from '../src/config/index.js';

describe('createConfig', () => {
  it('throws in production when DATABASE_URL is missing', () => {
    expect(() =>
      createConfig({
        NODE_ENV: 'production',
        JWT_SECRET: 'real-prod-jwt-secret-123456',
      })
    ).toThrow(/DATABASE_URL/);
  });

  it('throws in production when JWT_SECRET is missing or uses a dev placeholder', () => {
    expect(() =>
      createConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@host:5432/db',
      })
    ).toThrow(/JWT_SECRET/);

    expect(() =>
      createConfig({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@host:5432/db',
        JWT_SECRET: 'dev-secret-change-me',
      })
    ).toThrow(/JWT_SECRET/);
  });

  it('does not expose a default dev godmode key in production', () => {
    const cfg = createConfig({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@host:5432/db',
      JWT_SECRET: 'real-prod-jwt-secret-123456',
    });

    expect(cfg.godmode.adminKey).toBe('');
  });

  it('rejects dev placeholder godmode keys in production', () => {
    const cfg = createConfig({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@host:5432/db',
      JWT_SECRET: 'real-prod-jwt-secret-123456',
      GODMODE_ADMIN_KEY: 'change-this-admin-key',
    });

    expect(cfg.godmode.adminKey).toBe('');
  });

  it('merges custom FRONTEND_URL entries with defaults and trims API_PUBLIC_URL trailing slashes', () => {
    const cfg = createConfig({
      NODE_ENV: 'development',
      FRONTEND_URL: 'https://custom.voicedin.lat, https://voicedin.lat',
      API_PUBLIC_URL: 'https://api.voicedin.lat///',
    });

    expect(cfg.frontendUrls).toContain('https://custom.voicedin.lat');
    expect(cfg.frontendUrls).toContain('https://voicedin.lat');
    expect(cfg.apiPublicUrl).toBe('https://api.voicedin.lat');
  });

  it('loads root .env before backend/.env fallback when present', () => {
    const load = vi.fn();
    const existsSync = vi.fn(() => true);

    loadEnvFiles({ existsSync, load });

    expect(load).toHaveBeenCalledTimes(2);
    expect(load.mock.calls[0][0].path).toMatch(/[\\/]VoicedIn[\\/]\.env$/);
    expect(load.mock.calls[1][0].path).toMatch(/[\\/]VoicedIn[\\/]backend[\\/]\.env$/);
  });
});
