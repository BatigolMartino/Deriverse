// ============================================
// Deriverse Trading Analytics — Core Analytics Engine
// All metrics are computed dynamically from trade data.
// ============================================

/**
 * Parse a duration string like "4h 12m" into total minutes.
 * @param {string} dur - Duration string (e.g. "4h 12m", "24h 00m")
 * @returns {number} Total minutes
 */
export function parseDurationMinutes(dur) {
    const hMatch = dur.match(/(\d+)h/);
    const mMatch = dur.match(/(\d+)m/);
    return (hMatch ? parseInt(hMatch[1], 10) * 60 : 0) + (mMatch ? parseInt(mMatch[1], 10) : 0);
}

/**
 * Format total minutes back into a human-readable string.
 * @param {number} mins - Total minutes
 * @returns {string} e.g. "4h 12m"
 */
export function formatDuration(mins) {
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return `${h}h ${m.toString().padStart(2, '0')}m`;
}

/**
 * Compute standard deviation of an array of numbers.
 * @param {number[]} values
 * @returns {number}
 */
function stdDev(values) {
    if (values.length < 2) return 0;
    const mean = values.reduce((s, v) => s + v, 0) / values.length;
    const sqDiffs = values.map(v => (v - mean) ** 2);
    return Math.sqrt(sqDiffs.reduce((s, v) => s + v, 0) / (values.length - 1));
}

/**
 * Compute all dashboard/analytics metrics from a list of trades.
 * Nothing is hardcoded — every value is derived from `trades`.
 *
 * @param {Array<Object>} trades - The trade data array
 * @returns {Object} Comprehensive stats object
 */
export function computeStats(trades) {
    const wins = trades.filter(t => t.status === 'Win');
    const losses = trades.filter(t => t.status === 'Loss');
    const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
    const totalFees = trades.reduce((s, t) => s + t.fees, 0);
    const grossProfit = wins.reduce((s, t) => s + t.pnl, 0);
    const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
    const totalVolume = trades.reduce((s, t) => s + (t.entry * t.size), 0);
    const longs = trades.filter(t => t.type === 'Long');
    const shorts = trades.filter(t => t.type === 'Short');

    // ── Average Duration (parsed from "Xh Ym" strings) ──
    const durations = trades.map(t => parseDurationMinutes(t.duration));
    const avgDurationMins = durations.length > 0
        ? durations.reduce((s, d) => s + d, 0) / durations.length
        : 0;

    // ── Sharpe Ratio (annualized, assuming daily returns) ──
    const returns = trades.map(t => t.pnl / (t.entry * t.size)); // per-trade return %
    const meanReturn = returns.length > 0 ? returns.reduce((s, r) => s + r, 0) / returns.length : 0;
    const stdevReturn = stdDev(returns);
    const sharpeRatio = stdevReturn > 0
        ? ((meanReturn / stdevReturn) * Math.sqrt(252)).toFixed(2)
        : '0.00';

    // ── Max Drawdown (from cumulative PnL series) ──
    const sortedTrades = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));
    let peak = 0;
    let cumPnl = 0;
    let maxDd = 0;
    for (const t of sortedTrades) {
        cumPnl += t.pnl;
        if (cumPnl > peak) peak = cumPnl;
        const dd = peak > 0 ? ((cumPnl - peak) / peak) * 100 : 0;
        if (dd < maxDd) maxDd = dd;
    }

    return {
        totalPnl,
        totalFees,
        totalTrades: trades.length,
        winRate: trades.length > 0 ? ((wins.length / trades.length) * 100).toFixed(1) : '0.0',
        totalVolume,
        avgDuration: formatDuration(avgDurationMins),
        profitFactor: grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : '∞',
        sharpeRatio,
        maxDrawdown: `${maxDd.toFixed(1)}%`,
        expectancy: trades.length > 0 ? (totalPnl / trades.length).toFixed(0) : '0',
        avgWin: wins.length > 0 ? (grossProfit / wins.length).toFixed(0) : '0',
        avgLoss: losses.length > 0 ? (-grossLoss / losses.length).toFixed(0) : '0',
        largestWin: wins.length > 0 ? Math.max(...wins.map(t => t.pnl)) : 0,
        largestLoss: losses.length > 0 ? Math.min(...losses.map(t => t.pnl)) : 0,
        longCount: longs.length,
        shortCount: shorts.length,
        longPercent: trades.length > 0 ? Math.round((longs.length / trades.length) * 100) : 0,
        shortPercent: trades.length > 0 ? Math.round((shorts.length / trades.length) * 100) : 0,
    };
}

