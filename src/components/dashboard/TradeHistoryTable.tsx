import React, { useState, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { cn } from '../../lib/utils';
import { Search, Filter, ChevronLeft, ChevronRight, Trash2, Pencil } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { fetchTrades, deleteTrade, type Trade, type PaginationMeta } from '../../lib/api';
import { useToast } from '../../hooks/useToast';

interface TradeHistoryTableProps {
    onEdit?: (trade: Trade) => void;
    onDataChange?: () => void; // Trigger parent refresh if needed
}

export const TradeHistoryTable: React.FC<TradeHistoryTableProps> = ({ onEdit, onDataChange }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' } | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;
    const { showToast } = useToast();

    // Key to force re-fetch
    const [refreshKey, setRefreshKey] = useState(0);

    const fetchFn = useCallback(
        () => fetchTrades({
            search: searchTerm || undefined,
            sort: sortConfig?.key,
            order: sortConfig?.direction === 'descending' ? 'desc' : 'asc',
            page: currentPage,
            limit: pageSize,
        }),
        [searchTerm, sortConfig, currentPage]
    );

    const { data, loading } = useApi<{ data: Trade[]; meta: PaginationMeta }>(fetchFn, [searchTerm, sortConfig, currentPage, refreshKey]);

    const trades = data?.data || [];
    const meta = data?.meta;

    const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
        setCurrentPage(1);
    };

    const requestSort = (key: string) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this trade?')) return;
        try {
            await deleteTrade(id);
            showToast('Trade deleted successfully', 'success');
            setRefreshKey(k => k + 1);
            if (onDataChange) onDataChange();
        } catch {
            showToast('Failed to delete trade', 'error');
        }
    };

    return (
        <Card className="w-full">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Trade Journal & History</CardTitle>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Filter trades..."
                            className="pl-9 pr-4 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                            value={searchTerm}
                            onChange={handleSearch}
                        />
                    </div>
                    <button className="p-2 border border-input rounded-lg hover:bg-accent transition-colors" title="Filter trades" aria-label="Filter trades">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                    </button>
                    {/* Expose refetch method to parent if needed via ref, or just rely on prop triggers */}
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-3">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-12 bg-muted/20 rounded-lg animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left border-collapse">
                                <thead className="text-muted-foreground font-medium border-b border-border/50 bg-muted/20">
                                    <tr>
                                        <th className="py-3 px-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('date')}>Date</th>
                                        <th className="py-3 px-4 cursor-pointer" onClick={() => requestSort('symbol')}>Symbol</th>
                                        <th className="py-3 px-4 cursor-pointer" onClick={() => requestSort('type')}>Type</th>
                                        <th className="py-3 px-4">Entry</th>
                                        <th className="py-3 px-4">Exit</th>
                                        <th className="py-3 px-4">Size</th>
                                        <th className="py-3 px-4 cursor-pointer" onClick={() => requestSort('pnl')}>PnL</th>
                                        <th className="py-3 px-4 text-center">Status</th>
                                        <th className="py-3 px-4 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {trades.map((trade) => (
                                        <tr key={trade.id} className="border-b border-border/10 hover:bg-muted/20 transition-colors group">
                                            <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{trade.date}</td>
                                            <td className="py-3 px-4 font-semibold text-foreground">{trade.symbol}</td>
                                            <td className={cn("py-3 px-4 font-medium", trade.type === 'Long' ? 'text-green-500' : 'text-red-500')}>
                                                {trade.type}
                                            </td>
                                            <td className="py-3 px-4">${trade.entry.toLocaleString()}</td>
                                            <td className="py-3 px-4">${trade.exit.toLocaleString()}</td>
                                            <td className="py-3 px-4">{trade.size}</td>
                                            <td className={cn("py-3 px-4 font-bold", trade.pnl > 0 ? 'text-green-500' : 'text-red-500')}>
                                                {trade.pnl > 0 ? '+' : ''}{trade.pnl.toLocaleString()}
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <span className={cn(
                                                    "px-2.5 py-1 rounded-full text-xs font-semibold",
                                                    trade.status === 'Win' ? "bg-green-500/10 text-green-500" :
                                                        trade.status === 'Loss' ? "bg-red-500/10 text-red-500" : "bg-yellow-500/10 text-yellow-500"
                                                )}>
                                                    {trade.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => onEdit?.(trade)}
                                                        className="p-1.5 hover:bg-blue-500/20 text-blue-500 rounded-md transition-colors"
                                                        title="Edit Trade"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(trade.id)}
                                                        className="p-1.5 hover:bg-red-500/20 text-red-500 rounded-md transition-colors"
                                                        title="Delete Trade"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {meta && meta.totalPages > 1 && (
                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
                                <div className="text-sm text-muted-foreground">
                                    Displaying {((meta.page - 1) * meta.limit) + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total} trades
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={meta.page <= 1}
                                        className="p-2 rounded-lg border border-input hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50"
                                        aria-label="Previous page"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <span className="text-sm font-medium px-2">Page {meta.page}</span>
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(meta.totalPages || 1, p + 1))}
                                        disabled={meta.page >= (meta.totalPages || 1)}
                                        className="p-2 rounded-lg border border-input hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50"
                                        aria-label="Next page"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    );
};
