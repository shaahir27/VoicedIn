import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import InvoiceLineItemsEditor from './InvoiceLineItemsEditor';
import { computeInvoiceTotals } from '../../utils/invoiceMath';

function EditorHarness() {
  const [items, setItems] = useState([{ description: 'Design', qty: 2, rate: 500, tax: 18 }]);
  const { subtotal, taxTotal, total } = computeInvoiceTotals(items);

  return (
    <InvoiceLineItemsEditor
      items={items}
      onAddItem={() => setItems([...items, { description: '', qty: 1, rate: 0, tax: '' }])}
      onRemoveItem={(idx) => setItems(items.filter((_, i) => i !== idx))}
      onUpdateItem={(idx, field, val) => {
        const next = [...items];
        next[idx] = { ...next[idx], [field]: field === 'description' || val === '' ? val : Number(val) };
        setItems(next);
      }}
      subtotal={subtotal}
      taxTotal={taxTotal}
      total={total}
    />
  );
}

describe('InvoiceLineItemsEditor', () => {
  it('adds, updates, and removes line items while recalculating totals', async () => {
    const user = userEvent.setup();
    render(<EditorHarness />);

    expect(screen.getAllByText('₹1,000')).toHaveLength(2);
    expect(screen.getByText('₹180')).toBeInTheDocument();
    expect(screen.getByText('₹1,180')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Add Item/i }));
    const qtyInputs = screen.getAllByLabelText(/Qty/i);
    expect(qtyInputs).toHaveLength(2);

    const rateInput2 = screen.getByLabelText('Item 2 Rate');
    await user.clear(rateInput2);
    await user.type(rateInput2, '200');
    expect(screen.getByText('₹1,200')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove item 2' }));
    expect(screen.getAllByLabelText(/Qty/i)).toHaveLength(1);
    expect(screen.getByText('₹1,180')).toBeInTheDocument();
  });
});
