import pool from '../../db/pool.js';

export function formatInvoiceNumber(prefix, seq, date = new Date()) {
    const yy = date.getFullYear().toString().slice(-2);
    const mm = (date.getMonth() + 1).toString().padStart(2, '0');
    const num = String(seq).padStart(4, '0');
    return `${prefix || 'INV'}-${yy}${mm}-${num}`;
}

async function getUserInvoicePrefix(queryable, userId) {
    const { rows } = await queryable.query(
        'SELECT invoice_prefix FROM business_profiles WHERE user_id = $1',
        [userId]
    );
    return rows[0]?.invoice_prefix || 'INV';
}

export async function getNextNumber(userId) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const prefix = await getUserInvoicePrefix(client, userId);

        const { rows: seqRows } = await client.query(
            `INSERT INTO invoice_sequences (user_id, current_seq)
             VALUES ($1, 1)
             ON CONFLICT (user_id) DO UPDATE SET current_seq = invoice_sequences.current_seq + 1
             RETURNING current_seq`,
            [userId]
        );

        await client.query('COMMIT');
        return formatInvoiceNumber(prefix, seqRows[0].current_seq);
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

export async function previewNextNumber(userId) {
    const prefix = await getUserInvoicePrefix(pool, userId);
    const { rows: seqRows } = await pool.query(
        'SELECT current_seq FROM invoice_sequences WHERE user_id = $1',
        [userId]
    );
    const nextSeq = (seqRows[0]?.current_seq || 0) + 1;
    return formatInvoiceNumber(prefix, nextSeq);
}
