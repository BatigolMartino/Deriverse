import { JsonStore } from '../utils/jsonStore.js';

const INITIAL_PORTFOLIO = {
    totalValue: 123125.00,
    dailyChange: 5230,
    dailyChangePercent: 4.5,
    usedMargin: 45000,
    freeCollateral: 78125,
    allocation: [
        { name: 'Bitcoin (BTC)', value: 45, color: '#f7931a' },
        { name: 'Ethereum (ETH)', value: 30, color: '#627eea' },
        { name: 'Solana (SOL)', value: 15, color: '#14f195' },
        { name: 'USDT', value: 10, color: '#26a17b' },
    ],
    holdings: [
        { symbol: 'BTC', name: 'Bitcoin', amount: 1.25, price: 42500, value: 53125, change: '+2.5%', change24h: 2.5 },
        { symbol: 'ETH', name: 'Ethereum', amount: 15.0, price: 2250, value: 33750, change: '+1.8%', change24h: 1.8 },
        { symbol: 'SOL', name: 'Solana', amount: 250, price: 95, value: 23750, change: '-0.5%', change24h: -0.5 },
        { symbol: 'USDT', name: 'Tether', amount: 12500, price: 1.00, value: 12500, change: '0.0%', change24h: 0.0 },
    ],
};

const store = new JsonStore('portfolio.json', INITIAL_PORTFOLIO);

export const PortfolioService = {
    get: () => {
        return store.read();
    },

    update: (updates) => {
        const current = store.read();
        const updated = { ...current, ...updates };
        store.write(updated);
        return updated;
    },

    reset: () => {
        store.write(INITIAL_PORTFOLIO);
        return INITIAL_PORTFOLIO;
    }
};
