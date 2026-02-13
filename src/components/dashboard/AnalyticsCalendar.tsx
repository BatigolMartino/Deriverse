import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useApi } from '../../hooks/useApi';
import { fetchCalendar, type CalendarDay } from '../../lib/api';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

export const AnalyticsCalendar: React.FC = () => {
    const { data: calendarData, loading } = useApi<CalendarDay[]>(fetchCalendar);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    if (loading) return <div className="h-[300px] w-full bg-muted/10 animate-pulse rounded-xl" />;
    if (!calendarData) return null;

    const getIntensity = (pnl: number) => {
        if (pnl === 0) return "bg-muted/10 opacity-30";
        if (pnl >= 2000) return "bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.4)] ring-1 ring-green-500/20";
        if (pnl >= 1000) return "bg-green-500/80";
        if (pnl > 0) return "bg-green-500/40";
        if (pnl <= -2000) return "bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] ring-1 ring-red-500/20";
        if (pnl <= -1000) return "bg-red-500/80";
        if (pnl < 0) return "bg-red-500/40";
        return "bg-muted/10";
    };

    return (
        <Card className="h-full group relative overflow-hidden">
            <div className="scanning-line" />
            <CardHeader className="flex flex-row items-center justify-between pb-6 relative z-10">
                <CardTitle className="block-title group-hover:text-foreground flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-primary" />
                    PnL Calendar
                </CardTitle>
                <div className="flex items-center gap-3">
                    <button className="p-1.5 hover:bg-muted rounded-lg border border-border transition-all hover:scale-105 active:scale-95" title="Previous Month" aria-label="Previous Month"><ChevronLeft className="w-3.5 h-3.5" /></button>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] px-2 text-foreground/80">Feb 2026</span>
                    <button className="p-1.5 hover:bg-muted rounded-lg border border-border transition-all hover:scale-105 active:scale-95" title="Next Month" aria-label="Next Month"><ChevronRight className="w-3.5 h-3.5" /></button>
                </div>
            </CardHeader>
            <CardContent className="relative z-10">
                <div className="flex flex-col gap-3">
                    <div className="grid grid-cols-7 gap-1.5 px-1">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                            <div key={i} className="text-[9px] text-muted-foreground/40 font-black text-center uppercase tracking-widest">{day}</div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5" onMouseLeave={() => setHoveredIndex(null)}>
                        {calendarData.map((day, idx) => (
                            <div
                                key={idx}
                                className="relative"
                                onMouseEnter={() => setHoveredIndex(idx)}
                            >
                                <div
                                    className={cn(
                                        "aspect-square rounded-[3px] transition-all cursor-crosshair shadow-sm border border-border/10",
                                        getIntensity(day.pnl),
                                        hoveredIndex === idx && "scale-110 z-20 ring-2 ring-foreground/20"
                                    )}
                                />
                                <AnimatePresence>
                                    {hoveredIndex === idx && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.9 }}
                                            transition={{ duration: 0.1 }}
                                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 p-3 bg-popover/95 border border-border rounded-xl text-[10px] text-popover-foreground z-[100] whitespace-nowrap shadow-2xl backdrop-blur-md pointer-events-none"
                                        >
                                            <div className="flex flex-col gap-1.5 min-w-[130px]">
                                                <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5">
                                                    <span className="font-black uppercase tracking-widest text-[8px] text-primary">{day.date}</span>
                                                    <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-muted/50 text-foreground">{day.trades} TRADES</span>
                                                </div>
                                                <div className={cn("text-sm font-black italic tracking-tighter flex items-center gap-2", day.pnl >= 0 ? "text-green-500" : "text-red-500")}>
                                                    <span className="text-[10px] opacity-60 not-italic uppercase font-bold">{day.pnl >= 0 ? 'PnL+' : 'PnL-'}</span>
                                                    ${Math.abs(day.pnl).toLocaleString()}
                                                </div>
                                                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground/50">Performance metrics verified</div>
                                            </div>
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-8 border-transparent border-t-popover/95" />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/30">
                        <span className="text-[8px] text-muted-foreground/40 font-black uppercase tracking-[0.2em]">Activity Map</span>
                        <div className="flex items-center gap-4">
                            <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Loss</span>
                            <div className="flex gap-1">
                                <div className="w-5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]" />
                                <div className="w-5 h-1.5 rounded-full bg-red-800/40" />
                                <div className="w-5 h-1.5 rounded-full bg-muted/10" />
                                <div className="w-5 h-1.5 rounded-full bg-green-800/40" />
                                <div className="w-5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]" />
                            </div>
                            <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest text-right">Gain</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
