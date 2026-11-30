import pool from '../../db/pool.js';
import { transformInvoice, transformInvoiceItem } from '../../utils/transformers.js';
import { NotFoundError, ValidationError, AppError } from '../../utils/errors.js';
import { validateRequired, validateInvoiceItems, validateGST, validateEmail, validatePhone } from '../../utils/validators.js';
import { getNextNumber } from './invoiceNumber.service.js';
import { logAuditEvent } from '../audit/audit.service.js';

export function computeInvoiceTotals(items = []) {
    let subtotal = 0;
    let taxTotal = 0;
    const normalizedItems = items.map((item, sortOrder) => {
        const qty = Number(item.qty);
        const rate = Number(item.rate);
        const tax = Number(item.tax || 0);
        const lineSubtotal = qty * rate;
        const lineTax = lineSubtotal * (tax / 100);
        const lineTotal = lineSubtotal + lineTax;
        subtotal += lineSubtotal;
        taxTotal += lineTax;
        return {
            description: item.description,
            qty,
            rate,
            tax,
            lineTotal,
            sortOrder,
        };
    });

    return {
        subtotal,
        taxTotal,
        total: subtotal + taxTotal,
        normalizedItems,
    };
}

export async function attachInvoiceItems(invoiceRows = []) {
    if (invoiceRows.length === 0) return [];

    const invoiceIds = invoiceRows.map(row => row.id);
    const { rows: itemRows } = await pool.query(
        'SELECT * FROM invoice_items WHERE invoice_id = ANY($1::uuid[]) ORDER BY sort_order',
        [invoiceIds]
    );

    const itemsByInvoiceId = new Map();
    for (const itemRow of itemRows) {
        const list = itemsByInvoiceId.get(itemRow.invoice_id) || [];
        list.push(transformInvoiceItem(itemRow));
        itemsByInvoiceId.set(itemRow.invoice_id, list);
    }

    return invoiceRows.map(row => {
        const invoice = transformInvoice(row);
        invoice.items = itemsByInvoiceId.get(row.id) || [];
        return invoice;
    });
}