/**
 * Generate cumulative PnL history from trade data (sorted by date).
 * @param {Array<Object>} trades
 * @returns {Array<{date: string, pnl: number}>}
 */
export function generatePnLHistory(trades) {
    const sorted = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));
    let cumulative = 0;
    const history = [{ date: formatDateShort(sorted[0]?.date || '2024-01-01'), pnl: 0 }];

    for (const t of sorted) {
        cumulative += t.pnl;
        history.push({ date: formatDateShort(t.date), pnl: Math.round(cumulative) });
    }
    return history;
}

/**
 * Generate drawdown history (% from peak) from trade data.
 * @param {Array<Object>} trades
 * @returns {Array<{date: string, dd: number}>}
 */
export function generateDrawdownHistory(trades) {
    const sorted = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));
    let cumulative = 0;
    let peak = 0;
    const history = [];

    for (const t of sorted) {
        cumulative += t.pnl;
        if (cumulative > peak) peak = cumulative;
        const dd = peak > 0 ? parseFloat(((cumulative - peak) / peak * 100).toFixed(1)) : 0;
        history.push({ date: formatDateShort(t.date), dd });
    }
    return history;
}

/**
 * Generate time-of-day performance by parsing trade hours.
 * @param {Array<Object>} trades
 * @returns {Array<{time: string, pnl: number}>}
 */
export function generateTimePerformance(trades) {
    const buckets = {};
    for (let h = 0; h < 24; h += 2) {
        const label = `${h.toString().padStart(2, '0')}:00`;
        buckets[label] = 0;
    }
    for (const t of trades) {
        const hour = parseInt(t.date.split(' ')[1]?.split(':')[0] || '0', 10);
        const bucket = Math.floor(hour / 2) * 2;
        const label = `${bucket.toString().padStart(2, '0')}:00`;
        buckets[label] = (buckets[label] || 0) + t.pnl;
    }
    return Object.entries(buckets).map(([time, pnl]) => ({ time, pnl: Math.round(pnl) }));
}

/**
 * Generate per-symbol performance from trade data.
 * @param {Array<Object>} trades
 * @returns {Array<{symbol: string, pnl: number, trades: number, winRate: number}>}
 */
export function generateSymbolPerformance(trades) {
    const map = {};
    for (const t of trades) {
        const sym = t.symbol.split('/')[0]; // "BTC/USD" → "BTC"
        if (!map[sym]) map[sym] = { pnl: 0, total: 0, wins: 0 };
        map[sym].pnl += t.pnl;
        map[sym].total += 1;
        if (t.status === 'Win') map[sym].wins += 1;
    }
    return Object.entries(map)
        .map(([symbol, d]) => ({
            symbol,
            pnl: Math.round(d.pnl),
            trades: d.total,
            winRate: d.total > 0 ? Math.round((d.wins / d.total) * 100) : 0,
        }))
        .sort((a, b) => b.pnl - a.pnl);
}

/**
 * Generate daily PnL calendar heatmap data.
 * @param {Array<Object>} trades
 * @returns {Array<{date: string, pnl: number, trades: number}>}
 */
export function generateCalendarData(trades) {
    const map = {};
    for (const t of trades) {
        const day = t.date.split(' ')[0]; // "2024-01-25"
        if (!map[day]) map[day] = { pnl: 0, trades: 0 };
        map[day].pnl += t.pnl;
        map[day].trades += 1;
    }
    return Object.entries(map)
        .map(([date, d]) => ({ date, pnl: Math.round(d.pnl), trades: d.trades }))
        .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Compute win/loss streaks from trades sorted by date.
 * @param {Array<Object>} trades
 * @returns {{ currentStreak: {type: string, count: number}, longestWin: number, longestLoss: number }}
 */
export function computeStreaks(trades) {
    const sorted = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date));
    let longestWin = 0, longestLoss = 0;
    let currentWin = 0, currentLoss = 0;

    for (const t of sorted) {
        if (t.status === 'Win') {
            currentWin++;
            currentLoss = 0;
            if (currentWin > longestWin) longestWin = currentWin;
        } else if (t.status === 'Loss') {
            currentLoss++;
            currentWin = 0;
            if (currentLoss > longestLoss) longestLoss = currentLoss;
        }
    }

    const lastTrade = sorted[sorted.length - 1];
    const currentType = lastTrade?.status === 'Win' ? 'win' : 'loss';
    const currentCount = currentType === 'win' ? currentWin : currentLoss;

    return {
        currentStreak: { type: currentType, count: currentCount },
        longestWin,
        longestLoss,
        totalWins: trades.filter(t => t.status === 'Win').length,
        totalLosses: trades.filter(t => t.status === 'Loss').length,
    };
}

