import { beforeEach, describe, expect, it, vi } from 'vitest';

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

import { markAsPaid, markAsUnpaid } from '../src/modules/payments/payments.service.js';
import { approvePremiumPaymentRequest } from '../src/modules/godmode/godmode.service.js';

describe('payments and godmode transactional invariants', () => {
  beforeEach(() => {
    queryMock.mockReset();
    connectMock.mockReset();
  });

  it('rejects marking an already-paid invoice as paid and rolls back transaction', async () => {
    const queries = [];
    const client = {
      query: vi.fn(async (sql) => {
        queries.push(sql);
        if (sql.includes('SELECT * FROM invoices')) {
          return { rows: [{ id: 'inv-1', status: 'paid', number: 'INV-1', client_name: 'A', total: 100 }] };
        }
        return { rows: [] };
      }),
      release: vi.fn(),
    };
    connectMock.mockResolvedValueOnce(client);

    await expect(markAsPaid('user-1', 'inv-1')).rejects.toThrow(/already paid/i);
    expect(queries).toContain('BEGIN');
    expect(queries).toContain('ROLLBACK');
    expect(queries).not.toContain('COMMIT');
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  it('wraps markAsUnpaid in a transaction and rolls back if deleting payment records fails', async () => {
    const queries = [];
    const client = {
      query: vi.fn(async (sql) => {
        queries.push(sql);
        if (sql.includes('SELECT id FROM invoices')) {
          return { rows: [{ id: 'inv-1' }] };
        }
        if (sql.includes('DELETE FROM payment_records')) {
          throw new Error('db failure');
        }
        return { rows: [] };
      }),
      release: vi.fn(),
    };
    connectMock.mockResolvedValueOnce(client);

    await expect(markAsUnpaid('user-1', 'inv-1')).rejects.toThrow(/db failure/);
    expect(queries).toContain('BEGIN');
    expect(queries).toContain('ROLLBACK');
    expect(queries).not.toContain('COMMIT');
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  it('prevents approving a rejected premium payment request and rolls back', async () => {
    const queries = [];
    const client = {
      query: vi.fn(async (sql) => {
        queries.push(sql);
        if (sql.includes('FROM premium_payment_requests ppr')) {
          return { rows: [{ id: 'req-1', status: 'rejected', user_id: 'u1', amount: 49 }] };
        }
        return { rows: [] };
      }),
      release: vi.fn(),
    };
    connectMock.mockResolvedValueOnce(client);

    await expect(approvePremiumPaymentRequest('req-1', 'admin')).rejects.toThrow(/Cannot approve a rejected request/);
    expect(queries).toContain('BEGIN');
    expect(queries).toContain('ROLLBACK');
    expect(queries).not.toContain('COMMIT');
    expect(client.release).toHaveBeenCalledTimes(1);
  });
});
