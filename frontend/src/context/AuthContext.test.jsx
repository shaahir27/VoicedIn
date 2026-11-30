import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import { UNAUTHORIZED_EVENT } from '../utils/api';
import { setAuthToken } from '../utils/authToken';

function AuthProbe() {
  const { isAuthenticated, user } = useAuth();
  return <span data-testid="auth-state">{isAuthenticated ? user.email : 'anonymous'}</span>;
}

describe('AuthContext', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('clears authenticated React state when an unauthorized event is emitted', async () => {
    setAuthToken('valid-token', true);
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify({
      success: true,
      user: { id: 'u1', email: 'alex@freelance.io', plan: 'active' },
    }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }));

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-state')).toHaveTextContent('alex@freelance.io');
    });

    act(() => {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    });

    await waitFor(() => {
      expect(screen.getByTestId('auth-state')).toHaveTextContent('anonymous');
    });
  });
});
