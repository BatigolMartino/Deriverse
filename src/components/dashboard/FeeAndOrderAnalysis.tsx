import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { useApi } from '../../hooks/useApi';
import { fetchFees, type FeesData } from '../../lib/api';

const CHART_COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'];

export const FeeAndOrderAnalysis: React.FC = () => {
    const { data, loading } = useApi<FeesData>(fetchFees);

    if (loading) {
        return (
            <div className="grid gap-6 md:grid-cols-2">
                <Card><CardContent className="h-[380px] flex items-center justify-center"><div className="animate-pulse text-muted-foreground text-sm">Loading...</div></CardContent></Card>
                <Card><CardContent className="h-[380px] flex items-center justify-center"><div className="animate-pulse text-muted-foreground text-sm">Loading...</div></CardContent></Card>
            </div>
        );
    }

    const feeData = (data?.feeComposition || []).map((item, i) => ({ ...item, color: CHART_COLORS[i] || CHART_COLORS[0] }));
    const orderTypeData = data?.orderTypePerformance || [];
    const totalFees = data?.totalFees || 0;

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card className="group overflow-hidden relative">
                <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">Fee Composition</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={feeData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    dataKey="value"
                                >
                                    {feeData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                                />
                                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: '900', letterSpacing: '0.1em' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-8">
                            <div className="text-center">
                                <div className="text-3xl font-black italic text-foreground tracking-tighter">${totalFees >= 1000 ? `${(totalFees / 1000).toFixed(0)}k` : totalFees}</div>
                                <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Total Fees</div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="group overflow-hidden relative">
                <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">Order Type Performance</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={orderTypeData} layout="vertical" margin={{ left: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-muted" opacity={0.3} />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10, fontWeight: 900, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', backdropFilter: 'blur(10px)', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.2 }}
                                />
                                <Legend wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: '900', letterSpacing: '0.1em', paddingTop: '20px' }} />
                                <Bar dataKey="pnl" name="Total PnL ($)" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={16} />
                                <Bar dataKey="winRate" name="Win Rate (%)" fill="hsl(var(--chart-4))" radius={[0, 4, 4, 0]} barSize={16} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
