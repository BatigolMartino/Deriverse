import React, { useState, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { cn } from '../../lib/utils';
import { Search, Filter, MessageSquare, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import { fetchTrades, type Trade, type PaginationMeta } from '../../lib/api';

export const TradeHistoryTable: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'ascending' | 'descending' } | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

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

    const { data, loading } = useApi<{ data: Trade[]; meta: PaginationMeta }>(fetchFn, [searchTerm, sortConfig, currentPage]);

    const trades = data?.data || [];
    const meta = data?.meta;

    const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
        setCurrentPage(1); // Reset to first page on search
    };

    const requestSort = (key: string) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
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
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-3">
                        {[...Array(7)].map((_, i) => (
                            <div key={i} className="h-10 bg-muted/20 rounded animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-muted-foreground font-medium border-b border-border/50 bg-muted/20">
                                    <tr>
                                        <th className="py-3 px-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('date')}>
                                            <div className="flex items-center gap-1">Date {sortConfig?.key === 'date' && (sortConfig.direction === 'ascending' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}</div>
                                        </th>
                                        <th className="py-3 px-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('symbol')}>
                                            <div className="flex items-center gap-1">Symbol {sortConfig?.key === 'symbol' && (sortConfig.direction === 'ascending' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}</div>
                                        </th>
                                        <th className="py-3 px-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('type')}>
                                            <div className="flex items-center gap-1">Type {sortConfig?.key === 'type' && (sortConfig.direction === 'ascending' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}</div>
                                        </th>
                                        <th className="py-3 px-4">Entry</th>
                                        <th className="py-3 px-4">Exit</th>
                                        <th className="py-3 px-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => requestSort('pnl')}>
                                            <div className="flex items-center gap-1">PnL {sortConfig?.key === 'pnl' && (sortConfig.direction === 'ascending' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}</div>
                                        </th>
                                        <th className="py-3 px-4 text-center">Status</th>
                                        <th className="py-3 px-4 text-center">Notes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {trades.map((trade) => (
                                        <tr key={trade.id} className="border-b border-border/10 hover:bg-muted/20 transition-colors group">
                                            <td className="py-3 px-4 text-muted-foreground">{trade.date}</td>
                                            <td className="py-3 px-4 font-semibold text-foreground">{trade.symbol}</td>
                                            <td className={cn("py-3 px-4 font-medium", trade.type === 'Long' ? 'text-green-500' : 'text-red-500')}>
                                                {trade.type}
                                            </td>
                                            <td className="py-3 px-4">${trade.entry.toLocaleString()}</td>
                                            <td className="py-3 px-4">${trade.exit.toLocaleString()}</td>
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
                                                {trade.notes ? (
                                                    <div className="group/note relative inline-block">
                                                        <MessageSquare className="w-4 h-4 text-primary cursor-pointer" />
                                                        <div className="absolute right-full top-0 mr-2 w-48 p-2 bg-popover border border-border rounded-md shadow-md text-xs text-popover-foreground invisible group-hover/note:visible z-50">
                                                            {trade.notes}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <button className="opacity-0 group-hover:opacity-50 hover:!opacity-100 transition-opacity" title="Add note" aria-label="Add note">
                                                        <MessageSquare className="w-4 h-4 text-muted-foreground" />
                                                    </button>
                                                )}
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
                                    Showing {((meta.page - 1) * meta.limit) + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total} trades
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={meta.page <= 1}
                                        className="p-2 rounded-lg border border-input hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                        title="Previous Page"
                                        aria-label="Previous Page"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <span className="text-sm font-medium px-3">
                                        Page {meta.page} of {meta.totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(meta.totalPages, p + 1))}
                                        disabled={meta.page >= meta.totalPages}
                                        className="p-2 rounded-lg border border-input hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                        title="Next Page"
                                        aria-label="Next Page"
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
