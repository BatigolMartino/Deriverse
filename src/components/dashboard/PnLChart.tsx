import React from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { useApi } from '../../hooks/useApi';
import { fetchPnLHistory, type PnLDataPoint } from '../../lib/api';

export const PnLChart: React.FC = () => {
    const { data, loading } = useApi<PnLDataPoint[]>(fetchPnLHistory);

    return (
        <Card className="col-span-4 glass-card group overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                    <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors">Cumulative Performance</CardTitle>
                    <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-1">Equity Curve Analysis</p>
                </div>
                {!loading && data && (
                    <div className="text-right">
                        <div className="text-xl font-black italic text-foreground">${data[data.length - 1]?.pnl.toLocaleString()}</div>
                        <div className="text-[8px] uppercase font-bold text-green-500 tracking-tighter">Total Net PnL</div>
                    </div>
                )}
            </CardHeader>
            <CardContent className="pl-0 pb-0">
                <div className="h-[350px] w-full mt-4">
                    {loading ? (
                        <div className="w-full h-full flex items-center justify-center">
                            <div className="animate-pulse text-muted-foreground text-[10px] uppercase font-bold tracking-[0.3em]">Mapping historical data...</div>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} opacity={0.5} />
                                <XAxis
                                    dataKey="date"
                                    stroke="hsl(var(--border))"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fill: 'hsl(var(--muted-foreground))', fontWeight: 600, opacity: 0.7 }}
                                    dy={10}
                                />
                                <YAxis
                                    stroke="hsl(var(--border))"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value: number) => `$${value}`}
                                    tick={{ fill: 'hsl(var(--muted-foreground))', fontWeight: 600, opacity: 0.7 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'rgba(0,0,0,0.95)',
                                        borderRadius: '12px',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        backdropFilter: 'blur(10px)',
                                        boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                                    }}
                                    itemStyle={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}
                                    labelStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: '10px', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                    formatter={(value: number | undefined) => [`$${(value || 0).toLocaleString()}`, 'NET PNL']}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="pnl"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorPnL)"
                                    animationDuration={2000}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
