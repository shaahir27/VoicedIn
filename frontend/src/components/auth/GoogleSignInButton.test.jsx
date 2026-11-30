import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { apiGetMock } = vi.hoisted(() => ({
  apiGetMock: vi.fn(),
}));

vi.mock('../../utils/api', () => ({
  api: {
    get: apiGetMock,
  },
}));

import GoogleSignInButton from './GoogleSignInButton';

describe('GoogleSignInButton', () => {
  let initializeMock;
  let renderButtonMock;
  let capturedConfig;

  beforeEach(() => {
    vi.unstubAllEnvs();
    apiGetMock.mockReset();
    capturedConfig = null;
    const callOrder = [];

    initializeMock = vi.fn((cfg) => {
      callOrder.push('initialize');
      capturedConfig = cfg;
    });
    renderButtonMock = vi.fn((el, options) => {
      callOrder.push('renderButton');
      renderButtonMock.callOrder = callOrder;
      renderButtonMock.lastOptions = options;
      el.innerHTML = '<button type="button">Google Button</button>';
    });

    window.google = {
      accounts: {
        id: {
          initialize: initializeMock,
          renderButton: renderButtonMock,
        },
      },
    };
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.google;
  });

  it('falls back to /auth/config when VITE_GOOGLE_CLIENT_ID is unset and initializes before rendering', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
    apiGetMock.mockResolvedValue({ success: true, googleClientId: 'backend-client-id.apps.googleusercontent.com' });

    render(<GoogleSignInButton onCredential={vi.fn()} onError={vi.fn()} />);

    await waitFor(() => {
      expect(apiGetMock).toHaveBeenCalledWith('/auth/config');
      expect(initializeMock).toHaveBeenCalledTimes(1);
      expect(renderButtonMock).toHaveBeenCalledTimes(1);
    });

    expect(initializeMock).toHaveBeenCalledWith(
      expect.objectContaining({ client_id: 'backend-client-id.apps.googleusercontent.com' }),
    );
    expect(renderButtonMock.callOrder).toEqual(['initialize', 'renderButton']);
  });

  it('does not re-initialize Google Sign-In when onCredential changes and uses the latest callback', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'env-client-id.apps.googleusercontent.com');
    const firstHandler = vi.fn();
    const secondHandler = vi.fn();

    const { rerender } = render(<GoogleSignInButton onCredential={firstHandler} onError={vi.fn()} />);

    await waitFor(() => {
      expect(initializeMock).toHaveBeenCalledTimes(1);
    });

    rerender(<GoogleSignInButton onCredential={secondHandler} onError={vi.fn()} />);
    expect(initializeMock).toHaveBeenCalledTimes(1);

    capturedConfig.callback({ credential: 'google-jwt-token' });
    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).toHaveBeenCalledWith('google-jwt-token');
  });

  it('renders a clear unavailable fallback button when neither env nor backend provides a client ID', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
    apiGetMock.mockResolvedValue({ success: true, googleClientId: null });
    const onError = vi.fn();
    const user = userEvent.setup();

    render(<GoogleSignInButton onCredential={vi.fn()} onError={onError} />);

    const fallbackButton = await screen.findByRole('button', { name: /google/i });
    await user.click(fallbackButton);

    expect(onError).toHaveBeenCalledTimes(1);
    expect(initializeMock).not.toHaveBeenCalled();
  });
});
