import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { cn } from '../../lib/utils';
import { useApi } from '../../hooks/useApi';
import { fetchRecentTrades, type RecentTrade } from '../../lib/api';
import { ExternalLink, ArrowRight } from 'lucide-react';

export const RecentTrades: React.FC = () => {
    const { data: trades, loading } = useApi<RecentTrade[]>(fetchRecentTrades);

    return (
        <Card className="col-span-full border-white/5 bg-[#0a0a0a]/40 backdrop-blur-xl group overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[100px] -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-colors" />
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground group-hover:text-white transition-colors">Execution Feed</CardTitle>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-1">Live Order Flow</p>
                </div>
                <button className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all flex items-center gap-2 group/btn">
                    View Journal <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                </button>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="overflow-x-auto -mx-2">
                        <table className="w-full text-sm text-left border-separate border-spacing-y-2">
                            <thead>
                                <tr className="text-[10px] text-muted-foreground/40 uppercase tracking-[0.2em]">
                                    <th className="pb-2 px-4">Market / Time</th>
                                    <th className="pb-2 px-4">Type</th>
                                    <th className="pb-2 px-4 text-right">Execution</th>
                                    <th className="pb-2 px-4 text-right">Result</th>
                                    <th className="pb-2 px-4 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(trades || []).map((trade) => (
                                    <tr key={trade.id} className="group/row bg-white/[0.02] hover:bg-white/[0.05] transition-all cursor-pointer">
                                        <td className="py-3 px-4 rounded-l-xl">
                                            <div className="flex flex-col">
                                                <span className="font-black italic text-white group-hover:text-blue-400 transition-colors">{trade.symbol}</span>
                                                <span className="text-[10px] text-muted-foreground font-mono">{trade.date}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className={cn(
                                                "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border",
                                                trade.type === 'Long' ? 'text-green-500 border-green-500/20 bg-green-500/5' : 'text-red-500 border-red-500/20 bg-red-500/5'
                                            )}>
                                                {trade.type}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-white/80">${trade.entry.toLocaleString()}</span>
                                                <span className="text-[9px] text-muted-foreground uppercase font-black">Entry Price</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-right font-mono">
                                            <div className="flex flex-col">
                                                <span className={cn("font-black", trade.pnl > 0 ? 'text-green-500' : 'text-red-500')}>
                                                    {trade.pnl > 0 ? '+' : ''}{trade.pnl.toLocaleString()}
                                                </span>
                                                <span className="text-[9px] text-muted-foreground uppercase font-black tracking-tighter">Net USD</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 rounded-r-xl text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <span className={cn(
                                                    "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] shadow-lg",
                                                    trade.status === 'Win' ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30"
                                                )}>
                                                    {trade.status}
                                                </span>
                                                <ExternalLink className="w-3 h-3 text-white/10 group-hover/row:text-white/40 transition-colors" />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
