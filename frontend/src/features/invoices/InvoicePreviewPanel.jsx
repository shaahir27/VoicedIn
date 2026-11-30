import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/dateHelpers';
import { getLineTotal } from '../../utils/invoiceMath';
import { assetUrl } from '../../utils/api';

export default function InvoicePreviewPanel({
  selectedTemplate,
  businessProfile,
  invoiceNumber,
  invoiceDate,
  dueDate,
  clientName,
  clientCompanyName,
  clientEmail,
  clientPhone,
  clientGstNumber,
  clientAddress,
  items,
  subtotal,
  taxTotal,
  total,
  notes,
  includeBankDetails,
}) {
  return (
    <div className="block">
      <div className="lg:sticky lg:top-24">
        <Card className="!p-0 overflow-hidden">
          <div
            className="px-4 py-3 border-b flex items-center justify-between"
            style={{ backgroundColor: selectedTemplate.colors.accent, borderColor: `${selectedTemplate.colors.primary}22` }}
          >
            <p className="text-sm font-medium text-slate-600">Live Preview</p>
            <Badge status="draft">{selectedTemplate.name}</Badge>
          </div>
          <div className="p-8 bg-white min-h-[600px]">
            <div className="flex items-start justify-between mb-8 border-b pb-5" style={{ borderColor: selectedTemplate.colors.primary }}>
              <div>
                {businessProfile?.logoUrl ? (
                  <img
                    src={assetUrl(businessProfile.logoUrl)}
                    alt="Business logo"
                    className="mb-2 max-h-14 max-w-40 object-contain"
                  />
                ) : (
                  <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: selectedTemplate.colors.primary }}>
                    {businessProfile?.businessName || 'Invoice'}
                  </h2>
                )}
                <p className="text-xs text-slate-400 mt-1">Invoice</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold" style={{ color: selectedTemplate.colors.primary }}>{invoiceNumber}</p>
                <p className="text-xs text-slate-400">Date: {formatDate(invoiceDate)}</p>
                <p className="text-xs text-slate-400">Due: {formatDate(dueDate)}</p>
              </div>
            </div>

            <div className="mb-8 p-4 rounded-xl border-l-4" style={{ backgroundColor: selectedTemplate.colors.accent, borderColor: selectedTemplate.colors.primary }}>
              <p className="text-xs font-medium text-slate-400 mb-1">BILL TO</p>
              <p className="text-sm font-semibold text-slate-800">{clientName || 'Client Name'}</p>
              <p className="text-xs text-slate-500">{clientCompanyName || ''}</p>
              <p className="text-xs text-slate-400">{clientEmail || ''}</p>
              <p className="text-xs text-slate-400">{clientPhone || ''}</p>
              {clientGstNumber ? <p className="text-xs text-slate-400">GST: {clientGstNumber}</p> : null}
              {clientAddress ? <p className="text-xs text-slate-400">{clientAddress}</p> : null}
            </div>

            <table className="w-full mb-6 text-xs">
              <thead>
                <tr className="border-b-2" style={{ borderColor: selectedTemplate.colors.primary }}>
                  <th className="text-left py-2 text-slate-500 font-medium">Item</th>
                  <th className="text-center py-2 text-slate-500 font-medium">Qty</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Rate</th>
                  <th className="text-center py-2 text-slate-500 font-medium">GST</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2 text-slate-700">{item.description || `Item ${i + 1}`}</td>
                    <td className="py-2 text-center text-slate-600">{item.qty}</td>
                    <td className="py-2 text-right text-slate-600">{formatCurrency(item.rate)}</td>
                    <td className="py-2 text-center text-slate-600">{item.tax === '' ? '-' : `${item.tax}%`}</td>
                    <td className="py-2 text-right text-slate-800 font-medium">{formatCurrency(getLineTotal(item))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-48 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="text-slate-600">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Tax</span>
                  <span className="text-slate-600">{formatCurrency(taxTotal)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold border-t border-slate-200 pt-2">
                  <span className="text-slate-800">Total</span>
                  <span style={{ color: selectedTemplate.colors.primary }}>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>

            {notes && (
              <div className="mt-8 pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-400 mb-1">Notes</p>
                <p className="text-xs text-slate-500">{notes}</p>
                {includeBankDetails && <p className="text-xs text-slate-400 mt-2">Bank details will be included in the downloaded PDF.</p>}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
