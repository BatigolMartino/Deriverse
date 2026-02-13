import React from 'react';
import { SummaryCards } from '../components/dashboard/SummaryCards';
import { PnLChart } from '../components/dashboard/PnLChart';
import { RecentTrades } from '../components/dashboard/RecentTrades';
import { TimePerformanceChart } from '../components/dashboard/TimePerformanceChart';
import { RiskMetricsPanel } from '../components/dashboard/RiskMetricsPanel';
import { DrawdownChart } from '../components/dashboard/DrawdownChart';
import { FeeAndOrderAnalysis } from '../components/dashboard/FeeAndOrderAnalysis';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { TiltWrapper } from '../components/ui/TiltWrapper';
import { useApi } from '../hooks/useApi';
import { fetchLongShortRatio, type LongShortItem } from '../lib/api';

const COLORS = ['#3b82f6', '#ef4444'];

export const DashboardPage: React.FC = () => {
    const { data: longShortData, loading: lsLoading } = useApi<LongShortItem[]>(fetchLongShortRatio);

    const longPercent = longShortData?.[0]?.value ?? 0;

    return (
        <div className="space-y-6 pb-20">
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-foreground via-foreground to-foreground/40 bg-clip-text text-transparent uppercase italic">
                        Trading Overview
                    </h1>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] font-bold">
                        Market Pulse & Portfolio Execution
                    </div>
                </div>
            </div>

            <SummaryCards />

            <RiskMetricsPanel />

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-full lg:col-span-4">
                    <TiltWrapper>
                        <PnLChart />
                    </TiltWrapper>
                </div>

                <div className="col-span-4 lg:col-span-3">
                    <TiltWrapper>
                        <Card className="h-full relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-foreground/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <CardHeader>
                                <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Long / Short Ratio</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="h-[250px] w-full relative">
                                    {lsLoading ? (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <div className="animate-pulse text-muted-foreground text-[10px] uppercase font-bold tracking-widest">Calculating sentiment...</div>
                                        </div>
                                    ) : (
                                        <>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={longShortData || []}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={65}
                                                        outerRadius={85}
                                                        paddingAngle={8}
                                                        dataKey="value"
                                                        stroke="none"
                                                    >
                                                        {(longShortData || []).map((_entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        contentStyle={{
                                                            backgroundColor: 'rgba(0,0,0,0.9)',
                                                            borderRadius: '12px',
                                                            border: '1px solid rgba(255,255,255,0.1)',
                                                            backdropFilter: 'blur(10px)',
                                                            fontSize: '12px',
                                                            fontWeight: 'bold'
                                                        }}
                                                        itemStyle={{ color: 'white' }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                                <div className="text-center">
                                                    <div className="text-3xl font-black italic">{longPercent}%</div>
                                                    <div className="text-[8px] uppercase tracking-widest text-muted-foreground font-black">Long Bias</div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="flex justify-center gap-8 mt-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
                                        <span className="text-[10px] font-black uppercase text-foreground/70">Longs</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
                                        <span className="text-[10px] font-black uppercase text-foreground/70">Shorts</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TiltWrapper>
                </div>

                <div className="col-span-full">
                    <TiltWrapper>
                        <DrawdownChart />
                    </TiltWrapper>
                </div>
            </div>

            <TiltWrapper>
                <FeeAndOrderAnalysis />
            </TiltWrapper>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-full lg:col-span-4">
                    <TiltWrapper>
                        <RecentTrades />
                    </TiltWrapper>
                </div>

                <div className="col-span-full lg:col-span-3">
                    <TiltWrapper>
                        <TimePerformanceChart />
                    </TiltWrapper>
                </div>
            </div>
        </div>
    );
};
