import { Plus, Trash2 } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import { getLineSubtotal } from '../../utils/invoiceMath';

export default function InvoiceLineItemsEditor({
  items,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  subtotal,
  taxTotal,
  total,
}) {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-700">Line Items</h3>
        <Button variant="ghost" size="sm" onClick={onAddItem} icon={Plus}>Add Item</Button>
      </div>

      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="bg-slate-50 rounded-xl p-3 space-y-3 animate-fade-in">
            <div className="flex items-start gap-2">
              <input
                type="text"
                placeholder="Description"
                value={item.description}
                onChange={e => onUpdateItem(i, 'description', e.target.value)}
                className="flex-1 bg-white rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400"
              />
              {items.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove item ${i + 1}`}
                  onClick={() => onRemoveItem(i)}
                  className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 mb-0.5 block">Qty</label>
                <input
                  type="number"
                  min="1"
                  aria-label={`Item ${i + 1} Qty`}
                  value={item.qty}
                  onChange={e => onUpdateItem(i, 'qty', e.target.value)}
                  className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 mb-0.5 block">Rate (₹)</label>
                <input
                  type="number"
                  min="0"
                  aria-label={`Item ${i + 1} Rate`}
                  value={item.rate}
                  onChange={e => onUpdateItem(i, 'rate', e.target.value)}
                  className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 mb-0.5 block">GST %</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Enter GST"
                  aria-label={`Item ${i + 1} GST`}
                  value={item.tax}
                  onChange={e => onUpdateItem(i, 'tax', e.target.value)}
                  className="w-full bg-white rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 mb-0.5 block">Amount</label>
                <div className="bg-slate-100 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700">
                  {formatCurrency(getLineSubtotal(item))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Subtotal</span>
          <span className="font-medium text-slate-700">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Tax</span>
          <span className="font-medium text-slate-700">{formatCurrency(taxTotal)}</span>
        </div>
        <div className="flex justify-between text-base font-bold pt-2 border-t border-slate-100">
          <span className="text-slate-800">Total</span>
          <span className="text-primary-600">{formatCurrency(total)}</span>
        </div>
      </div>
    </Card>
  );
}
