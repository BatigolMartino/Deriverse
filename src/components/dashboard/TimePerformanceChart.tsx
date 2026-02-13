import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useApi } from '../../hooks/useApi';
import { fetchTimePerformance, type TimePerformancePoint } from '../../lib/api';

export const TimePerformanceChart: React.FC = () => {
    const { data, loading } = useApi<TimePerformancePoint[]>(fetchTimePerformance);

    return (
        <Card className="col-span-4 lg:col-span-4">
            <CardHeader>
                <CardTitle>Hourly Performance (PnL)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[250px] w-full">
                    {loading ? (
                        <div className="w-full h-full flex items-center justify-center">
                            <div className="animate-pulse text-muted-foreground text-sm">Loading chart...</div>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data || []}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
                                <XAxis
                                    dataKey="time"
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value) => `$${value}`}
                                />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--card))',
                                        borderRadius: '8px',
                                        border: '1px solid hsl(var(--border))'
                                    }}
                                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                                    formatter={(value: number | undefined) => [`$${value ?? 0}`, 'PnL']}
                                    isAnimationActive={false}
                                />
                                <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                                    {(data || []).map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.pnl > 0 ? "hsl(var(--primary))" : "#ef4444"} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
