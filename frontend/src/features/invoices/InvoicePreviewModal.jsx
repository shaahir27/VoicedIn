import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Copy, Download, Pencil, Trash2, X } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/dateHelpers';
import { getLineTotal } from '../../utils/invoiceMath';

export default function InvoicePreviewModal({
  invoice,
  onClose,
  onDownloadPdf,
  onShare,
  onRequestDelete,
  onMarkPaid,
  sharingInvoiceId,
  deletingInvoiceId,
}) {
  if (!invoice) return null;

  return createPortal((
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-preview-title"
    >
      <button type="button" aria-label="Close invoice preview" className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" onClick={onClose} />
      <section
        className="relative z-10 flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[88vh] sm:max-w-4xl sm:rounded-2xl"
        onClick={event => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p id="invoice-preview-title" className="truncate text-sm font-bold text-slate-900 sm:text-lg">{invoice.number}</p>
            <p className="text-xs text-slate-500 sm:text-sm">{formatDate(invoice.date)}</p>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded-lg p-2 hover:bg-slate-100" aria-label="Close preview">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <div className="grid gap-4 md:grid-cols-[1fr_240px]">
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Client</p>
                  <p className="mt-1 break-words text-base font-semibold text-slate-900">{invoice.clientName}</p>
                  <p className="break-words text-sm text-slate-500">{invoice.clientCompanyName || invoice.company || 'No company added'}</p>
                </div>
                <div className="shrink-0"><Badge status={invoice.status} /></div>
              </div>
              {invoice.clientGstNumber && <p className="mt-3 break-words text-xs text-slate-500">GST: {invoice.clientGstNumber}</p>}
              {invoice.clientAddress && <p className="mt-1 break-words text-xs text-slate-500">{invoice.clientAddress}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
              <div className="rounded-xl border border-slate-100 p-3">
                <p className="text-xs text-slate-400">Due Date</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{formatDate(invoice.dueDate)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3 md:text-right">
                <p className="text-xs text-slate-400">Total</p>
                <p className="mt-1 text-lg font-bold text-primary-600 sm:text-2xl">{formatCurrency(invoice.total)}</p>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Items</p>

            <div className="space-y-2 md:hidden">
              {(invoice.items || []).map((item, i) => (
                <div key={i} className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
                  <p className="break-words text-sm font-semibold text-slate-800">{item.description || `Item ${i + 1}`}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-500">
                    <div><span className="block text-slate-400">Qty</span>{item.qty}</div>
                    <div><span className="block text-slate-400">GST</span>{Number(item.tax || 0)}%</div>
                    <div className="text-right"><span className="block text-slate-400">Amount</span>{formatCurrency(getLineTotal(item))}</div>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Rate: {formatCurrency(item.rate)}</p>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-2 text-left font-medium text-slate-500">Item</th>
                    <th className="py-2 text-center font-medium text-slate-500">Qty</th>
                    <th className="py-2 text-right font-medium text-slate-500">Rate</th>
                    <th className="py-2 text-center font-medium text-slate-500">GST</th>
                    <th className="py-2 text-right font-medium text-slate-500">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(invoice.items || []).map((item, i) => (
                    <tr key={i} className="border-b border-slate-50">
                      <td className="max-w-[260px] break-words py-3 text-slate-700">{item.description || `Item ${i + 1}`}</td>
                      <td className="py-3 text-center text-slate-600">{item.qty}</td>
                      <td className="py-3 text-right text-slate-600">{formatCurrency(item.rate)}</td>
                      <td className="py-3 text-center text-slate-600">{Number(item.tax || 0)}%</td>
                      <td className="py-3 text-right font-semibold text-slate-800">{formatCurrency(getLineTotal(item))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(invoice.items || []).length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
                No items added yet.
              </div>
            )}
          </div>
        </div>

        <footer className="grid shrink-0 grid-cols-2 gap-2 border-t border-slate-100 bg-white px-4 py-3 sm:flex sm:justify-end sm:px-5">
          <Link to={`/invoices/${invoice.id}/edit`} className="inline-flex w-full sm:w-auto">
            <Button variant="outline" icon={Pencil} fullWidth className="sm:w-auto">Edit</Button>
          </Link>
          <Button variant="outline" icon={Download} fullWidth className="sm:w-auto" onClick={() => onDownloadPdf(invoice)}>Download</Button>
          <Button variant="outline" icon={Copy} fullWidth className="sm:w-auto" loading={sharingInvoiceId === invoice.id} onClick={() => onShare(invoice)}>Share</Button>
          <Button variant="danger" icon={Trash2} fullWidth className="sm:w-auto" loading={deletingInvoiceId === invoice.id} onClick={() => onRequestDelete(invoice)}>Delete</Button>
          {(invoice.status === 'unpaid' || invoice.status === 'overdue') && (
            <button
              type="button"
              onClick={() => {
                onMarkPaid(invoice);
                onClose();
              }}
              className="col-span-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white sm:col-span-1"
            >
              Mark as Paid
            </button>
          )}
        </footer>
      </section>
    </div>
  ), document.body);
}
