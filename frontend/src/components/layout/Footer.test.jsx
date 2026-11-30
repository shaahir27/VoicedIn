import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Footer from './Footer';

describe('Footer', () => {
  it('contains no dead hash-only links or bogus unimplemented pages', () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const links = Array.from(container.querySelectorAll('a'));
    expect(links.length).toBeGreaterThan(0);

    for (const anchor of links) {
      expect(anchor.getAttribute('href')).not.toBe('#');
    }

    expect(screen.queryByText(/help center/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/api docs/i)).not.toBeInTheDocument();
  });

  it('links to working legal routes and public demo', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('link', { name: /terms of service/i })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: /refund policy/i })).toHaveAttribute('href', '/refunds');
    expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute('href', '/demo');
  });
});
