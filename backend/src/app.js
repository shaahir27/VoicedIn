import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import config from './config/index.js';
import pool from './db/pool.js';
import { errorHandler } from './middleware/errorHandler.js';
import { ensureSupabaseBuckets, isSupabaseConfigured, pingSupabaseRest } from './modules/storage/storage.service.js';

import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/users.routes.js';
import businessProfileRoutes from './modules/business-profile/businessProfile.routes.js';
import settingsRoutes from './modules/business-profile/settings.routes.js';
import clientRoutes from './modules/clients/clients.routes.js';
import invoiceRoutes from './modules/invoices/invoices.routes.js';
import paymentRoutes from './modules/payments/payments.routes.js';
import templateRoutes from './modules/templates/templates.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import exportRoutes from './modules/exports/exports.routes.js';
import shareLinkRoutes from './modules/share-links/shareLinks.routes.js';
import subscriptionRoutes from './modules/subscription/subscription.routes.js';
import godmodeRoutes from './modules/godmode/godmode.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

if (config.nodeEnv === 'production') {
    app.set('trust proxy', 1);
}

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => config.nodeEnv === 'test',
    message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const godmodeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => config.nodeEnv === 'test',
    message: { success: false, message: 'Too many admin requests. Please try again later.' },
});

function apiStatus(req, res) {
    res.type('application/json').json({
        success: true,
        service: 'VoicedIn API',
        message: 'VoicedIn API is running',
        health: '/api/health',
        frontend: config.frontendUrls[0] || null,
    });
}

async function healthCheck(req, res) {
    try {
        const { rows } = await pool.query(`
            SELECT
              to_regclass('public.users') AS users_table,
              to_regclass('public.business_profiles') AS business_profiles_table,
              to_regclass('public.clients') AS clients_table,
              to_regclass('public.invoices') AS invoices_table,
              to_regclass('public.invoice_items') AS invoice_items_table,
              to_regclass('public.user_auth_identities') AS user_auth_identities_table,
              to_regclass('public.audit_log_events') AS audit_log_events_table,
              to_regclass('public.schema_migrations') AS schema_migrations_table
        `);
        const tableCheck = rows[0] || {};
        const missingTables = Object.entries(tableCheck)
            .filter(([, value]) => !value)
            .map(([key]) => key.replace(/_table$/, ''));

        const { rows: migrationRows } = await pool.query(`
            SELECT filename
            FROM schema_migrations
            ORDER BY filename DESC
            LIMIT 1
        `).catch(() => ({ rows: [] }));
        const latestMigration = migrationRows[0]?.filename || null;

        const { rows: constraintRows } = await pool.query(`
            SELECT conname
            FROM pg_constraint
            WHERE conname IN (
              'invoice_items_qty_non_negative',
              'invoices_total_non_negative',
              'payment_records_amount_non_negative'
            )
        `);
        const constraintNames = new Set(constraintRows.map(row => row.conname));
        const missingConstraints = [
            'invoice_items_qty_non_negative',
            'invoices_total_non_negative',
            'payment_records_amount_non_negative',
        ].filter(name => !constraintNames.has(name));

        let storage = { enabled: false, bucketsReady: false };
        if (isSupabaseConfigured()) {
            try {
                storage = await ensureSupabaseBuckets();
            } catch (storageErr) {
                storage = {
                    enabled: true,
                    bucketsReady: false,
                    error: storageErr.message,
                };
            }
        }

        const isKeepalive = req.query.keepalive === '1' || req.query.keepalive === 'true';
        const rest = isKeepalive ? await pingSupabaseRest() : undefined;

        const migrationReady = !config.migrationRequiredVersion || latestMigration >= config.migrationRequiredVersion;
        const storageReady = !storage.enabled || storage.bucketsReady;
        const schemaReady = missingTables.length === 0 && missingConstraints.length === 0 && migrationReady && storageReady;

        if (!schemaReady) {
            return res.status(503).json({
                status: 'error',
                database: 'schema_missing',
                message: 'Database is reachable, but required schema objects are missing. Run migrations.',
                missingTables,
                missingConstraints,
                latestMigration,
                requiredMigration: config.migrationRequiredVersion || null,
                storage,
                ...(rest ? { rest } : {}),
                timestamp: new Date().toISOString(),
            });
        }

        res.json({
            status: 'ok',
            database: 'ok',
            latestMigration,
            storage,
            ...(rest ? { rest } : {}),
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error('Health check failed:', err.message);
        res.status(503).json({
            status: 'error',
            database: 'unreachable',
            message: 'Database is not reachable. Check DATABASE_URL.',
            timestamp: new Date().toISOString(),
        });
    }
}

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
    origin(origin, callback) {
        if (!origin || config.frontendUrls.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Godmode-Key'],
    exposedHeaders: ['Content-Type', 'Content-Length', 'Content-Disposition'],
}));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', apiStatus);
app.get('/api', apiStatus);
app.get('/health', healthCheck);
app.get('/api/health', healthCheck);

app.use('/uploads', express.static(path.join(__dirname, '..', config.uploadDir)));

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/business-profile', businessProfileRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/invoice-templates', templateRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/exports', exportRoutes);
app.use('/api/share-links', shareLinkRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/godmode', godmodeLimiter, godmodeRoutes);

app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint not found' });
});

app.use(errorHandler);

export default app;
