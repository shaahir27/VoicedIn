import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ClientFormModal from './ClientFormModal';

function ModalHarness({ onSubmit }) {
  const [client, setClient] = useState({
    name: '',
    companyName: '',
    email: '',
    phone: '',
    gstNumber: '',
    address: '',
  });

  return (
    <ClientFormModal
      isOpen
      onClose={vi.fn()}
      title="Add New Client"
      submitLabel="Add Client"
      client={client}
      onChange={setClient}
      onSubmit={() => onSubmit(client)}
    />
  );
}

describe('ClientFormModal', () => {
  it('keeps submit disabled until required fields are filled and normalizes GST to uppercase', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ModalHarness onSubmit={onSubmit} />);

    const submitButton = screen.getByRole('button', { name: 'Add Client' });
    expect(submitButton).toBeDisabled();

    await user.type(screen.getByPlaceholderText('Client name'), 'Asha');
    await user.type(screen.getByPlaceholderText('Company name'), 'Asha Labs');
    await user.type(screen.getByPlaceholderText('22AAAAA0000A1Z5'), '27aabcu9603r1zm');
    await user.type(screen.getByPlaceholderText('Full address'), 'Mumbai');

    expect(submitButton).toBeEnabled();
    await user.click(submitButton);

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Asha',
      companyName: 'Asha Labs',
      gstNumber: '27AABCU9603R1ZM',
      address: 'Mumbai',
    }));
  });
});
