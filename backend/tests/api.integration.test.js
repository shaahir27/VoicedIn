import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { generateToken } from '../src/utils/jwt.js';

const { queryMock, connectMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  connectMock: vi.fn(),
}));

vi.mock('../src/db/pool.js', () => ({
  default: {
    query: queryMock,
    connect: connectMock,
    on: vi.fn(),
    end: vi.fn(),
  },
}));

import app from '../src/app.js';

const USER_1 = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'User One',
  email: 'one@example.com',
  subscription_status: 'active',
  business_name: 'One Studio',
};

const DEMO_USER = {
  id: '22222222-2222-4222-8222-222222222222',
  name: 'Demo User',
  email: 'demo@example.com',
  subscription_status: 'demo',
  business_name: 'Demo Studio',
};

function makeClientMock(handler) {
  return {
    query: vi.fn(handler),
    release: vi.fn(),
  };
}

describe('Express API integration contracts', () => {
  beforeEach(() => {
    queryMock.mockReset();
    connectMock.mockReset();
  });

  it('returns service metadata on GET /api and enforces security headers', async () => {
    const res = await request(app).get('/api');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('VoicedIn API');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('rejects disallowed CORS origins and returns 404 JSON for unknown routes', async () => {
    const corsBlocked = await request(app).get('/api').set('Origin', 'https://evil.example.com');
    expect(corsBlocked.status).toBe(500);

    const notFound = await request(app).get('/api/does-not-exist');
    expect(notFound.status).toBe(404);
    expect(notFound.body).toEqual({ success: false, message: 'Endpoint not found' });
  });

  it('returns 200 on /api/health?keepalive=1 when required schema exists and 503 when DB is unreachable', async () => {
    queryMock
      .mockResolvedValueOnce({
        rows: [{
          users_table: 'users',
          business_profiles_table: 'business_profiles',
          clients_table: 'clients',
          invoices_table: 'invoices',
          invoice_items_table: 'invoice_items',
          user_auth_identities_table: 'user_auth_identities',
          audit_log_events_table: 'audit_log_events',
          schema_migrations_table: 'schema_migrations',
        }],
      })
      .mockResolvedValueOnce({ rows: [{ filename: '009_enable_rls_on_hardening_tables.sql' }] })
      .mockResolvedValueOnce({
        rows: [
          { conname: 'invoice_items_qty_non_negative' },
          { conname: 'invoices_total_non_negative' },
          { conname: 'payment_records_amount_non_negative' },
        ],
      });

    const okRes = await request(app).get('/api/health?keepalive=1');
    expect(okRes.status).toBe(200);
    expect(okRes.body.status).toBe('ok');
    expect(okRes.body.database).toBe('ok');
    expect(okRes.body.rest).toEqual({ enabled: false, ok: false });

    queryMock.mockRejectedValueOnce(new Error('connection refused'));
    const errRes = await request(app).get('/api/health');
    expect(errRes.status).toBe(503);
    expect(errRes.body.database).toBe('unreachable');
  });

  it('blocks unauthenticated and invalid-JWT requests to protected routes with 401', async () => {
    const noToken = await request(app).get('/api/invoices');
    expect(noToken.status).toBe(401);

    const badToken = await request(app)
      .get('/api/invoices')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(badToken.status).toBe(401);
  });

  it('enforces demo 3-invoice limit via demoAware + createInvoice', async () => {
    const token = generateToken({ userId: DEMO_USER.id, email: DEMO_USER.email });

    queryMock
      .mockResolvedValueOnce({ rows: [DEMO_USER] }) // authenticate
      .mockResolvedValueOnce({ rows: [{ total: '3' }] }); // getUserInvoiceCount

    const res = await request(app)
      .post('/api/invoices')
      .set('Authorization', `Bearer ${token}`)
      .send({
        clientName: 'Client',
        clientCompanyName: 'Client Co',
        clientGstNumber: '27AABCU9603R1ZM',
        clientAddress: 'Mumbai',
        date: '2026-11-30',
        items: [{ description: 'Work', qty: 1, rate: 100, tax: 18 }],
      });

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Demo is limited to 3 invoices/);
  });

  it('blocks demo users from premium-only export routes with 403', async () => {
    const token = generateToken({ userId: DEMO_USER.id, email: DEMO_USER.email });
    queryMock.mockResolvedValueOnce({ rows: [DEMO_USER] });

    const res = await request(app)
      .post('/api/exports/csv')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/requires a Premium subscription/i);
  });

  it('computes invoice totals server-side ignoring tampered client total and scopes queries to authenticated userId', async () => {
    const token = generateToken({ userId: USER_1.id, email: USER_1.email });
    const createdInvoiceId = '99999999-9999-4999-8999-999999999999';

    let insertedInvoiceParams = null;
    const txClient = makeClientMock(async (sql, params) => {
      if (sql === 'BEGIN' || sql === 'COMMIT' || sql === 'ROLLBACK') return { rows: [] };
      if (sql.includes('INSERT INTO invoices')) {
        insertedInvoiceParams = params;
        return { rows: [{ id: createdInvoiceId }] };
      }
      return { rows: [] };
    });

    connectMock.mockResolvedValueOnce(txClient);

    queryMock
      .mockResolvedValueOnce({ rows: [USER_1] }) // authenticate
      .mockResolvedValueOnce({ rows: [{ include_bank_details: false }] }) // resolveIncludeBankDetails
      .mockResolvedValueOnce({
        rows: [{
          id: createdInvoiceId,
          user_id: USER_1.id,
          number: 'INV-2611-0001',
          client_id: 'cli-1',
          client_name: 'Buyer',
          client_company_name: 'Buyer Co',
          client_gst_number: '27AABCU9603R1ZM',
          client_address: 'Pune',
          status: 'unpaid',
          date: '2026-11-30',
          subtotal: '2000',
          tax_total: '360',
          total: '2360',
          items: [],
        }],
      }) // getInvoice
      .mockResolvedValueOnce({
        rows: [{
          id: 'item-1',
          invoice_id: createdInvoiceId,
          description: 'Consulting',
          qty: '2',
          rate: '1000',
          tax: '18',
          line_total: '2360',
        }],
      }); // attachInvoiceItems

    const res = await request(app)
      .post('/api/invoices')
      .set('Authorization', `Bearer ${token}`)
      .send({
        userId: 'attacker-spoofed-id',
        clientId: 'cli-1',
        number: 'INV-2611-0001',
        clientName: 'Buyer',
        clientCompanyName: 'Buyer Co',
        clientGstNumber: '27AABCU9603R1ZM',
        clientAddress: 'Pune',
        date: '2026-11-30',
        subtotal: 1,
        taxTotal: 0,
        total: 1,
        items: [{ description: 'Consulting', qty: 2, rate: 1000, tax: 18 }],
      });

    expect(res.status).toBe(201);
    expect(insertedInvoiceParams[0]).toBe(USER_1.id);
    expect(insertedInvoiceParams[11]).toBe(2000); // subtotal
    expect(insertedInvoiceParams[12]).toBe(360);  // tax_total
    expect(insertedInvoiceParams[13]).toBe(2360); // total
    expect(res.body.invoice.total).toBe(2360);
  });

  it('rejects godmode routes without valid key and allows valid key', async () => {
    const unauthorized = await request(app).get('/api/godmode/payment-requests');
    expect(unauthorized.status).toBe(401);

    queryMock.mockResolvedValueOnce({ rows: [] });
    const authorized = await request(app)
      .get('/api/godmode/payment-requests')
      .set('x-godmode-key', 'test-godmode-admin-key');
    expect(authorized.status).toBe(200);
    expect(authorized.body).toEqual({ success: true, requests: [] });
  });

  it('rejects export path traversal and returns 404 when accessing another user invoice', async () => {
    const token = generateToken({ userId: USER_1.id, email: USER_1.email });

    queryMock.mockResolvedValueOnce({ rows: [USER_1] });
    const traversalRes = await request(app)
      .get('/api/exports/download/..%2F..%2Fetc%2Fpasswd')
      .set('Authorization', `Bearer ${token}`);
    expect(traversalRes.status).toBe(400);

    queryMock
      .mockResolvedValueOnce({ rows: [USER_1] })
      .mockResolvedValueOnce({ rows: [] });
    const otherInvoiceRes = await request(app)
      .get('/api/invoices/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')
      .set('Authorization', `Bearer ${token}`);
    expect(otherInvoiceRes.status).toBe(404);
  });

  it('exposes public Google client config without secrets on GET /api/auth/config', async () => {
    const res = await request(app).get('/api/auth/config');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('googleClientId');
    expect(res.body).not.toHaveProperty('clientSecret');
    expect(res.body).not.toHaveProperty('googleClientSecret');
  });
});
