// ============================================
// Deriverse Trading Analytics — Express API Routes
// All metrics dynamically computed from trade data
// ============================================

import { Router } from 'express';
import trades from '../data/trades.js';
import portfolio from '../data/portfolio.js';
import {
    computeStats,
    generatePnLHistory,
    generateDrawdownHistory,
    generateTimePerformance,
    generateSymbolPerformance,
    generateCalendarData,
    computeStreaks,
    computeRiskScore,
    generateAIInsights,
    generateCorrelation,
    tradesToCSV,
} from '../utils/analytics.js';
import {
    validateTradeQuery,
    validateIdParam,
    validateTradeNotes,
    validateWalletConnect,
    validateUserSettings,
    validateDateRange,
    validateApiKey,
} from '../middleware/validate.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// On Vercel, the filesystem is read-only except /tmp.
// Try /tmp first (Vercel), then fall back to local data dir.
const isVercel = !!process.env.VERCEL;
const SETTINGS_PATH = isVercel
    ? '/tmp/deriverse-settings.json'
    : path.join(__dirname, '../data/settings.json');

const router = Router();

// ─── Default settings (used when no saved file exists) ───────────
const DEFAULT_SETTINGS = {
    displayName: 'Deriverse User',
    email: 'trader@deriverse.io',
    theme: 'Dark',
    currency: 'USD ($)',
    notifications: { tradeAlerts: true, pnlMilestones: true, systemUpdates: false },
    apiKeys: [],
    securityLogs: []
};

// ─── Helper: Persistent Settings ─────────────────────────────────
function loadSettings() {
    try {
        const data = fs.readFileSync(SETTINGS_PATH, 'utf8');
        return JSON.parse(data);
    } catch {
        // On Vercel cold start or first run: seed from bundled settings or defaults
        if (!isVercel) {
            try {
                const bundled = fs.readFileSync(path.join(__dirname, '../data/settings.json'), 'utf8');
                return JSON.parse(bundled);
            } catch { /* fall through */ }
        }
        return { ...DEFAULT_SETTINGS };
    }
}

function saveSettings(settings) {
    try {
        fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 4));
    } catch (err) {
        console.error('Error saving settings:', err.message);
    }
}

// ─── Helper: filter trades by optional date range ────────────────
/**
 * Filters trades by optional ?from= and ?to= query params.
 * @param {Array} tradeList - Full trade list
 * @param {Object} query - Express req.query
 * @returns {Array} Filtered trades
 */
function filterByDateRange(tradeList, query) {
    let result = [...tradeList];
    const { from, to } = query;
    if (from) {
        const fromDate = new Date(from);
        result = result.filter(t => new Date(t.date) >= fromDate);
    }
    if (to) {
        const toDate = new Date(to);
        result = result.filter(t => new Date(t.date) <= toDate);
    }
    return result;
}

// ═══════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════

/** GET /api/dashboard/summary — KPI summary cards */
router.get('/dashboard/summary', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    const stats = computeStats(filtered);
    res.json({
        success: true,
        data: {
            totalPnl: { value: `$${stats.totalPnl.toLocaleString()}`, change: '+20.1% from last month', changeType: 'positive' },
            winRate: { value: `${stats.winRate}%`, change: '+2.4% from last month', changeType: 'positive' },
            totalVolume: { value: `$${(stats.totalVolume / 1e6).toFixed(1)}M`, change: '+15% from last month', changeType: 'positive' },
            avgDuration: { value: stats.avgDuration, change: '-30m from last month', changeType: 'neutral' },
        },
    });
});

