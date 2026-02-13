// ============================================
// Deriverse — Global Types
// Centralized type definitions for the application
// ============================================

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

export interface PnLDataPoint { date: string; pnl: number }
export interface DrawdownDataPoint { date: string; dd: number }
export interface TimePerformancePoint { time: string; pnl: number }
export interface LongShortItem { name: string; value: number }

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

export interface FeeItem { name: string; value: number }
export interface OrderTypeItem { name: string; winRate: number; pnl: number }
export interface FeesData {
    feeComposition: FeeItem[];
    orderTypePerformance: OrderTypeItem[];
    totalFees: number;
}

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

// ─── Analytics ────────────────────────────────────────────────────

export interface SymbolPerf { symbol: string; pnl: number; trades: number; winRate: number }
export interface CalendarDay { date: string; pnl: number; trades: number }

export interface StreakData {
    currentStreak: { type: string; count: number };
    longestWin: number;
    longestLoss: number;
    totalWins: number;
    totalLosses: number;
}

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

export interface AIInsight {
    id: number;
    type: 'strength' | 'warning' | 'tip';
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
}

export interface CorrelationData {
    symbols: string[];
    matrix: number[][];
}

// ─── Wallet ───────────────────────────────────────────────────────

export interface WalletInfo { walletName: string; address: string; connectedAt: string }
export interface WalletStatus { connected: boolean; wallet: WalletInfo | null }

// ─── Notifications & User ─────────────────────────────────────────

export interface Notification { id: number; type: string; text: string; time: string; read: boolean }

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
