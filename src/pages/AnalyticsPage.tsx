import React from 'react';
import { FeeAndOrderAnalysis } from '../components/dashboard/FeeAndOrderAnalysis';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useApi } from '../hooks/useApi';
import { fetchSymbolPerformance, type SymbolPerf } from '../lib/api';
import { RiskScoreGauge } from '../components/dashboard/RiskScoreGauge';
import { StreakTracker } from '../components/dashboard/StreakTracker';
import { AIInsights } from '../components/dashboard/AIInsights';
import { AnalyticsCalendar } from '../components/dashboard/AnalyticsCalendar';
import { CorrelationMatrix } from '../components/dashboard/CorrelationMatrix';
import { TiltWrapper } from '../components/ui/TiltWrapper';

export const AnalyticsPage: React.FC = () => {
    const { data: symbolData, loading } = useApi<SymbolPerf[]>(fetchSymbolPerformance);

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 py-8 border-b border-border/50 relative overflow-hidden group">
                <div className="flex flex-col gap-1 relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="h-px w-8 bg-primary/50" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary animate-pulse">System Live</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-gradient-to-br from-foreground via-foreground to-foreground/20 bg-clip-text text-transparent uppercase italic glow-text">
                        Terminal<span className="text-primary not-italic">.</span>Analytics
                    </h1>
                    <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold flex items-center gap-2">
                        Deep performance metrics <span className="w-1 h-1 rounded-full bg-muted-foreground/30" /> behavioral analysis
                    </p>
                </div>

                <div className="flex gap-8 relative z-10">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Server Latency</span>
                        <span className="text-xl font-black italic text-foreground tracking-tighter">14ms</span>
                    </div>
                    <div className="flex flex-col items-end border-l border-border/50 pl-8">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Processing Core</span>
                        <span className="text-xl font-black italic text-green-500 tracking-tighter">AI-GEN v2.4</span>
                    </div>
                </div>

                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    <TiltWrapper>
                        <RiskScoreGauge />
                    </TiltWrapper>
                </div>
                <div className="lg:col-span-2 space-y-6">
                    <TiltWrapper>
                        <StreakTracker />
                    </TiltWrapper>
                    <TiltWrapper>
                        <AnalyticsCalendar />
                    </TiltWrapper>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <TiltWrapper>
                    <AIInsights />
                </TiltWrapper>
                <TiltWrapper>
                    <CorrelationMatrix />
                </TiltWrapper>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <div className="col-span-full">
                    <TiltWrapper>
                        <FeeAndOrderAnalysis />
                    </TiltWrapper>
                </div>

                <div className="col-span-full">
                    <TiltWrapper>
                        <Card className="group overflow-hidden relative">
                            <div className="scanning-line" />
                            <CardHeader className="relative z-10">
                                <CardTitle className="block-title group-hover:text-foreground">Performance by Symbol</CardTitle>
                            </CardHeader>
                            <CardContent className="relative z-10">
                                <div className="h-[350px] w-full">
                                    {loading ? (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                                <div className="text-muted-foreground text-[10px] uppercase font-black tracking-widest animate-pulse">Decrypting market patterns...</div>
                                            </div>
                                        </div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={symbolData || []} layout="vertical" margin={{ left: 20, right: 20 }}>
                                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" opacity={0.2} />
                                                <XAxis type="number" hide />
                                                <YAxis
                                                    dataKey="symbol"
                                                    type="category"
                                                    width={100}
                                                    tick={{ fontSize: 10, fill: 'hsl(var(--foreground))', fontWeight: 900, textAnchor: 'end' }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                />
                                                <Tooltip
                                                    contentStyle={{
                                                        borderRadius: '16px',
                                                        backgroundColor: 'hsl(var(--card))',
                                                        border: '1px solid hsl(var(--border))',
                                                        backdropFilter: 'blur(16px)',
                                                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                                                    }}
                                                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.15 }}
                                                    formatter={(value: number | undefined) => [`$${(value || 0).toLocaleString()}`, 'PnL']}
                                                />
                                                <Bar dataKey="pnl" fill="url(#pnlGradient)" radius={[0, 6, 6, 0]} barSize={24} animationDuration={1500} animationEasing="ease-out">
                                                    <defs>
                                                        <linearGradient id="pnlGradient" x1="0" y1="0" x2="1" y2="0">
                                                            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                                                            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={1} />
                                                        </linearGradient>
                                                    </defs>
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TiltWrapper>
                </div>
            </div>
        </div>
    );
};