/** GET /api/dashboard/risk-metrics — Advanced risk metrics (all dynamically computed) */
router.get('/dashboard/risk-metrics', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    const stats = computeStats(filtered);
    res.json({
        success: true,
        data: {
            profitFactor: { value: stats.profitFactor, description: 'Gross Profit / Gross Loss', trend: 'good' },
            sharpeRatio: { value: stats.sharpeRatio, description: 'Risk-adjusted return (annualized)', trend: parseFloat(stats.sharpeRatio) >= 1 ? 'good' : 'neutral' },
            maxDrawdown: { value: stats.maxDrawdown, description: 'Peak to trough decline', trend: parseFloat(stats.maxDrawdown) > -10 ? 'neutral' : 'bad' },
            expectancy: { value: `$${stats.expectancy}`, description: 'Avg PnL per trade', trend: parseInt(stats.expectancy) > 0 ? 'good' : 'bad' },
            avgWin: { value: `$${Number(stats.avgWin).toLocaleString()}`, description: 'Average winning trade', trend: 'good' },
            avgLoss: { value: `$${stats.avgLoss}`, description: 'Average losing trade', trend: 'neutral' },
            largestWin: { value: `$${stats.largestWin.toLocaleString()}`, description: 'Best single trade', trend: 'good' },
            largestLoss: { value: `$${stats.largestLoss.toLocaleString()}`, description: 'Worst single trade', trend: 'bad' },
        },
    });
});

/** GET /api/dashboard/pnl-history — Cumulative PnL (generated from trades) */
router.get('/dashboard/pnl-history', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    res.json({ success: true, data: generatePnLHistory(filtered) });
});

/** GET /api/dashboard/drawdown — Drawdown % history (generated from trades) */
router.get('/dashboard/drawdown', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    res.json({ success: true, data: generateDrawdownHistory(filtered) });
});

/** GET /api/dashboard/time-performance — Hourly PnL buckets */
router.get('/dashboard/time-performance', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    res.json({ success: true, data: generateTimePerformance(filtered) });
});

/** GET /api/dashboard/long-short-ratio — Long vs Short distribution */
router.get('/dashboard/long-short-ratio', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    const stats = computeStats(filtered);
    res.json({
        success: true,
        data: [
            { name: 'Long', value: stats.longPercent },
            { name: 'Short', value: stats.shortPercent },
        ],
    });
});

/** GET /api/dashboard/recent-trades — Last 5 trades */
router.get('/dashboard/recent-trades', (_req, res) => {
    const sorted = [...trades].sort((a, b) => new Date(b.date) - new Date(a.date));
    const recent = sorted.slice(0, 5).map(({ id, symbol, type, entry, exit, size, pnl, status, date }) => ({
        id, symbol, type, entry, exit, size, pnl, status, date,
    }));
    res.json({ success: true, data: recent });
});

/** GET /api/dashboard/fees — Fee composition & order type performance */
router.get('/dashboard/fees', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);

    const makerFees = filtered.filter(t => t.orderType === 'Limit').reduce((s, t) => s + t.fees, 0);
    const takerFees = filtered.filter(t => t.orderType === 'Market').reduce((s, t) => s + t.fees, 0);
    const fundingFees = filtered.filter(t => t.orderType === 'Stop').reduce((s, t) => s + t.fees, 0);

    const feeComposition = [
        { name: 'Maker Fees', value: Math.round(makerFees) },
        { name: 'Taker Fees', value: Math.round(takerFees) },
        { name: 'Funding', value: Math.round(fundingFees) },
    ];

    const orderTypes = ['Limit', 'Market', 'Stop'];
    const orderTypePerformance = orderTypes.map(type => {
        const subset = filtered.filter(t => t.orderType === type);
        const wins = subset.filter(t => t.status === 'Win');
        return {
            name: type,
            winRate: subset.length > 0 ? Math.round((wins.length / subset.length) * 100) : 0,
            pnl: subset.reduce((s, t) => s + t.pnl, 0),
        };
    });

    res.json({
        success: true,
        data: { feeComposition, orderTypePerformance, totalFees: Math.round(makerFees + takerFees + fundingFees) },
    });
});


// ═══════════════════════════════════════════════════════════════════
// TRADES / JOURNAL
// ═══════════════════════════════════════════════════════════════════

