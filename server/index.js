// ============================================
// Deriverse Trading Analytics — Backend Server
// Express.js with security middleware
// ============================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import apiRoutes from './routes/api.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Security Middleware ─────────────────────────────────────────
app.use(helmet({
    contentSecurityPolicy: false,       // Allow frontend assets
    crossOriginEmbedderPolicy: false,
}));

// ─── Rate Limiting ───────────────────────────────────────────────
const limiter = rateLimit({
    windowMs: 60 * 1000,       // 1 minute window
    max: 100,                  // 100 requests per minute per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: { code: 'RATE_LIMIT', message: 'Too many requests, please try again later.' },
    },
});
app.use(limiter);

// ─── CORS ────────────────────────────────────────────────────────
const allowedOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
if (process.env.CORS_ORIGIN) allowedOrigins.push(process.env.CORS_ORIGIN);

app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Body Parser ─────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ─── Request Logger ──────────────────────────────────────────────
app.use((req, _res, next) => {
    const timestamp = new Date().toISOString().slice(11, 19);
    console.log(`  [${timestamp}] ${req.method} ${req.url}`);
    next();
});

// ─── API Routes ──────────────────────────────────────────────────
app.use('/api', apiRoutes);

// ─── Health Check ────────────────────────────────────────────────
app.get('/health', (_req, res) => {
    res.json({
        success: true,
        data: {
            status: 'ok',
            service: 'Deriverse Trading Analytics API',
            version: '1.0.0-mvp',
            uptime: Math.round(process.uptime()),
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
    console.error('  [ERROR]', err.message);
    res.status(err.status || 500).json({
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message: process.env.NODE_ENV === 'production'
                ? 'An unexpected error occurred'
                : err.message,
        },
    });
});

// ─── Start Server ────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log('');
    console.log('  ╔══════════════════════════════════════════════════╗');
    console.log('  ║  🚀 Deriverse Analytics API — MVP                ║');
    console.log(`  ║  🌐 http://localhost:${PORT}                       ║`);
    console.log('  ║  🔒 Helmet + Rate Limiting enabled               ║');
    console.log('  ║  📋 Endpoints: /api/*                            ║');
    console.log('  ╚══════════════════════════════════════════════════╝');
    console.log('');
});
