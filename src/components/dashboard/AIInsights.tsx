import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useApi } from '../../hooks/useApi';
import { fetchAIInsights, type AIInsight } from '../../lib/api';
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

export const AIInsights: React.FC = () => {
    const { data: insights, loading } = useApi<AIInsight[]>(fetchAIInsights);

    if (loading) return <div className="h-[400px] w-full bg-muted/10 animate-pulse rounded-xl" />;
    if (!insights) return null;

    const getIcon = (type: string) => {
        switch (type) {
            case 'strength': return <TrendingUp className="w-4 h-4 text-green-500" />;
            case 'warning': return <AlertTriangle className="w-4 h-4 text-red-500" />;
            case 'tip': return <Lightbulb className="w-4 h-4 text-blue-500" />;
            default: return <ChevronRight className="w-4 h-4" />;
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high': return "bg-red-500/10 text-red-500 border-red-500/20";
            case 'medium': return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
            case 'low': return "bg-blue-500/10 text-blue-500 border-blue-500/20";
            default: return "bg-muted text-foreground border-border";
        }
    };

    return (
        <Card className="h-full group relative overflow-hidden">
            <div className="scanning-line" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
                <CardTitle className="block-title group-hover:text-foreground flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    AI Trading Insights
                </CardTitle>
                <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-bold border border-purple-500/30 uppercase tracking-tighter">Beta</span>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
                {insights.map((insight) => (
                    <div key={insight.id} className="group/item relative p-4 rounded-xl bg-muted/20 border border-border hover:bg-muted/30 transition-all cursor-pointer">
                        <div className="flex items-start gap-4">
                            <div className="mt-1">{getIcon(insight.type)}</div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                    <h4 className="text-sm font-black italic text-foreground group-hover/item:text-purple-400 transition-colors uppercase tracking-tight">{insight.title}</h4>
                                    <span className={cn("text-[8px] uppercase px-1.5 py-0.5 rounded border font-black", getPriorityColor(insight.priority))}>
                                        {insight.priority}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    {insight.description}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}

                <button className="w-full py-3 rounded-xl border border-dashed border-border text-[10px] text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all uppercase tracking-[0.2em] font-black italic mt-2">
                    Generate New Insights
                </button>
            </CardContent>
        </Card>
    );
};
