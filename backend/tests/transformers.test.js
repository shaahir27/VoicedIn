import { describe, expect, it } from 'vitest';
import {
  transformBillingPayment,
  transformBusinessProfile,
  transformClient,
  transformInvoice,
  transformInvoiceItem,
  transformPayment,
  transformSubscription,
  transformUser,
} from '../src/utils/transformers.js';

describe('transformers', () => {
  it('returns null safely when any row is null/undefined', () => {
    expect(transformInvoice(null)).toBeNull();
    expect(transformInvoiceItem(undefined)).toBeNull();
    expect(transformClient(null)).toBeNull();
    expect(transformPayment(null)).toBeNull();
    expect(transformUser(null)).toBeNull();
    expect(transformBusinessProfile(null)).toBeNull();
    expect(transformSubscription(null)).toBeNull();
    expect(transformBillingPayment(null)).toBeNull();
  });

  it('maps invoice rows with numeric totals, formatted dates, and storage-backed pdfUrl', () => {
    const row = {
      id: 'inv-1',
      number: 'INV-2611-0001',
      client_id: 'cli-1',
      client_name: 'Acme Buyer',
      company: 'Acme Co',
      client_company_name: 'Acme Pvt Ltd',
      client_gst_number: '27AABCU9603R1ZM',
      client_address: 'Mumbai',
      status: 'unpaid',
      date: new Date('2026-11-30T00:00:00.000Z'),
      due_date: '2026-12-15T00:00:00.000Z',
      paid_date: null,
      subtotal: '1000.00',
      tax_total: '180.00',
      total: '1180.00',
      notes: 'Thanks',
      terms: 'Net 15',
      template: 'modern',
      currency: 'INR',
      is_draft: false,
      include_bank_details: 1,
      pdf_url: '/uploads/invoices/old.pdf',
      pdf_storage_key: 'users/u1/invoices/inv-1/invoice.pdf',
      created_at: '2026-11-30T10:00:00Z',
    };

    const result = transformInvoice(row);
    expect(result).toMatchObject({
      id: 'inv-1',
      number: 'INV-2611-0001',
      date: '2026-11-30',
      dueDate: '2026-12-15',
      paidDate: null,
      subtotal: 1000,
      taxTotal: 180,
      total: 1180,
      includeBankDetails: true,
      pdfUrl: '/api/invoices/inv-1/pdf',
      clientDetails: {
        name: 'Acme Buyer',
        companyName: 'Acme Pvt Ltd',
        gstNumber: '27AABCU9603R1ZM',
        address: 'Mumbai',
      },
    });
  });

  it('defaults taxRate to 18 in business profile when unset and coerces client numeric stats', () => {
    const profile = transformBusinessProfile({
      business_name: 'Studio',
      tax_rate: null,
      include_bank_details: 0,
    });
    expect(profile.taxRate).toBe(18);
    expect(profile.includeBankDetails).toBe(false);

    const client = transformClient({
      id: 'c1',
      name: 'Ravi',
      company_name: 'Ravi Labs',
      gst_number: '29AABCU9603R1ZK',
      total_invoices: '4',
      total_revenue: '5200.50',
      outstanding: '800',
    });
    expect(client.totalInvoices).toBe(4);
    expect(client.totalRevenue).toBe(5200.5);
    expect(client.outstanding).toBe(800);
  });

  it('defaults user subscription status to demo', () => {
    const user = transformUser({ id: 'u1', name: 'Alex', email: 'alex@example.com' });
    expect(user.plan).toBe('demo');
    expect(user.subscriptionStatus).toBe('demo');
    expect(user.company).toBe('');
  });
});
