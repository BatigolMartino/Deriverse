import { JsonStore } from '../utils/jsonStore.js';
// Initial seed data (if no file exists)
const INITIAL_TRADES = [
    { id: 1, symbol: 'BTC/USD', type: 'Long', entry: 42000, exit: 43500, size: 0.5, pnl: 750, status: 'Win', date: '2024-01-25 14:30', fees: 12.50, orderType: 'Limit', duration: '4h 12m', notes: 'Strong bounce' }
];

const store = new JsonStore('trades.json', INITIAL_TRADES);

export const TradeService = {
    getAll: (filters = {}) => {
        let trades = store.read();

        // Basic Filtering
        if (filters.search) {
            const term = String(filters.search).toLowerCase();
            trades = trades.filter(t =>
                t.symbol.toLowerCase().includes(term) ||
                t.status.toLowerCase().includes(term) ||
                t.type.toLowerCase().includes(term)
            );
        }

        // Sorting
        if (filters.sort) {
            const dir = filters.order === 'desc' ? -1 : 1;
            trades.sort((a, b) => {
                if (a[filters.sort] < b[filters.sort]) return -1 * dir;
                if (a[filters.sort] > b[filters.sort]) return 1 * dir;
                return 0;
            });
        }

        return trades;
    },

    getById: (id) => {
        const trades = store.read();
        return trades.find(t => t.id === Number(id));
    },

    create: (data) => {
        let trades = store.read();

        // Server-side Logic & Validation
        const newTrade = {
            id: Date.now(), // Simple unique ID
            symbol: (data.symbol || 'UNK').toUpperCase(),
            type: data.type || 'Long', // 'Long' | 'Short'
            entry: Number(data.entry) || 0,
            exit: Number(data.exit) || 0,
            size: Number(data.size) || 0,
            fees: Number(data.fees) || 0,
            date: data.date || new Date().toISOString().replace('T', ' ').slice(0, 16),
            orderType: data.orderType || 'Market',
            status: data.status || 'Open',
            notes: data.notes || '',
            duration: data.duration || '0m'
        };

        // Auto-Calculate PnL if not provided
        if (newTrade.status !== 'Open' && (!data.pnl && data.pnl !== 0)) {
            const rawPnl = (newTrade.exit - newTrade.entry) * newTrade.size;
            let netPnl = newTrade.type === 'Long' ? rawPnl : -rawPnl;
            netPnl -= newTrade.fees; // Deduct fees
            newTrade.pnl = parseFloat(netPnl.toFixed(2));
        } else {
            newTrade.pnl = Number(data.pnl) || 0;
        }

        // Auto-Set Status logic
        if (!data.status) {
            if (newTrade.pnl > 0) newTrade.status = 'Win';
            else if (newTrade.pnl < 0) newTrade.status = 'Loss';
            else newTrade.status = 'Break-even';
        }

        trades.unshift(newTrade); // Add to top
        store.write(trades);
        return newTrade;
    },

    update: (id, updates) => {
        let trades = store.read();
        const index = trades.findIndex(t => t.id === Number(id));
        if (index === -1) return null;

        const original = trades[index];
        const updatedTrade = { ...original, ...updates };

        // Recalculate PnL if critical fields changed
        if (updates.entry || updates.exit || updates.size || updates.fees) {
            const { entry, exit, size, type, fees } = updatedTrade;
            const rawPnl = (Number(exit) - Number(entry)) * Number(size);
            let netPnl = type === 'Long' ? rawPnl : -rawPnl;
            netPnl -= (Number(fees) || 0);
            updatedTrade.pnl = parseFloat(netPnl.toFixed(2));

            if (updatedTrade.pnl > 0) updatedTrade.status = 'Win';
            else if (updatedTrade.pnl < 0) updatedTrade.status = 'Loss';
            else updatedTrade.status = 'Break-even';
        }

        trades[index] = updatedTrade;
        store.write(trades);
        return updatedTrade;
    },

    delete: (id) => {
        let trades = store.read();
        const initialLength = trades.length;
        trades = trades.filter(t => t.id !== Number(id));

        if (trades.length !== initialLength) {
            store.write(trades);
            return true;
        }
        return false;
    }
};