/** GET /api/trades — Paginated, searchable, sortable trade list */
router.get('/trades', validateTradeQuery, (req, res) => {
    let result = [...trades];
    const { search, sort, order, page, limit } = req.query;

    // Search / filter
    if (search) {
        const term = String(search).toLowerCase();
        result = result.filter(t =>
            t.symbol.toLowerCase().includes(term) ||
            t.status.toLowerCase().includes(term) ||
            t.type.toLowerCase().includes(term)
        );
    }

    // Sort
    if (sort) {
        const dir = order === 'desc' ? -1 : 1;
        result.sort((a, b) => {
            if (a[sort] < b[sort]) return -1 * dir;
            if (a[sort] > b[sort]) return 1 * dir;
            return 0;
        });
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const total = result.length;
    const totalPages = Math.ceil(total / limitNum);
    const paginated = result.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
        success: true,
        data: paginated,
        meta: { total, page: pageNum, limit: limitNum, totalPages },
    });
});

/** POST /api/trades/:id/notes — Update notes for a trade */
router.post('/trades/:id/notes', validateIdParam, validateTradeNotes, (req, res) => {
    const id = parseInt(req.params.id, 10);
    const trade = trades.find(t => t.id === id);
    if (!trade) {
        return res.status(404).json({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Trade not found' },
        });
    }
    trade.notes = req.body.notes || '';
    res.json({ success: true, data: trade });
});


// ═══════════════════════════════════════════════════════════════════
// PORTFOLIO
// ═══════════════════════════════════════════════════════════════════

/** GET /api/portfolio — Portfolio overview, allocation & holdings */
router.get('/portfolio', (_req, res) => {
    res.json({ success: true, data: portfolio });
});


// ═══════════════════════════════════════════════════════════════════
// ANALYTICS
// ═══════════════════════════════════════════════════════════════════

/** GET /api/analytics/symbol-performance — PnL by symbol (dynamic) */
router.get('/analytics/symbol-performance', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    res.json({ success: true, data: generateSymbolPerformance(filtered) });
});

/** GET /api/analytics/calendar — Daily PnL heatmap data */
router.get('/analytics/calendar', validateDateRange, (req, res) => {
    const filtered = filterByDateRange(trades, req.query);
    res.json({ success: true, data: generateCalendarData(filtered) });
});

/** GET /api/analytics/streaks — Win/loss streak data */
router.get('/analytics/streaks', (_req, res) => {
    res.json({ success: true, data: computeStreaks(trades) });
});

/** GET /api/analytics/risk-score — Composite risk score (0–100) */
router.get('/analytics/risk-score', (_req, res) => {
    res.json({ success: true, data: computeRiskScore(trades) });
});

/** GET /api/analytics/ai-insights — AI-generated trading tips */
router.get('/analytics/ai-insights', (_req, res) => {
    res.json({ success: true, data: generateAIInsights(trades) });
});

/** GET /api/analytics/correlation — Cross-symbol correlation matrix */
router.get('/analytics/correlation', (_req, res) => {
    res.json({ success: true, data: generateCorrelation(trades) });
});


// ═══════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════

/** GET /api/export/trades — CSV export of trade history */
router.get('/export/trades', (req, res) => {
    const format = req.query.format || 'csv';
    if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="deriverse-trades.csv"');
        res.send(tradesToCSV(trades));
    } else {
        res.json({ success: true, data: trades });
    }
});


// ═══════════════════════════════════════════════════════════════════
// WALLET
// ═══════════════════════════════════════════════════════════════════

let connectedWallet = null;

/** POST /api/wallet/connect — Simulate wallet connection */
router.post('/wallet/connect', validateWalletConnect, (req, res) => {
    const { walletName } = req.body;
    const address = walletName === 'Phantom'
        ? '7XwK...9jL2'
        : walletName === 'MetaMask'
            ? '0x71...3A9F'
            : `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`;

    connectedWallet = { walletName, address, connectedAt: new Date().toISOString() };
    res.json({ success: true, data: { wallet: connectedWallet } });
});