async function insertInvoiceItems(client, invoiceId, normalizedItems) {
    for (const item of normalizedItems) {
        await client.query(
            `INSERT INTO invoice_items (invoice_id, description, qty, rate, tax, line_total, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [invoiceId, item.description, item.qty, item.rate, item.tax, item.lineTotal, item.sortOrder]
        );
    }
}

export async function getUserInvoiceCount(userId) {
    const { rows } = await pool.query('SELECT COUNT(*) as total FROM invoices WHERE user_id = $1', [userId]);
    return Number(rows[0]?.total || 0);
}

export async function setInvoicePdfArtifact(userId, invoiceId, { pdfUrl, storageKey }) {
    await pool.query(
        'UPDATE invoices SET pdf_url = $1, pdf_storage_key = COALESCE($2, pdf_storage_key) WHERE id = $3 AND user_id = $4',
        [pdfUrl || `/api/invoices/${invoiceId}/pdf`, storageKey || null, invoiceId, userId]
    );
}

export async function createInvoice(userId, data, isDemo = false) {
    const status = data.isDraft || data.status === 'draft' ? 'draft' : (data.status || 'unpaid');
    const isDraft = status === 'draft';
    const clientName = (data.clientName || '').trim() || (isDraft ? 'Draft client' : '');

    if (isDraft) {
        validateRequired(['date'], data);
    } else {
        validateRequired(['clientName', 'date'], { ...data, clientName });
    }

    const rawItems = Array.isArray(data.items) ? data.items : [];
    const items = isDraft
        ? rawItems.filter(item => item.description?.trim() && Number(item.qty) > 0 && Number(item.rate) >= 0)
        : rawItems;
    if (!isDraft) validateInvoiceItems(items);

    if (isDemo) {
        const count = await getUserInvoiceCount(userId);
        if (count >= 3) {
            throw new AppError('Demo is limited to 3 invoices. Upgrade to Premium for unlimited invoices.', 403);
        }
    }

    const number = data.number || await getNextNumber(userId);
    const { subtotal, taxTotal, total, normalizedItems } = computeInvoiceTotals(items);

    const company = (data.company || data.companyName || data.company_name || '').trim();
    const clientCompanyName = (data.clientCompanyName || data.companyName || data.company_name || company || '').trim();
    const rawClientGstNumber = (data.clientGstNumber || data.gstNumber || data.gst_number || '').trim();
    const clientGstNumber = rawClientGstNumber ? validateGST(rawClientGstNumber) : '';
    const clientAddress = (data.clientAddress || data.address || '').trim();
    const rawClientEmail = (data.clientEmail || data.email || '').trim();
    const clientEmail = rawClientEmail ? validateEmail(rawClientEmail) : '';
    const rawClientPhone = (data.clientPhone || data.phone || '').trim();
    const clientPhone = rawClientPhone ? validatePhone(rawClientPhone) : '';
    const includeBankDetails = await resolveIncludeBankDetails(userId, data.includeBankDetails);

    if (!isDraft) {
        if (!clientCompanyName) throw new ValidationError('Client company name is required');
        if (!clientGstNumber) throw new ValidationError('Client GST number is required');
        if (!clientAddress) throw new ValidationError('Client address is required');
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const { rows } = await client.query(
            `INSERT INTO invoices (user_id, client_id, number, client_name, company, client_company_name, client_gst_number, client_address, status, date, due_date, subtotal, tax_total, total, notes, terms, template, currency, is_draft, include_bank_details)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20) RETURNING *`,
            [userId, data.clientId || null, number, clientName, company, clientCompanyName, clientGstNumber, clientAddress, status, data.date, data.dueDate || null, subtotal, taxTotal, total, data.notes || '', data.terms || '', data.template || 'modern', data.currency || 'INR', isDraft, includeBankDetails]
        );
        const invoice = rows[0];

        await insertInvoiceItems(client, invoice.id, normalizedItems);

        if (!data.clientId && clientName && clientName !== 'Draft client' && clientCompanyName && clientGstNumber && clientAddress) {
            const clientId = await findOrCreateClientForInvoice(client, userId, {
                name: clientName,
                company: clientCompanyName,
                gst: clientGstNumber,
                address: clientAddress,
                email: clientEmail || null,
                phone: clientPhone || null,
            });
            await client.query('UPDATE invoices SET client_id = $1 WHERE id = $2', [clientId, invoice.id]);
        }

        await client.query('COMMIT');
        return await getInvoice(userId, invoice.id);
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

export async function updateInvoice(userId, invoiceId, data) {
    const isDraft = data.isDraft || data.status === 'draft';
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        let subtotal;
        let taxTotal;
        let total;
        if (data.items) {
            const items = isDraft
                ? data.items.filter(item => item.description?.trim() && Number(item.qty) > 0 && Number(item.rate) >= 0)
                : data.items;
            if (!isDraft) validateInvoiceItems(items);
            const totals = computeInvoiceTotals(items);
            subtotal = totals.subtotal;
            taxTotal = totals.taxTotal;
            total = totals.total;

            await client.query('DELETE FROM invoice_items WHERE invoice_id = $1', [invoiceId]);
            await insertInvoiceItems(client, invoiceId, totals.normalizedItems);
        }

        const { rows } = await client.query(
            `UPDATE invoices SET
               client_id = COALESCE($1, client_id),
               client_name = COALESCE($2, client_name),
               company = COALESCE($3, company),
               client_company_name = COALESCE($4, client_company_name),
               client_gst_number = COALESCE($5, client_gst_number),
               client_address = COALESCE($6, client_address),
               status = COALESCE($7, status),
               date = COALESCE($8, date),
               due_date = COALESCE($9, due_date),
               paid_date = COALESCE($10, paid_date),
               subtotal = COALESCE($11, subtotal),
               tax_total = COALESCE($12, tax_total),
               total = COALESCE($13, total),
               notes = COALESCE($14, notes),
               terms = COALESCE($15, terms),
               template = COALESCE($16, template),
               is_draft = COALESCE($17, is_draft),
               include_bank_details = COALESCE($18, include_bank_details),
               pdf_url = NULL,
               pdf_storage_key = NULL
             WHERE id = $19 AND user_id = $20 RETURNING *`,
            [data.clientId, data.clientName, data.company, data.clientCompanyName, data.clientGstNumber, data.clientAddress, data.status, data.date, data.dueDate, data.paidDate, subtotal, taxTotal, total, data.notes, data.terms, data.template, data.isDraft, data.includeBankDetails, invoiceId, userId]
        );
        if (rows.length === 0) throw new NotFoundError('Invoice');

        await client.query('COMMIT');
        return await getInvoice(userId, invoiceId);
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

export async function getInvoice(userId, invoiceId) {
    const { rows } = await pool.query(
        `SELECT i.*,
           COALESCE(c.company_name, i.client_company_name) AS client_company_name,
           COALESCE(c.gst_number, i.client_gst_number) AS client_gst_number,
           COALESCE(c.address, i.client_address) AS client_address
         FROM invoices i
         LEFT JOIN clients c ON c.id = i.client_id
         WHERE i.id = $1 AND i.user_id = $2`,
        [invoiceId, userId]
    );
    if (rows.length === 0) throw new NotFoundError('Invoice');

    const [invoice] = await attachInvoiceItems(rows);
    return invoice;
}

export async function listInvoices(userId, filters = {}) {
    let whereSql = ' WHERE i.user_id = $1';
    const filterParams = [userId];
    let paramIdx = 2;

    if (filters.status) {
        whereSql += ` AND i.status = $${paramIdx++}`;
        filterParams.push(filters.status);
    }
    if (filters.clientId) {
        whereSql += ` AND i.client_id = $${paramIdx++}`;
        filterParams.push(filters.clientId);
    }
    if (filters.dateFrom) {
        whereSql += ` AND i.date >= $${paramIdx++}`;
        filterParams.push(filters.dateFrom);
    }
    if (filters.dateTo) {
        whereSql += ` AND i.date <= $${paramIdx++}`;
        filterParams.push(filters.dateTo);
    }
    if (filters.search) {
        whereSql += ` AND (i.number ILIKE $${paramIdx} OR i.client_name ILIKE $${paramIdx} OR c.company_name ILIKE $${paramIdx} OR c.gst_number ILIKE $${paramIdx} OR c.address ILIKE $${paramIdx})`;
        filterParams.push(`%${filters.search}%`);
        paramIdx++;
    }

    const fromJoinSql = `
      FROM invoices i
      LEFT JOIN clients c ON c.id = i.client_id
      ${whereSql}
    `;

    const orderColumn = filters.sort === 'amount' ? 'i.total' : filters.sort === 'client' ? 'i.client_name' : 'i.date';
    const orderDirection = filters.order === 'asc' ? 'ASC' : 'DESC';

    const page = parseInt(filters.page, 10) || 1;
    const limit = parseInt(filters.limit, 10) || 50;
    const offset = (page - 1) * limit;

    const listQuery = `
      SELECT i.*,
        COALESCE(c.company_name, i.client_company_name) AS client_company_name,
        COALESCE(c.gst_number, i.client_gst_number) AS client_gst_number,
        COALESCE(c.address, i.client_address) AS client_address
      ${fromJoinSql}
      ORDER BY ${orderColumn} ${orderDirection}
      LIMIT $${paramIdx++} OFFSET $${paramIdx++}
    `;
    const listParams = [...filterParams, limit, offset];

    const [{ rows }, { rows: countRows }] = await Promise.all([
        pool.query(listQuery, listParams),
        pool.query(`SELECT COUNT(*) as total ${fromJoinSql}`, filterParams),
    ]);

    const invoices = await attachInvoiceItems(rows);
    return { invoices, total: parseInt(countRows[0].total, 10), page, limit };
}

export async function deleteInvoice(userId, invoiceId) {
    const { rowCount } = await pool.query('DELETE FROM invoices WHERE id = $1 AND user_id = $2', [invoiceId, userId]);
    if (rowCount === 0) throw new NotFoundError('Invoice');
    await logAuditEvent('invoice.deleted', {
        actorUserId: userId,
        targetUserId: userId,
        metadata: { invoiceId },
    });
    return { success: true };
}

export async function updateInvoiceStatus(userId, invoiceId, status) {
    const validStatuses = ['draft', 'unpaid', 'paid', 'overdue'];
    if (!validStatuses.includes(status)) throw new ValidationError('Invalid status');

    const updates = { status };
    if (status === 'paid') {
        updates.paid_date = new Date().toISOString().split('T')[0];
        updates.is_draft = false;
    }
    if (status === 'unpaid') {
        updates.paid_date = null;
    }

    const { rows } = await pool.query(
        `UPDATE invoices SET status = $1, paid_date = $2, is_draft = $3, pdf_url = NULL, pdf_storage_key = NULL
         WHERE id = $4 AND user_id = $5 RETURNING *`,
        [updates.status, updates.paid_date || null, updates.is_draft || false, invoiceId, userId]
    );
    if (rows.length === 0) throw new NotFoundError('Invoice');
    return transformInvoice(rows[0]);
}

export async function duplicateInvoice(userId, invoiceId) {
    const original = await getInvoice(userId, invoiceId);
    const newNumber = await getNextNumber(userId);

    return createInvoice(userId, {
        clientId: original.clientId,
        clientName: original.clientName,
        company: original.company,
        clientCompanyName: original.clientCompanyName,
        clientGstNumber: original.clientGstNumber,
        clientAddress: original.clientAddress,
        date: new Date().toISOString().split('T')[0],
        dueDate: null,
        items: original.items.map(i => ({ description: i.description, qty: i.qty, rate: i.rate, tax: i.tax })),
        notes: original.notes,
        terms: original.terms,
        template: original.template,
        isDraft: true,
        includeBankDetails: original.includeBankDetails,
        number: newNumber,
    });
}

async function findOrCreateClientForInvoice(client, userId, data) {
    const { rows: existingClients } = await client.query(
        `SELECT id
         FROM clients
         WHERE user_id = $1
           AND (LOWER(name) = LOWER($2) OR gst_number = $3 OR gst = $3)
         ORDER BY created_at DESC
         LIMIT 1`,
        [userId, data.name, data.gst]
    );

    if (existingClients.length > 0) {
        const clientId = existingClients[0].id;
        await client.query(
            `UPDATE clients SET
                company_name = COALESCE(NULLIF(company_name, ''), $2),
                company = COALESCE(NULLIF(company, ''), $2),
                gst_number = COALESCE(NULLIF(gst_number, ''), $3),
                gst = COALESCE(NULLIF(gst, ''), $3),
                address = COALESCE(NULLIF(address, ''), $4),
                email = COALESCE(email, $5),
                phone = COALESCE(phone, $6)
             WHERE id = $1`,
            [clientId, data.company, data.gst, data.address, data.email, data.phone]
        );
        return clientId;
    }

    const { rows } = await client.query(
        `INSERT INTO clients (user_id, name, email, phone, company_name, gst_number, company, gst, address, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $5, $6, $7, $8)
         RETURNING id`,
        [userId, data.name, data.email, data.phone, data.company, data.gst, data.address, 'Created from invoice']
    );

    return rows[0].id;
}

async function resolveIncludeBankDetails(userId, includeBankDetails) {
    if (typeof includeBankDetails === 'boolean') {
        return includeBankDetails;
    }

    const { rows } = await pool.query(
        'SELECT include_bank_details FROM business_profiles WHERE user_id = $1',
        [userId]
    );
    return Boolean(rows[0]?.include_bank_details);
}

export async function getLastInvoiceForClient(userId, clientId) {
    const { rows } = await pool.query(
        `SELECT i.*,
           COALESCE(c.company_name, i.client_company_name) AS client_company_name,
           COALESCE(c.gst_number, i.client_gst_number) AS client_gst_number,
           COALESCE(c.address, i.client_address) AS client_address
         FROM invoices i
         LEFT JOIN clients c ON c.id = i.client_id
         WHERE i.user_id = $1 AND i.client_id = $2 ORDER BY i.created_at DESC LIMIT 1`,
        [userId, clientId]
    );
    if (rows.length === 0) return null;

    const [invoice] = await attachInvoiceItems(rows);
    return invoice;
}

export async function markOverdueInvoices() {
    await pool.query(
        `UPDATE invoices SET status = 'overdue', pdf_url = NULL, pdf_storage_key = NULL
         WHERE status = 'unpaid' AND due_date < CURRENT_DATE AND due_date IS NOT NULL`
    );
}
