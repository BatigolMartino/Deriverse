// ============================================
// Deriverse — API Client
// Centralized typed fetch wrapper with envelope handling
// ============================================

const API_BASE = '/api';

/**
 * Generic API fetch wrapper.
 * Automatically unwraps the `{ success, data }` envelope from the backend.
 */
async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const msg = body?.error?.message || `API Error ${res.status}: ${res.statusText}`;
        throw new Error(msg);
    }

    const json = await res.json();

    // Unwrap envelope: { success, data, meta? } → return data
    if (json && typeof json === 'object' && 'success' in json && 'data' in json) {
        return json.data as T;
    }

    return json as T;
}

/**
 * Paginated API fetch — returns both `data` and `meta` from the envelope.
 */
async function apiFetchPaginated<T>(endpoint: string): Promise<{ data: T; meta: PaginationMeta }> {
    const url = `${API_BASE}${endpoint}`;
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
    });

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error?.message || `API Error ${res.status}`);
    }

    const json = await res.json();
    return { data: json.data as T, meta: json.meta as PaginationMeta };
}

// ─── Common Types ─────────────────────────────────────────────────

export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

// ─── Dashboard ────────────────────────────────────────────────────

export interface SummaryMetric {
    value: string;
    change: string;
    changeType: 'positive' | 'negative' | 'neutral';
}

export interface DashboardSummary {
    totalPnl: SummaryMetric;
    winRate: SummaryMetric;
    totalVolume: SummaryMetric;
    avgDuration: SummaryMetric;
}

export const fetchDashboardSummary = () =>
    apiFetch<DashboardSummary>('/dashboard/summary');

export interface RiskMetricItem {
    value: string;
    description: string;
    trend: 'good' | 'bad' | 'neutral';
}

export interface RiskMetrics {
    profitFactor: RiskMetricItem;
    sharpeRatio: RiskMetricItem;
    maxDrawdown: RiskMetricItem;
    expectancy: RiskMetricItem;
    avgWin: RiskMetricItem;
    avgLoss: RiskMetricItem;
    largestWin: RiskMetricItem;
    largestLoss: RiskMetricItem;
}

export const fetchRiskMetrics = () =>
    apiFetch<RiskMetrics>('/dashboard/risk-metrics');

export interface PnLDataPoint { date: string; pnl: number }
export const fetchPnLHistory = () =>
    apiFetch<PnLDataPoint[]>('/dashboard/pnl-history');

export interface DrawdownDataPoint { date: string; dd: number }
export const fetchDrawdownHistory = () =>
    apiFetch<DrawdownDataPoint[]>('/dashboard/drawdown');

export interface TimePerformancePoint { time: string; pnl: number }
export const fetchTimePerformance = () =>
    apiFetch<TimePerformancePoint[]>('/dashboard/time-performance');

export interface LongShortItem { name: string; value: number }
export const fetchLongShortRatio = () =>
    apiFetch<LongShortItem[]>('/dashboard/long-short-ratio');

export interface RecentTrade {
    id: number;
    symbol: string;
    type: string;
    entry: number;
    exit: number;
    size: number;
    pnl: number;
    status: string;
    date: string;
}
export const fetchRecentTrades = () =>
    apiFetch<RecentTrade[]>('/dashboard/recent-trades');

export interface FeeItem { name: string; value: number }
export interface OrderTypeItem { name: string; winRate: number; pnl: number }
export interface FeesData {
    feeComposition: FeeItem[];
    orderTypePerformance: OrderTypeItem[];
    totalFees: number;
}
export const fetchFees = () =>
    apiFetch<FeesData>('/dashboard/fees');


// ─── Trades / Journal ─────────────────────────────────────────────

export interface Trade {
    id: number;
    symbol: string;
    type: 'Long' | 'Short';
    entry: number;
    exit: number;
    size: number;
    pnl: number;
    status: 'Win' | 'Loss' | 'Break-even';
    date: string;
    notes?: string;
    fees: number;
    orderType: string;
    duration: string;
}

export const fetchTrades = (params?: { search?: string; sort?: string; order?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.sort) query.set('sort', params.sort);
    if (params?.order) query.set('order', params.order);
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return apiFetchPaginated<Trade[]>(`/trades${qs ? `?${qs}` : ''}`);
};

export interface CreateTradeDTO {
    symbol: string;
    type: 'Long' | 'Short';
    entry: number;
    exit: number;
    size: number;
    fees?: number;
    date: string;
    notes?: string;
    status?: 'Win' | 'Loss' | 'Break-even' | 'Open' | string;
}

