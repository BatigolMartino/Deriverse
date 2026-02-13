import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '../lib/utils';
import { useApi } from '../hooks/useApi';
import { fetchPortfolio, type PortfolioData } from '../lib/api';
import { TiltWrapper } from '../components/ui/TiltWrapper';
import { TrendingUp, TrendingDown, Target, Shield, Zap, Info } from 'lucide-react';

export const PortfolioPage: React.FC = () => {
    const { data, loading } = useApi<PortfolioData>(fetchPortfolio);

    if (loading) {
        return (
            <div className="space-y-6 pb-20">
                <div className="h-12 w-64 bg-muted animate-pulse rounded-2xl" />
                <div className="grid gap-6 md:grid-cols-2">
                    <Card className="h-[450px] animate-pulse rounded-3xl" />
                    <Card className="h-[450px] animate-pulse rounded-3xl" />
                </div>
            </div>
        );
    }

    if (!data) return null;

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-foreground via-foreground to-foreground/40 bg-clip-text text-transparent uppercase italic">
                    Allocation Matrix
                </h1>
                <p className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] font-bold">Risk Distribution & Asset Integrity</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <TiltWrapper>
                    <Card className="h-full group overflow-hidden relative">
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />
                        <CardHeader>
                            <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-2">
                                <Target className="w-4 h-4 text-purple-500" />
                                Asset Distribution
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[320px] w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.allocation}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={85}
                                            outerRadius={120}
                                            paddingAngle={8}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {data.allocation.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} className="hover:opacity-80 transition-opacity outline-none" />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '16px',
                                                backgroundColor: 'rgba(0,0,0,0.95)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                backdropFilter: 'blur(10px)',
                                                fontSize: '11px',
                                                fontWeight: 'bold',
                                                boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                                            }}
                                            itemStyle={{ color: 'white' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] font-black">Holdings</span>
                                    <span className="text-2xl font-black italic text-foreground tracking-tighter">{data.holdings.length} Assets</span>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3 mt-6">
                                {data.allocation.map((item) => (
                                    <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-border group-hover:border-primary/20 transition-all">
                                        <div className="flex items-center gap-3">
                                            { /* Dynamic background color handled via motion to avoid inline style warnings */}
                                            <motion.div
                                                animate={{ backgroundColor: item.color }}
                                                className="w-2 h-2 rounded-full"
                                            />
                                            <span className="text-[10px] font-black text-foreground/70 uppercase tracking-widest">{item.name}</span>
                                        </div>
                                        <span className="text-xs font-black italic text-foreground">{item.value}%</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TiltWrapper>

                <div className="space-y-6">
                    <TiltWrapper>
                        <Card className="group relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 blur-[80px] -mr-16 -mt-16" />
                            <CardHeader>
                                <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-2">
                                    <Shield className="w-4 h-4 text-green-500" />
                                    Portfolio Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="p-6 bg-muted/20 rounded-3xl border border-border relative group/value overflow-hidden">
                                    <div className="absolute inset-0 bg-gradient-to-br from-foreground/[0.02] to-transparent opacity-0 group-hover/value:opacity-100 transition-opacity" />
                                    <div className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-2">Aggregate Value (USD)</div>
                                    <div className="text-4xl font-black italic tracking-tighter text-foreground">${data.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                                    <div className={cn(
                                        "text-xs font-black uppercase mt-3 flex items-center gap-2 tracking-widest",
                                        data.dailyChange >= 0 ? 'text-green-500' : 'text-red-500'
                                    )}>
                                        {data.dailyChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                        {data.dailyChange >= 0 ? '+' : ''}${data.dailyChange.toLocaleString()} ({data.dailyChangePercent}%)
                                        <span className="text-muted-foreground/40 text-[9px] font-bold">PERIOD: 24H</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-5 bg-muted/20 border border-border rounded-2xl group-hover:bg-muted/30 transition-all">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Zap className="w-3 h-3 text-yellow-500" />
                                            <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Used Margin</span>
                                        </div>
                                        <div className="text-xl font-black italic text-foreground/90">${data.usedMargin.toLocaleString()}</div>
                                    </div>
                                    <div className="p-5 bg-muted/20 border border-border rounded-2xl group-hover:bg-muted/30 transition-all">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Info className="w-3 h-3 text-blue-500" />
                                            <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Free Collat.</span>
                                        </div>
                                        <div className="text-xl font-black italic text-foreground/90">${data.freeCollateral.toLocaleString()}</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TiltWrapper>

                    <Card className="bg-muted/5 rounded-3xl p-6 border-dashed">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-muted/20 flex items-center justify-center border border-border">
                                <Shield className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-xs font-black uppercase tracking-widest text-foreground/90">Institutional Custody</h4>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Your assets are secured across multi-sig environments with real-time audit logs.</p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            <Card className="group overflow-hidden relative">
                <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/10 to-transparent" />
                <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">Digital Ledger</CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-separate border-spacing-x-4 border-spacing-y-2">
                            <thead>
                                <tr className="text-[10px] text-muted-foreground/30 uppercase tracking-[0.3em] font-black">
                                    <th className="pb-4 px-4">Asset Matrix</th>
                                    <th className="pb-4 px-4 text-right">Balance</th>
                                    <th className="pb-4 px-4 text-right">Unit Price</th>
                                    <th className="pb-4 px-4 text-right">Valuation (USD)</th>
                                    <th className="pb-4 px-4 text-right">Volatility (24h)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.holdings.map((asset) => (
                                    <tr key={asset.symbol} className="group/row hover:bg-muted/10 transition-all cursor-crosshair">
                                        <td className="py-4 px-4 rounded-l-2xl">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-muted/20 border border-border flex items-center justify-center text-xs font-black italic text-blue-400 shadow-xl group-hover/row:scale-110 transition-transform">
                                                    {asset.symbol.slice(0, 2)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-black italic text-foreground tracking-tight">{asset.symbol}</span>
                                                    <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">{asset.name}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-right font-mono font-bold text-foreground/80">{asset.amount}</td>
                                        <td className="py-4 px-4 text-right font-mono text-foreground/50">${asset.price.toLocaleString()}</td>
                                        <td className="py-4 px-4 text-right rounded-r-2xl font-black italic text-foreground group-hover/row:text-blue-400 transition-colors">
                                            <div className="flex flex-col items-end">
                                                <span>${asset.value.toLocaleString()}</span>
                                                <span className="text-[8px] text-blue-500/40 uppercase tracking-tighter">Settled Value</span>
                                            </div>
                                        </td>
                                        <td className={cn(
                                            "py-4 px-4 text-right rounded-r-2xl font-black",
                                            asset.change.startsWith('+') ? 'text-green-500' : asset.change.startsWith('-') ? 'text-red-500' : 'text-muted-foreground'
                                        )}>
                                            <div className="flex items-center justify-end gap-2">
                                                {asset.change}
                                                <div className={cn(
                                                    "w-1 h-4 rounded-full",
                                                    asset.change.startsWith('+') ? 'bg-green-500/20' : 'bg-red-500/20'
                                                )} />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
