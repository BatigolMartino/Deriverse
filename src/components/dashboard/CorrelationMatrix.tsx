import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useApi } from '../../hooks/useApi';
import { fetchCorrelation, type CorrelationData } from '../../lib/api';
import { Link2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export const CorrelationMatrix: React.FC = () => {
    const { data, loading } = useApi<CorrelationData>(fetchCorrelation);
    const [hoveredCell, setHoveredCell] = React.useState<{ row: number, col: number } | null>(null);

    if (loading) return <div className="h-[300px] w-full bg-muted/10 animate-pulse rounded-xl" />;
    if (!data) return null;

    const { symbols, matrix } = data;

    const getColor = (value: number) => {
        if (value === 1) return "bg-primary text-primary-foreground font-black ring-1 ring-primary/20 shadow-[0_0_10px_rgba(255,255,255,0.1)]";
        if (value >= 0.8) return "bg-green-500 text-white shadow-[0_0_8px_rgba(34,197,94,0.3)]";
        if (value >= 0.5) return "bg-green-500/60 text-white/90";
        if (value > 0) return "bg-green-500/20 text-green-500/80 hover:bg-green-500/30";
        if (value === 0) return "bg-muted/5 text-muted-foreground/40";
        if (value >= -0.5) return "bg-red-500/20 text-red-500/80 hover:bg-red-500/30";
        if (value >= -0.8) return "bg-red-500/60 text-white/90";
        return "bg-red-500 text-white shadow-[0_0_8px_rgba(239,68,68,0.3)]";
    };

    return (
        <Card className="h-full group relative overflow-hidden">
            <div className="scanning-line" />
            <CardHeader className="relative z-10 pb-4">
                <div className="flex items-center justify-between">
                    <CardTitle className="block-title group-hover:text-foreground flex items-center gap-2">
                        <Link2 className="w-4 h-4 text-blue-400" />
                        Asset Correlations
                    </CardTitle>
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Live Dependency Feed</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="relative z-10">
                <div className="overflow-x-auto custom-scrollbar pb-2">
                    <div className="w-full min-w-[350px]">
                        {/* Header Row */}
                        <div className="flex mb-4">
                            <div className="w-12 h-8" />
                            {symbols.map(s => (
                                <div key={s} className="flex-1 h-8 flex items-center justify-center text-[10px] font-black uppercase text-muted-foreground/60 tracking-wider">
                                    {s}
                                </div>
                            ))}
                        </div>
                        {/* Matrix Rows */}
                        <div onMouseLeave={() => setHoveredCell(null)}>
                            {matrix.map((row, i) => (
                                <div key={i} className="flex mb-2 group/row">
                                    <div className="w-12 h-10 flex items-center justify-end pr-3 text-[10px] font-black uppercase text-muted-foreground/60 group-hover/row:text-foreground transition-colors shrink-0">
                                        {symbols[i]}
                                    </div>
                                    {row.map((val, j) => (
                                        <div
                                            key={j}
                                            className="flex-1 relative"
                                            onMouseEnter={() => setHoveredCell({ row: i, col: j })}
                                        >
                                            <div
                                                className={cn(
                                                    "h-10 mx-0.5 rounded-[6px] flex items-center justify-center text-[10px] transition-all cursor-crosshair font-bold",
                                                    getColor(val),
                                                    hoveredCell?.row === i && hoveredCell?.col === j && "scale-110 z-30 ring-2 ring-foreground/20"
                                                )}
                                            >
                                                {val === 1 ? '1.0' : val.toFixed(2)}
                                            </div>

                                            {hoveredCell?.row === i && hoveredCell?.col === j && (
                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 p-3 bg-popover/95 border border-border rounded-xl text-[10px] text-popover-foreground z-[100] whitespace-nowrap shadow-2xl backdrop-blur-md pointer-events-none fade-in-0 zoom-in-95 animate-in duration-75">
                                                    <div className="flex flex-col gap-1.5 min-w-[120px]">
                                                        <div className="flex items-center justify-between border-b border-border/50 pb-1.5 mb-1.5">
                                                            <span className="font-black text-[9px] uppercase tracking-widest text-primary">{symbols[i]} • {symbols[j]}</span>
                                                        </div>
                                                        <div className={cn("text-sm font-black italic tracking-tighter flex items-center gap-2", val >= 0 ? "text-green-500" : "text-red-500")}>
                                                            <span className="text-[10px] opacity-60 not-italic uppercase font-bold">Pearson-R:</span>
                                                            {val.toFixed(2)}
                                                        </div>
                                                        <div className="text-[7px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">Cross-asset dependency matrix</div>
                                                    </div>
                                                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-8 border-transparent border-t-popover/95" />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/30 text-[9px] text-muted-foreground font-black uppercase tracking-[0.2em]">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 group cursor-help transition-colors hover:text-red-400">
                            <div className="w-5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.3)]" />
                            <span>Inverted</span>
                        </div>
                        <div className="flex items-center gap-2 group cursor-help transition-colors hover:text-foreground">
                            <div className="w-5 h-1.5 rounded-full bg-muted" />
                            <span>Neutral</span>
                        </div>
                        <div className="flex items-center gap-2 group cursor-help transition-colors hover:text-green-400">
                            <div className="w-5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]" />
                            <span>Linear</span>
                        </div>
                    </div>
                    <div className="italic opacity-40">System-Alpha v4.1</div>
                </div>
            </CardContent>
        </Card>
    );
};
