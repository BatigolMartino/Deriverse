import React from 'react';
import { Card } from '../ui/Card';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight, ArrowDownRight, DollarSign, Activity, Percent, Clock, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { TiltWrapper } from '../ui/TiltWrapper';
import { useApi } from '../../hooks/useApi';
import { fetchDashboardSummary, type DashboardSummary } from '../../lib/api';

interface MetricCardProps {
    title: string;
    value: string;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
    icon: LucideIcon;
    iconColor: string;
    loading?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, changeType, icon: Icon, iconColor, loading }) => {
    return (
        <TiltWrapper>
            <div className="h-full border border-white/5 bg-[#111111]/40 shadow-2xl group overflow-hidden relative rounded-xl p-6 backdrop-blur-xl">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <p className="text-sm font-medium text-muted-foreground">
                        {title}
                    </p>
                    <div className={cn("p-2 rounded-full bg-opacity-20 transition-transform group-hover:scale-110", iconColor.replace('text-', 'bg-'))}>
                        <Icon className={cn("h-4 w-4", iconColor)} />
                    </div>
                </div>

                <div className="mt-2 text-2xl font-bold">
                    {loading ? (
                        <div className="h-8 w-24 bg-white/5 animate-pulse rounded" />
                    ) : (
                        value
                    )}
                </div>

                {change && !loading && (
                    <p className={cn("text-xs flex items-center mt-1",
                        changeType === 'positive' ? "text-green-500" :
                            changeType === 'negative' ? "text-red-500" : "text-muted-foreground"
                    )}>
                        {changeType === 'positive' ? <ArrowUpRight className="w-3 h-3 mr-1" /> :
                            changeType === 'negative' ? <ArrowDownRight className="w-3 h-3 mr-1" /> : null}
                        {change}
                    </p>
                )}
            </div>
        </TiltWrapper>
    );
};

export const SummaryCards: React.FC = () => {
    const { data: summary, loading, error } = useApi<DashboardSummary>(fetchDashboardSummary);

    if (error) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="col-span-full border-red-500/20 bg-red-500/5 p-6 text-center">
                    <div className="flex items-center justify-center gap-2 text-red-400">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Failed to load summary — check correlation or connection</span>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
                title="Total PnL"
                value={summary?.totalPnl?.value || "$0.00"}
                change={summary?.totalPnl?.change}
                changeType={summary?.totalPnl?.changeType}
                icon={DollarSign}
                iconColor="text-emerald-500"
                loading={loading}
            />
            <MetricCard
                title="Win Rate"
                value={summary?.winRate?.value || "0.0%"}
                change={summary?.winRate?.change}
                changeType={summary?.winRate?.changeType}
                icon={Percent}
                iconColor="text-blue-500"
                loading={loading}
            />
            <MetricCard
                title="Total Volume"
                value={summary?.totalVolume?.value || "$0"}
                change={summary?.totalVolume?.change}
                changeType={summary?.totalVolume?.changeType}
                icon={Activity}
                iconColor="text-purple-500"
                loading={loading}
            />
            <MetricCard
                title="Avg Duration"
                value={summary?.avgDuration?.value || "0m"}
                change={summary?.avgDuration?.change}
                changeType={summary?.avgDuration?.changeType}
                icon={Clock}
                iconColor="text-orange-500"
                loading={loading}
            />
        </div>
    );
};
