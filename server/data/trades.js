// ============================================
// Deriverse Trading Analytics - Mock Trade Data
// MVP / Demo Product
// ============================================

const trades = [
    { id: 1, symbol: 'BTC/USD', type: 'Long', entry: 42000, exit: 43500, size: 0.5, pnl: 750, status: 'Win', date: '2024-01-25 14:30', fees: 12.50, orderType: 'Limit', duration: '4h 12m', notes: 'Strong bounce off support at 42k level' },
    { id: 2, symbol: 'ETH/USD', type: 'Short', entry: 2200, exit: 2150, size: 5, pnl: 250, status: 'Win', date: '2024-01-25 10:15', fees: 8.20, orderType: 'Market', duration: '2h 45m', notes: '' },
    { id: 3, symbol: 'SOL/USD', type: 'Long', entry: 55, exit: 52, size: 100, pnl: -300, status: 'Loss', date: '2024-01-24 16:45', fees: 5.10, orderType: 'Limit', duration: '6h 30m', notes: 'Stopped out due to sudden market volatility' },
    { id: 4, symbol: 'BTC/USD', type: 'Long', entry: 41500, exit: 41800, size: 0.2, pnl: 60, status: 'Win', date: '2024-01-24 09:20', fees: 4.80, orderType: 'Limit', duration: '1h 15m', notes: '' },
    { id: 5, symbol: 'XRP/USD', type: 'Short', entry: 0.55, exit: 0.56, size: 10000, pnl: -100, status: 'Loss', date: '2024-01-23 11:00', fees: 3.20, orderType: 'Market', duration: '3h 20m', notes: '' },
    { id: 6, symbol: 'ADA/USD', type: 'Long', entry: 0.35, exit: 0.38, size: 5000, pnl: 150, status: 'Win', date: '2024-01-22 15:30', fees: 2.90, orderType: 'Limit', duration: '5h 00m', notes: '' },
    { id: 7, symbol: 'BTC/USD', type: 'Short', entry: 44000, exit: 43800, size: 0.3, pnl: 60, status: 'Win', date: '2024-01-21 08:45', fees: 6.40, orderType: 'Stop', duration: '0h 45m', notes: '' },
    { id: 8, symbol: 'ETH/USD', type: 'Long', entry: 2100, exit: 2350, size: 3, pnl: 750, status: 'Win', date: '2024-01-20 12:00', fees: 9.10, orderType: 'Limit', duration: '8h 10m', notes: 'Ethereum breakout above resistance' },
    { id: 9, symbol: 'SOL/USD', type: 'Short', entry: 60, exit: 58, size: 80, pnl: 160, status: 'Win', date: '2024-01-19 17:30', fees: 4.50, orderType: 'Market', duration: '2h 00m', notes: '' },
    { id: 10, symbol: 'BTC/USD', type: 'Long', entry: 40500, exit: 42000, size: 0.8, pnl: 1200, status: 'Win', date: '2024-01-18 06:15', fees: 15.20, orderType: 'Limit', duration: '12h 30m', notes: 'Overnight swing trade - strong uptrend' },
    { id: 11, symbol: 'AVAX/USD', type: 'Long', entry: 35, exit: 33, size: 200, pnl: -400, status: 'Loss', date: '2024-01-17 14:00', fees: 3.80, orderType: 'Market', duration: '4h 50m', notes: 'Broader market sell-off' },
    { id: 12, symbol: 'ETH/USD', type: 'Short', entry: 2400, exit: 2320, size: 4, pnl: 320, status: 'Win', date: '2024-01-16 09:45', fees: 7.60, orderType: 'Stop', duration: '3h 15m', notes: '' },
    { id: 13, symbol: 'DOT/USD', type: 'Long', entry: 7.50, exit: 7.80, size: 500, pnl: 150, status: 'Win', date: '2024-01-15 11:20', fees: 2.40, orderType: 'Limit', duration: '6h 40m', notes: '' },
    { id: 14, symbol: 'BTC/USD', type: 'Short', entry: 43200, exit: 43500, size: 0.15, pnl: -45, status: 'Loss', date: '2024-01-14 16:10', fees: 3.30, orderType: 'Market', duration: '1h 30m', notes: '' },
    { id: 15, symbol: 'SOL/USD', type: 'Long', entry: 48, exit: 55, size: 150, pnl: 1050, status: 'Win', date: '2024-01-13 07:00', fees: 8.90, orderType: 'Limit', duration: '24h 00m', notes: 'Multi-day hold - SOL pump' },
    { id: 16, symbol: 'LINK/USD', type: 'Long', entry: 14.50, exit: 15.20, size: 300, pnl: 210, status: 'Win', date: '2024-01-12 13:45', fees: 4.10, orderType: 'Limit', duration: '5h 20m', notes: '' },
    { id: 17, symbol: 'BTC/USD', type: 'Long', entry: 39800, exit: 41200, size: 0.6, pnl: 840, status: 'Win', date: '2024-01-11 08:30', fees: 11.30, orderType: 'Stop', duration: '10h 00m', notes: '' },
    { id: 18, symbol: 'ETH/USD', type: 'Long', entry: 2050, exit: 2000, size: 6, pnl: -300, status: 'Loss', date: '2024-01-10 15:00', fees: 9.80, orderType: 'Market', duration: '2h 10m', notes: 'Failed breakout attempt' },
    { id: 19, symbol: 'MATIC/USD', type: 'Short', entry: 0.90, exit: 0.88, size: 8000, pnl: 160, status: 'Win', date: '2024-01-09 10:30', fees: 5.60, orderType: 'Limit', duration: '7h 15m', notes: '' },
    { id: 20, symbol: 'BTC/USD', type: 'Long', entry: 38500, exit: 40000, size: 1.0, pnl: 1500, status: 'Win', date: '2024-01-08 05:00', fees: 18.50, orderType: 'Limit', duration: '18h 00m', notes: 'Largest win this month - perfect entry' },
    { id: 21, symbol: 'SOL/USD', type: 'Short', entry: 52, exit: 54, size: 120, pnl: -240, status: 'Loss', date: '2024-01-07 14:20', fees: 4.70, orderType: 'Market', duration: '3h 40m', notes: '' },
    { id: 22, symbol: 'ETH/USD', type: 'Long', entry: 2180, exit: 2300, size: 8, pnl: 960, status: 'Win', date: '2024-01-06 09:00', fees: 14.20, orderType: 'Limit', duration: '9h 30m', notes: '' },
    { id: 23, symbol: 'BNB/USD', type: 'Long', entry: 310, exit: 325, size: 10, pnl: 150, status: 'Win', date: '2024-01-05 11:45', fees: 5.00, orderType: 'Limit', duration: '6h 00m', notes: '' },
    { id: 24, symbol: 'BTC/USD', type: 'Short', entry: 42800, exit: 41500, size: 0.4, pnl: 520, status: 'Win', date: '2024-01-04 16:30', fees: 8.70, orderType: 'Stop', duration: '4h 45m', notes: 'Short on double top pattern' },
    { id: 25, symbol: 'XRP/USD', type: 'Long', entry: 0.52, exit: 0.58, size: 15000, pnl: 900, status: 'Win', date: '2024-01-03 07:15', fees: 6.30, orderType: 'Limit', duration: '14h 00m', notes: '' },
];

export default trades;
