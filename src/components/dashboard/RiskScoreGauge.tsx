import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { useApi } from '../../hooks/useApi';
import { fetchRiskScore, type RiskScoreData } from '../../lib/api';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

export const RiskScoreGauge: React.FC = () => {
    const { data: riskData, loading } = useApi<RiskScoreData>(fetchRiskScore);

    if (loading) return <div className="h-[300px] w-full bg-muted/10 animate-pulse rounded-xl" />;
    if (!riskData) return null;

    const { score, grade, factors } = riskData;

    return (
        <Card className="h-full group relative overflow-hidden">
            <div className="scanning-line" />
            <CardHeader className="flex flex-row items-center justify-between relative z-10">
                <CardTitle className="block-title group-hover:text-foreground">Profile Risk Score</CardTitle>
                <ShieldCheck className={cn("w-5 h-5", score > 70 ? "text-green-500" : score > 40 ? "text-yellow-500" : "text-red-500")} />
            </CardHeader>
            <CardContent className="relative z-10">
                <div className="flex flex-col items-center">
                    <div className="relative w-40 h-40 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle
                                cx="80"
                                cy="80"
                                r="70"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="transparent"
                                className="text-muted/10"
                            />
                            <circle
                                cx="80"
                                cy="80"
                                r="70"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="transparent"
                                strokeDasharray={440}
                                strokeDashoffset={440 - (440 * score) / 100}
                                className={cn(
                                    "transition-all duration-1000",
                                    score > 70 ? "text-green-500" : score > 40 ? "text-yellow-500" : "text-red-500"
                                )}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-4xl font-black italic text-foreground glow-text">{score}</span>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-[0.3em] font-black">{grade}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full mt-8">
                        {Object.entries(factors).map(([key, factor]) => (
                            <div key={key} className="p-3 rounded-lg bg-muted/20 border border-border group-hover:border-primary/20 transition-all hover:bg-muted/30">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{key.replace(/([A-Z])/g, ' $1')}</span>
                                    {factor.score / factor.max > 0.7 ? (
                                        <ShieldCheck className="w-3 h-3 text-green-500" />
                                    ) : (
                                        <AlertCircle className="w-3 h-3 text-yellow-500" />
                                    )}
                                </div>
                                <div className="text-sm font-black italic text-foreground tracking-tight">{factor.value}</div>
                                <div className="w-full h-1 bg-muted/20 rounded-full mt-2 overflow-hidden shadow-inner">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(factor.score / factor.max) * 100}%` }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        className={cn("h-full rounded-full",
                                            factor.score / factor.max > 0.7 ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]" : "bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.3)]"
                                        )}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
