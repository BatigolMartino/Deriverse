import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Activity, TrendingDown, Target, Scale, Zap, Award } from 'lucide-react';
import { cn } from '../../lib/utils';
import { TiltWrapper } from '../ui/TiltWrapper';
import { useApi } from '../../hooks/useApi';
import { fetchRiskMetrics, type RiskMetrics } from '../../lib/api';

interface RiskMetricProps {
    label: string;
    value: string;
    description?: string;
    icon: React.ComponentType<{ className?: string }>;
    trend?: 'good' | 'bad' | 'neutral';
}

const RiskMetric: React.FC<RiskMetricProps> = ({ label, value, description, icon: Icon, trend }) => (
    <TiltWrapper>
        <div className="flex flex-col h-full p-4 rounded-xl bg-card border border-border/50 transition-all hover:bg-accent/10 shadow-lg group">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">{label}</span>
                <div className={cn("p-1.5 rounded-lg bg-background/50 transition-transform group-hover:scale-110",
                    trend === 'good' ? 'text-green-500' :
                        trend === 'bad' ? 'text-red-500' : 'text-blue-500'
                )}>
                    <Icon className="w-4 h-4" />
                </div>
            </div>
            <div className="text-2xl font-bold tracking-tight">{value}</div>
            {description && (
                <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
        </div>
    </TiltWrapper>
);

const SkeletonMetric: React.FC = () => (
    <div className="flex flex-col h-full p-4 rounded-xl bg-card border border-border/50 animate-pulse">
        <div className="flex items-center justify-between mb-2">
            <div className="h-4 w-20 bg-muted/30 rounded" />
            <div className="h-7 w-7 bg-muted/20 rounded-lg" />
        </div>
        <div className="h-7 w-16 bg-muted/30 rounded mb-1" />
        <div className="h-3 w-28 bg-muted/20 rounded" />
    </div>
);

const iconMap = {
    profitFactor: Scale,
    sharpeRatio: Award,
    maxDrawdown: TrendingDown,
    expectancy: Target,
    avgWin: Zap,
    avgLoss: TrendingDown,
    largestWin: Award,
    largestLoss: TrendingDown,
};

const labelMap: Record<string, string> = {
    profitFactor: 'Profit Factor',
    sharpeRatio: 'Sharpe Ratio',
    maxDrawdown: 'Max Drawdown',
    expectancy: 'Expectancy',
    avgWin: 'Avg Win',
    avgLoss: 'Avg Loss',
    largestWin: 'Largest Win',
    largestLoss: 'Largest Loss',
};

export const RiskMetricsPanel: React.FC = () => {
    const { data, loading } = useApi<RiskMetrics>(fetchRiskMetrics);

    return (
        <Card className="col-span-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    Advanced Risk Metrics
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {loading ? (
                        [...Array(8)].map((_, i) => <SkeletonMetric key={i} />)
                    ) : data ? (
                        (Object.keys(iconMap) as Array<keyof typeof iconMap>).map((key) => (
                            <RiskMetric
                                key={key}
                                label={labelMap[key]}
                                value={data[key].value}
                                description={data[key].description}
                                icon={iconMap[key]}
                                trend={data[key].trend}
                            />
                        ))
                    ) : null}
                </div>
            </CardContent>
        </Card>
    );
};
