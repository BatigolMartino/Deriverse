// ============================================
// Deriverse — Input Validation Middleware
// Prevents injection, validates params & body
// ============================================

/**
 * Whitelist of allowed sort field names for /api/trades.
 * Prevents prototype pollution via query parameters.
 */
const ALLOWED_SORT_FIELDS = new Set([
    'id', 'symbol', 'type', 'entry', 'exit', 'size', 'pnl', 'status', 'date', 'fees', 'orderType', 'duration',
]);

/**
 * Middleware: validate query parameters for GET /api/trades.
 */
export function validateTradeQuery(req, res, next) {
    const { search, sort } = req.query;

    // Limit search length
    if (search && String(search).length > 100) {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_SEARCH', message: 'Search term must be 100 characters or less.' },
        });
    }

    // Whitelist sort field
    if (sort && !ALLOWED_SORT_FIELDS.has(String(sort))) {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_SORT', message: `Sort field '${sort}' is not allowed. Valid: ${[...ALLOWED_SORT_FIELDS].join(', ')}` },
        });
    }

    next();
}

/**
 * Middleware: validate :id parameter is a numeric positive integer.
 */
export function validateIdParam(req, res, next) {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_ID', message: 'ID must be a positive integer.' },
        });
    }
    req.params.id = id; // Coerce to number
    next();
}

/**
 * Middleware: validate POST /api/trades/:id/notes body.
 */
export function validateTradeNotes(req, res, next) {
    const { notes } = req.body;
    if (notes !== undefined && typeof notes !== 'string') {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_NOTES', message: 'Notes must be a string.' },
        });
    }
    if (notes && notes.length > 500) {
        return res.status(400).json({
            success: false,
            error: { code: 'NOTES_TOO_LONG', message: 'Notes must be 500 characters or less.' },
        });
    }
    next();
}

/**
 * Middleware: validate POST /api/wallet/connect body.
 */
export function validateWalletConnect(req, res, next) {
    const { walletName } = req.body;
    if (!walletName || typeof walletName !== 'string') {
        return res.status(400).json({
            success: false,
            error: { code: 'MISSING_WALLET', message: 'walletName is required and must be a string.' },
        });
    }
    if (walletName.length > 50) {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_WALLET', message: 'walletName must be 50 characters or less.' },
        });
    }
    next();
}

/**
 * Middleware: validate PUT /api/user/settings body.
 */
export function validateUserSettings(req, res, next) {
    const allowed = ['displayName', 'email', 'theme', 'currency', 'notifications'];
    const keys = Object.keys(req.body);
    const invalid = keys.filter(k => !allowed.includes(k));
    if (invalid.length > 0) {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_FIELDS', message: `Unknown settings fields: ${invalid.join(', ')}` },
        });
    }
    next();
}

/**
 * Middleware: validate optional date range query params (?from=&to=).
 */
export function validateDateRange(req, res, next) {
    const { from, to } = req.query;
    if (from && isNaN(Date.parse(from))) {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_DATE', message: `'from' is not a valid date: ${from}` },
        });
    }
    if (to && isNaN(Date.parse(to))) {
        return res.status(400).json({
            success: false,
            error: { code: 'INVALID_DATE', message: `'to' is not a valid date: ${to}` },
        });
    }
    next();
}

/**
 * Middleware: validate POST /api/user/api-keys body.
 */
export function validateApiKey(req, res, next) {
    const { exchange, key } = req.body;
    if (!exchange || typeof exchange !== 'string') {
        return res.status(400).json({
            success: false,
            error: { code: 'MISSING_EXCHANGE', message: 'Exchange is required.' },
        });
    }
    if (!key || typeof key !== 'string') {
        return res.status(400).json({
            success: false,
            error: { code: 'MISSING_KEY', message: 'API Key is required.' },
        });
    }
    next();
}