/**
 * Compute a composite risk score (0–100) from multiple factors.
 * Higher is better (lower risk, better performance).
 * @param {Array<Object>} trades
 * @returns {{ score: number, grade: string, factors: Object }}
 */
export function computeRiskScore(trades) {
    const stats = computeStats(trades);

    // Factor scores (each 0–25, total 0–100)
    const pfScore = Math.min(25, (parseFloat(stats.profitFactor) || 0) * 10);
    const wrScore = Math.min(25, (parseFloat(stats.winRate) / 100) * 25);
    const ddScore = Math.min(25, Math.max(0, 25 + parseFloat(stats.maxDrawdown) || 0)); // less drawdown = higher
    const sharpeScore = Math.min(25, (parseFloat(stats.sharpeRatio) || 0) * 10);

    const score = Math.round(pfScore + wrScore + ddScore + sharpeScore);
    const grade = score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : score >= 20 ? 'D' : 'F';

    return {
        score: Math.min(100, Math.max(0, score)),
        grade,
        factors: {
            profitFactor: { value: stats.profitFactor, score: Math.round(pfScore), max: 25 },
            winRate: { value: `${stats.winRate}%`, score: Math.round(wrScore), max: 25 },
            maxDrawdown: { value: stats.maxDrawdown, score: Math.round(ddScore), max: 25 },
            sharpeRatio: { value: stats.sharpeRatio, score: Math.round(sharpeScore), max: 25 },
        },
    };
}

/**
 * Generate simple AI trading insights based on trade patterns.
 * @param {Array<Object>} trades
 * @returns {Array<{id: number, type: string, title: string, description: string, priority: string}>}
 */
export function generateAIInsights(trades) {
    const stats = computeStats(trades);
    const streaks = computeStreaks(trades);
    const symbolPerf = generateSymbolPerformance(trades);
    const timePerf = generateTimePerformance(trades);
    const insights = [];
    let id = 1;

    // Best performing symbol
    const bestSymbol = symbolPerf[0];
    if (bestSymbol) {
        insights.push({
            id: id++,
            type: 'strength',
            title: `Strong ${bestSymbol.symbol} Performance`,
            description: `Your ${bestSymbol.symbol} trades are generating $${bestSymbol.pnl.toLocaleString()} PnL with a ${bestSymbol.winRate}% win rate across ${bestSymbol.trades} trades. Consider increasing allocation.`,
            priority: 'high',
        });
    }

    // Worst performing symbol
    const worstSymbol = symbolPerf[symbolPerf.length - 1];
    if (worstSymbol && worstSymbol.pnl < 0) {
        insights.push({
            id: id++,
            type: 'warning',
            title: `${worstSymbol.symbol} Underperformance Alert`,
            description: `Your ${worstSymbol.symbol} trades are losing $${Math.abs(worstSymbol.pnl).toLocaleString()}. Consider pausing or reducing position sizes on this asset.`,
            priority: 'high',
        });
    }

    // Optimal trading hours
    const bestHour = timePerf.reduce((best, curr) => curr.pnl > best.pnl ? curr : best, timePerf[0]);
    const worstHour = timePerf.reduce((worst, curr) => curr.pnl < worst.pnl ? curr : worst, timePerf[0]);
    if (bestHour && bestHour.pnl > 0) {
        insights.push({
            id: id++,
            type: 'tip',
            title: 'Optimal Trading Window',
            description: `You perform best around ${bestHour.time} ($${bestHour.pnl} avg PnL). Worst performance is at ${worstHour.time} ($${worstHour.pnl}). Consider focusing on your peak hours.`,
            priority: 'medium',
        });
    }

    // Win streak analysis
    if (streaks.longestWin >= 5) {
        insights.push({
            id: id++,
            type: 'strength',
            title: `Impressive ${streaks.longestWin}-Trade Win Streak`,
            description: `Your longest winning streak is ${streaks.longestWin} consecutive trades. This suggests strong discipline. Maintain your strategy consistency.`,
            priority: 'medium',
        });
    }

    // Risk management
    const ddVal = parseFloat(stats.maxDrawdown);
    if (ddVal < -10) {
        insights.push({
            id: id++,
            type: 'warning',
            title: 'Drawdown Exceeds 10%',
            description: `Your max drawdown is ${stats.maxDrawdown}, which exceeds the recommended 10% threshold. Consider tighter stop-losses or smaller position sizes.`,
            priority: 'high',
        });
    }

    // Long/Short bias
    if (stats.longPercent > 75) {
        insights.push({
            id: id++,
            type: 'tip',
            title: 'Heavy Long Bias Detected',
            description: `${stats.longPercent}% of your trades are longs. Consider diversifying with short positions to hedge against downside risk.`,
            priority: 'low',
        });
    }

    // Profit factor assessment
    const pf = parseFloat(stats.profitFactor);
    if (pf >= 2) {
        insights.push({
            id: id++,
            type: 'strength',
            title: 'Excellent Profit Factor',
            description: `Your profit factor of ${stats.profitFactor} indicates your winners significantly outweigh your losers. You're on the right track.`,
            priority: 'medium',
        });
    }

    // Fee impact
    const feePercent = ((stats.totalFees / Math.abs(stats.totalPnl)) * 100).toFixed(1);
    insights.push({
        id: id++,
        type: 'tip',
        title: 'Fee Impact Analysis',
        description: `Trading fees account for ${feePercent}% of your total PnL ($${stats.totalFees.toFixed(0)} in fees vs $${stats.totalPnl.toLocaleString()} PnL). Consider using more limit orders to reduce taker fees.`,
        priority: 'low',
    });

    return insights;
}

