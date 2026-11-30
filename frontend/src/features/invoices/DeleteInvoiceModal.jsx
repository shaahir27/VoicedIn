import { createPortal } from 'react-dom';
import { Trash2 } from 'lucide-react';
import Button from '../../components/ui/Button';

export default function DeleteInvoiceModal({ invoice, deleting, onCancel, onConfirm }) {
  if (!invoice) return null;

  return createPortal((
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-invoice-title"
    >
      <button
        type="button"
        aria-label="Cancel invoice delete"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
        onClick={onCancel}
      />
      <section className="relative z-10 w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
            <Trash2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 id="delete-invoice-title" className="text-base font-bold text-slate-900">
              Delete {invoice.number}?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              This invoice will be removed from your dashboard and reports. This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant="danger"
            icon={Trash2}
            loading={deleting}
            onClick={onConfirm}
          >
            Delete Invoice
          </Button>
        </div>
      </section>
    </div>
  ), document.body);
}
