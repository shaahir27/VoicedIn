import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import LegalPage from './LegalPage';

describe('LegalPage', () => {
  it.each([
    ['privacy', /privacy policy/i, /does not access your gmail, drive, or contacts/i],
    ['terms', /terms of service/i, /chartered accountant or tax advisor/i],
    ['refunds', /refund policy/i, /5–7 business days/i],
  ])('renders accurate VoicedIn legal content for %s', (type, headingPattern, detailPattern) => {
    render(
      <MemoryRouter>
        <LegalPage type={type} />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: headingPattern })).toBeInTheDocument();
    expect(screen.getByText(detailPattern)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');
  });
});