/**
 * Generate cross-symbol correlation data.
 * @param {Array<Object>} trades
 * @returns {{ symbols: string[], matrix: number[][] }}
 */
export function generateCorrelation(trades) {
    const symbolPerf = generateSymbolPerformance(trades);
    const symbols = symbolPerf.slice(0, 6).map(s => s.symbol); // top 6

    // Build PnL arrays per symbol per day
    const dailyPnl = {};
    for (const sym of symbols) {
        dailyPnl[sym] = {};
    }
    for (const t of trades) {
        const sym = t.symbol.split('/')[0];
        if (!symbols.includes(sym)) continue;
        const day = t.date.split(' ')[0];
        dailyPnl[sym][day] = (dailyPnl[sym][day] || 0) + t.pnl;
    }

    // Collect all days
    const allDays = [...new Set(trades.map(t => t.date.split(' ')[0]))].sort();

    // Build vectors
    const vectors = {};
    for (const sym of symbols) {
        vectors[sym] = allDays.map(d => dailyPnl[sym][d] || 0);
    }

    // Calculate correlation matrix
    const matrix = symbols.map(symA =>
        symbols.map(symB => {
            const a = vectors[symA];
            const b = vectors[symB];
            return pearsonCorrelation(a, b);
        })
    );

    return { symbols, matrix };
}

/**
 * Pearson correlation coefficient between two arrays.
 * @param {number[]} x
 * @param {number[]} y
 * @returns {number} Correlation (-1 to 1)
 */
function pearsonCorrelation(x, y) {
    const n = x.length;
    if (n < 2) return 0;
    const meanX = x.reduce((s, v) => s + v, 0) / n;
    const meanY = y.reduce((s, v) => s + v, 0) / n;
    let num = 0, denX = 0, denY = 0;
    for (let i = 0; i < n; i++) {
        const dx = x[i] - meanX;
        const dy = y[i] - meanY;
        num += dx * dy;
        denX += dx * dx;
        denY += dy * dy;
    }
    const den = Math.sqrt(denX * denY);
    return den === 0 ? 0 : parseFloat((num / den).toFixed(3));
}

/**
 * Convert trade data to CSV string.
 * @param {Array<Object>} trades
 * @returns {string}
 */
export function tradesToCSV(trades) {
    const headers = ['ID', 'Date', 'Symbol', 'Type', 'Entry', 'Exit', 'Size', 'PnL', 'Status', 'Fees', 'Order Type', 'Duration', 'Notes'];
    const rows = trades.map(t =>
        [t.id, t.date, t.symbol, t.type, t.entry, t.exit, t.size, t.pnl, t.status, t.fees, t.orderType, t.duration, `"${(t.notes || '').replace(/"/g, '""')}"`].join(',')
    );
    return [headers.join(','), ...rows].join('\n');
}

// ── Helpers ──────────────────────────────────────────────────────

/**
 * Format a date string to "Jan 25" short format.
 * @param {string} dateStr
 * @returns {string}
 */
function formatDateShort(dateStr) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const d = new Date(dateStr);
    return `${months[d.getMonth()]} ${d.getDate().toString().padStart(2, '0')}`;
}
