import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useApi } from '../../hooks/useApi';
import { fetchStreaks, type StreakData } from '../../lib/api';
import { Flame, Trophy, Skull, TrendingUp } from 'lucide-react';
import { cn } from '../../lib/utils';

export const StreakTracker: React.FC = () => {
    const { data: streakData, loading } = useApi<StreakData>(fetchStreaks);

    if (loading) return <div className="h-[200px] w-full bg-muted/10 animate-pulse rounded-xl" />;
    if (!streakData) return null;

    return (
        <Card className="h-full group relative overflow-hidden">
            <div className="scanning-line" />
            <CardHeader className="pb-2 relative z-10">
                <CardTitle className="block-title group-hover:text-foreground flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
                    Performance Streaks
                </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-muted/20 border border-border group-hover:border-primary/20 flex flex-col items-center justify-center text-center transition-all hover:bg-muted/30">
                        <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Current Streak</div>
                        <div className={cn(
                            "text-3xl font-black italic flex items-center gap-2 glow-text",
                            streakData.currentStreak.type === 'Win' ? "text-green-500" : "text-red-500"
                        )}>
                            {streakData.currentStreak.count}
                            {streakData.currentStreak.type === 'Win' ? <Trophy className="w-6 h-6" /> : <Skull className="w-6 h-6" />}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1 uppercase font-black tracking-widest opacity-60">{streakData.currentStreak.type} Streak</div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/10 border border-border group-hover:bg-muted/20 transition-all hover:border-primary/20">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Best Win Streak</span>
                                <span className="text-lg font-black italic text-green-500 tracking-tight">{streakData.longestWin} Trades</span>
                            </div>
                            <TrendingUp className="w-5 h-5 text-green-500 opacity-50" />
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/10 border border-border group-hover:bg-muted/20 transition-all hover:border-primary/20">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Max Loss Streak</span>
                                <span className="text-lg font-black italic text-red-500 tracking-tight">{streakData.longestLoss} Trades</span>
                            </div>
                            <TrendingUp className="w-5 h-5 text-red-500 opacity-50 rotate-180" />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 mt-6 pt-6 border-t border-border/50">
                    <div className="flex-1 text-center">
                        <div className="text-2xl font-black italic text-foreground tracking-tighter glow-text">{streakData.totalWins}</div>
                        <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Total Wins</div>
                    </div>
                    <div className="w-px h-10 bg-border/50" />
                    <div className="flex-1 text-center">
                        <div className="text-2xl font-black italic text-foreground tracking-tighter glow-text">{streakData.totalLosses}</div>
                        <div className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Total Losses</div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
