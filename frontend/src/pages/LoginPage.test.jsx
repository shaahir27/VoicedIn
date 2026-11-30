import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

const mockLogin = vi.fn();
const mockShowToast = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    login: mockLogin,
    loginWithGoogle: vi.fn(),
  }),
}));

vi.mock('../context/AppContext', () => ({
  useApp: () => ({
    showToast: mockShowToast,
  }),
}));

vi.mock('../components/auth/GoogleSignInButton', () => ({
  default: () => <div data-testid="google-signin" />,
}));

import LoginPage from './LoginPage';

describe('LoginPage', () => {
  it('submits credentials and redirects to /dashboard on success', async () => {
    mockLogin.mockResolvedValueOnce(undefined);
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<div>Dashboard Ready</div>} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('you@example.com'), 'alex@freelance.io');
    await user.type(screen.getByPlaceholderText('••••••••'), 'demo123');
    await user.click(screen.getByRole('button', { name: /Log in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('alex@freelance.io', 'demo123', true);
      expect(screen.getByText('Dashboard Ready')).toBeInTheDocument();
    });
  });

  it('shows an error toast when login fails', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Invalid email or password'));
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByPlaceholderText('you@example.com'), 'alex@freelance.io');
    await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /Log in/i }));

    await waitFor(() => {
      expect(mockShowToast).toHaveBeenCalledWith('Invalid email or password', 'error');
    });
  });
});
