// ============================================
// Deriverse Trading Analytics — Vercel Serverless Function
// Wraps the Express app for Vercel's serverless platform
// ============================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import apiRoutes from '../server/routes/api.js';

const app = express();

// ─── Security Middleware ─────────────────────────────────────────
app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
}));

// ─── Rate Limiting ───────────────────────────────────────────────
const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: { code: 'RATE_LIMIT', message: 'Too many requests, please try again later.' },
    },
});
app.use(limiter);

// ─── CORS ────────────────────────────────────────────────────────
const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
];
if (process.env.VERCEL_URL) allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
if (process.env.CORS_ORIGIN) allowedOrigins.push(process.env.CORS_ORIGIN);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, etc)
        if (!origin) return callback(null, true);
        if (allowedOrigins.some(o => origin.startsWith(o)) || origin.endsWith('.vercel.app')) {
            return callback(null, true);
        }
        callback(null, true); // Allow all origins for MVP demo
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Body Parser ─────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ─── API Routes ──────────────────────────────────────────────────
app.use('/api', apiRoutes);

// ─── Health Check ────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({
        success: true,
        data: {
            status: 'ok',
            service: 'Deriverse Trading Analytics API',
            version: '1.0.0-mvp',
            platform: 'vercel',
            timestamp: new Date().toISOString(),
        },
    });
});

// ─── 404 Handler ─────────────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Endpoint not found' },
    });
});

// ─── Global Error Handler ────────────────────────────────────────
app.use((err, _req, res, _next) => {
    console.error('[ERROR]', err.message);
    res.status(err.status || 500).json({
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message: 'An unexpected error occurred',
        },
    });
});

export default app;