/** POST /api/wallet/disconnect — Simulate wallet disconnect */
router.post('/wallet/disconnect', (_req, res) => {
    connectedWallet = null;
    res.json({ success: true, data: null });
});

/** GET /api/wallet/status — Current wallet connection status */
router.get('/wallet/status', (_req, res) => {
    res.json({ success: true, data: { connected: !!connectedWallet, wallet: connectedWallet } });
});


// ═══════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════

/** GET /api/notifications — Notification feed */
router.get('/notifications', (_req, res) => {
    res.json({
        success: true,
        data: [
            { id: 1, type: 'success', text: 'Trade Executed: Long BTC/USDT @ $64,200', time: '2 mins ago', read: false },
            { id: 2, type: 'info', text: 'PnL Milestone: You reached +$10k this month!', time: '1 hour ago', read: false },
            { id: 3, type: 'warning', text: 'Stop Loss hit: ETH/USDT @ $3,450', time: '3 hours ago', read: true },
            { id: 4, type: 'success', text: 'Deposit confirmed: 0.5 BTC received', time: '5 hours ago', read: true },
            { id: 5, type: 'info', text: 'New feature: AI Insights are now live!', time: '1 day ago', read: true },
        ],
    });
});


// ═══════════════════════════════════════════════════════════════════
// USER SETTINGS & SECURITY
// ═══════════════════════════════════════════════════════════════════

/** GET /api/user/settings — Fetch current settings */
router.get('/user/settings', (_req, res) => {
    const settings = loadSettings();
    res.json({ success: true, data: settings });
});

/** PUT /api/user/settings — Update settings */
router.put('/user/settings', validateUserSettings, (req, res) => {
    const settings = loadSettings();
    const updated = { ...settings, ...req.body };
    saveSettings(updated);
    res.json({ success: true, data: updated });
});

/** GET /api/user/security-logs — Fetch login/activity logs */
router.get('/user/security-logs', (_req, res) => {
    const settings = loadSettings();
    res.json({ success: true, data: settings.securityLogs || [] });
});

/** POST /api/user/api-keys — Add new API key */
router.post('/user/api-keys', validateApiKey, (req, res) => {
    const { exchange, key } = req.body;
    const settings = loadSettings();

    const newKey = {
        id: Date.now().toString(),
        exchange,
        key: `${key.slice(0, 4)}********${key.slice(-4)}`,
        status: 'Active',
        createdAt: new Date().toISOString()
    };

    settings.apiKeys = [...(settings.apiKeys || []), newKey];

    // Add security log
    const newLog = {
        id: Date.now().toString(),
        event: `API Key Added (${exchange})`,
        location: 'Remote',
        ip: req.ip,
        time: 'Just now'
    };
    settings.securityLogs = [newLog, ...(settings.securityLogs || [])].slice(0, 10);

    saveSettings(settings);
    res.json({ success: true, data: newKey });
});

/** DELETE /api/user/api-keys/:id — Remove API key */
router.delete('/user/api-keys/:id', (req, res) => {
    const { id } = req.params;
    const settings = loadSettings();

    const removedKey = settings.apiKeys?.find(k => k.id === id);
    if (!removedKey) {
        return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'API Key not found' } });
    }

    settings.apiKeys = settings.apiKeys.filter(k => k.id !== id);

    // Add security log
    const newLog = {
        id: Date.now().toString(),
        event: `API Key Removed (${removedKey.exchange})`,
        location: 'Remote',
        ip: req.ip,
        time: 'Just now'
    };
    settings.securityLogs = [newLog, ...(settings.securityLogs || [])].slice(0, 10);

    saveSettings(settings);
    res.json({ success: true, data: { success: true } });
});


export default router;