export const createTrade = (data: CreateTradeDTO) =>
    apiFetch<Trade>('/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });

export const updateTrade = (id: number, updates: Partial<CreateTradeDTO>) =>
    apiFetch<Trade>(`/trades/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
    });

export const deleteTrade = (id: number) =>
    apiFetch<{ success: true }>(`/trades/${id}`, {
        method: 'DELETE',
    });

export const resetPortfolio = () =>
    apiFetch<any>('/portfolio/reset');


export const updateTradeNotes = (id: number, notes: string) =>
    apiFetch<Trade>(`/trades/${id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
    });


// ─── Portfolio ────────────────────────────────────────────────────

export interface Holding {
    symbol: string;
    name: string;
    amount: number;
    price: number;
    value: number;
    change: string;
    change24h: number;
}

export interface AllocationItem {
    name: string;
    value: number;
    color: string;
}

export interface PortfolioData {
    totalValue: number;
    dailyChange: number;
    dailyChangePercent: number;
    usedMargin: number;
    freeCollateral: number;
    allocation: AllocationItem[];
    holdings: Holding[];
}

export const fetchPortfolio = () =>
    apiFetch<PortfolioData>('/portfolio');


// ─── Analytics ────────────────────────────────────────────────────

export interface SymbolPerf { symbol: string; pnl: number; trades: number; winRate: number }
export const fetchSymbolPerformance = () =>
    apiFetch<SymbolPerf[]>('/analytics/symbol-performance');

export interface CalendarDay { date: string; pnl: number; trades: number }
export const fetchCalendar = () =>
    apiFetch<CalendarDay[]>('/analytics/calendar');

export interface StreakData {
    currentStreak: { type: string; count: number };
    longestWin: number;
    longestLoss: number;
    totalWins: number;
    totalLosses: number;
}
export const fetchStreaks = () =>
    apiFetch<StreakData>('/analytics/streaks');

export interface RiskScoreData {
    score: number;
    grade: string;
    factors: {
        profitFactor: { value: string; score: number; max: number };
        winRate: { value: string; score: number; max: number };
        maxDrawdown: { value: string; score: number; max: number };
        sharpeRatio: { value: string; score: number; max: number };
    };
}
export const fetchRiskScore = () =>
    apiFetch<RiskScoreData>('/analytics/risk-score');

export interface AIInsight {
    id: number;
    type: 'strength' | 'warning' | 'tip';
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
}
export const fetchAIInsights = () =>
    apiFetch<AIInsight[]>('/analytics/ai-insights');

export interface CorrelationData {
    symbols: string[];
    matrix: number[][];
}
export const fetchCorrelation = () =>
    apiFetch<CorrelationData>('/analytics/correlation');

export const exportTradesCSV = () =>
    `${API_BASE}/export/trades?format=csv`;


// ─── Wallet ───────────────────────────────────────────────────────

export interface WalletInfo { walletName: string; address: string; connectedAt: string }
export interface WalletStatus { connected: boolean; wallet: WalletInfo | null }

export const fetchWalletStatus = () =>
    apiFetch<WalletStatus>('/wallet/status');

export const connectWallet = (walletName: string) =>
    apiFetch<{ wallet: WalletInfo }>('/wallet/connect', {
        method: 'POST',
        body: JSON.stringify({ walletName }),
    });

export const disconnectWallet = () =>
    apiFetch<null>('/wallet/disconnect', { method: 'POST' });


// ─── Notifications ────────────────────────────────────────────────

export interface Notification { id: number; type: string; text: string; time: string; read: boolean }
export const fetchNotifications = () =>
    apiFetch<Notification[]>('/notifications');


export interface APIKey {
    id: string;
    exchange: string;
    key: string;
    status: string;
    createdAt: string;
}

export interface SecurityLog {
    id: string;
    event: string;
    location: string;
    ip: string;
    time: string;
}

export interface UserSettings {
    displayName: string;
    email: string;
    theme: string;
    currency: string;
    notifications: {
        tradeAlerts: boolean;
        pnlMilestones: boolean;
        systemUpdates: boolean;
    };
    apiKeys?: APIKey[];
    securityLogs?: SecurityLog[];
}

export const fetchUserSettings = () =>
    apiFetch<UserSettings>('/user/settings');

export const updateUserSettings = (settings: Partial<UserSettings>) =>
    apiFetch<UserSettings>('/user/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
    });

export const addApiKey = (exchange: string, key: string, secret: string) =>
    apiFetch<APIKey>('/user/api-keys', {
        method: 'POST',
        body: JSON.stringify({ exchange, key, secret }),
    });

export const deleteApiKey = (id: string) =>
    apiFetch<{ success: boolean }>(`/user/api-keys/${id}`, {
        method: 'DELETE',
    });

export const fetchSecurityLogs = () =>
    apiFetch<SecurityLog[]>('/user/security-logs');
