import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    signup: vi.fn(),
    loginWithGoogle: vi.fn(),
  }),
}));

vi.mock('../context/AppContext', () => ({
  useApp: () => ({ showToast: vi.fn() }),
}));

vi.mock('../components/auth/GoogleSignInButton', () => ({
  default: () => <button type="button">Google Sign In Mock</button>,
}));

import SignupPage from './SignupPage';

describe('SignupPage', () => {
  it('renders a back-to-home link and valid legal links without dead hash hrefs', () => {
    render(
      <MemoryRouter>
        <SignupPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /terms of service/i })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/privacy');
  });
});
