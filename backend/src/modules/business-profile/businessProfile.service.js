import pool from '../../db/pool.js';
import { transformBusinessProfile } from '../../utils/transformers.js';
import { resolveBusinessLogoUrl, uploadBusinessLogo } from '../storage/storage.service.js';

export async function getBusinessProfile(userId) {
    const { rows } = await pool.query('SELECT * FROM business_profiles WHERE user_id = $1', [userId]);
    if (rows.length === 0) return null;
    const profileRow = await resolveBusinessLogoUrl(rows[0]);
    return transformBusinessProfile(profileRow);
}

export async function updateBusinessProfile(userId, data) {
    const {
        businessName,
        email,
        phone,
        address,
        website,
        bankAccountName,
        bankName,
        bankAccountNumber,
        bankIfsc,
        bankUpi,
        includeBankDetails,
    } = data;

    const { rows } = await pool.query(
        `INSERT INTO business_profiles (
           user_id, business_name, contact_email, contact_phone, business_address, website,
           bank_account_name, bank_name, bank_account_number, bank_ifsc, bank_upi, include_bank_details
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, COALESCE($12, false))
         ON CONFLICT (user_id) DO UPDATE SET
           business_name = COALESCE($2, business_profiles.business_name),
           contact_email = COALESCE($3, business_profiles.contact_email),
           contact_phone = COALESCE($4, business_profiles.contact_phone),
           business_address = COALESCE($5, business_profiles.business_address),
           website = COALESCE($6, business_profiles.website),
           bank_account_name = COALESCE($7, business_profiles.bank_account_name),
           bank_name = COALESCE($8, business_profiles.bank_name),
           bank_account_number = COALESCE($9, business_profiles.bank_account_number),
           bank_ifsc = COALESCE($10, business_profiles.bank_ifsc),
           bank_upi = COALESCE($11, business_profiles.bank_upi),
           include_bank_details = COALESCE($12, business_profiles.include_bank_details)
         RETURNING *`,
        [userId, businessName, email, phone, address, website, bankAccountName, bankName, bankAccountNumber, bankIfsc, bankUpi, includeBankDetails]
    );
    const profileRow = await resolveBusinessLogoUrl(rows[0]);
    return transformBusinessProfile(profileRow);
}

export async function updateBusinessLogo(userId, file) {
    const stored = await uploadBusinessLogo(userId, file);
    const { rows } = await pool.query(
        `INSERT INTO business_profiles (user_id, logo_url, logo_storage_key)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id) DO UPDATE SET
           logo_url = EXCLUDED.logo_url,
           logo_storage_key = EXCLUDED.logo_storage_key
         RETURNING *`,
        [userId, stored.url, stored.storageKey]
    );
    const profileRow = await resolveBusinessLogoUrl(rows[0]);
    return {
        logoUrl: profileRow.logo_url,
        profile: transformBusinessProfile(profileRow),
    };
}

export async function getSettings(userId) {
    const { rows } = await pool.query('SELECT * FROM business_profiles WHERE user_id = $1', [userId]);
    if (rows.length === 0) return {};
    const p = await resolveBusinessLogoUrl(rows[0]);
    return {
        gst: p.gst_number,
        taxRate: Number(p.tax_rate),
        panNumber: p.pan_number,
        currency: p.currency,
        invoicePrefix: p.invoice_prefix,
        defaultNotes: p.default_notes,
        defaultTerms: p.default_terms,
        defaultTemplate: p.default_template,
        bankAccountName: p.bank_account_name || '',
        bankName: p.bank_name || '',
        bankAccountNumber: p.bank_account_number || '',
        bankIfsc: p.bank_ifsc || '',
        bankUpi: p.bank_upi || '',
        includeBankDetails: Boolean(p.include_bank_details),
        logoUrl: p.logo_url || null,
    };
}

export async function updateTaxSettings(userId, { gst, taxRate, panNumber }) {
    await pool.query(
        `INSERT INTO business_profiles (user_id, gst_number, tax_rate, pan_number)
         VALUES ($1, $2, COALESCE($3, 18), $4)
         ON CONFLICT (user_id) DO UPDATE SET
           gst_number = COALESCE($2, business_profiles.gst_number),
           tax_rate = COALESCE($3, business_profiles.tax_rate),
           pan_number = COALESCE($4, business_profiles.pan_number)`,
        [userId, gst, taxRate, panNumber]
    );
}

export async function updateInvoiceSettings(userId, { currency, invoicePrefix, defaultNotes, defaultTerms, defaultTemplate }) {
    await pool.query(
        `INSERT INTO business_profiles (user_id, currency, invoice_prefix, default_notes, default_terms, default_template)
         VALUES ($1, COALESCE($2, 'INR'), COALESCE($3, 'INV'), COALESCE($4, ''), COALESCE($5, ''), COALESCE($6, 'modern'))
         ON CONFLICT (user_id) DO UPDATE SET
           currency = COALESCE($2, business_profiles.currency),
           invoice_prefix = COALESCE($3, business_profiles.invoice_prefix),
           default_notes = COALESCE($4, business_profiles.default_notes),
           default_terms = COALESCE($5, business_profiles.default_terms),
           default_template = COALESCE($6, business_profiles.default_template)`,
        [userId, currency, invoicePrefix, defaultNotes, defaultTerms, defaultTemplate]
    );
}
