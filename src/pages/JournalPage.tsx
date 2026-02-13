import React from 'react';
import { TradeHistoryTable } from '../components/dashboard/TradeHistoryTable';
import { Download } from 'lucide-react';

export const JournalPage: React.FC = () => {
    const handleExport = () => {
        // Trigger actual file download via the backend CSV endpoint
        window.open('/api/export/trades?format=csv', '_blank');
    };

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-foreground via-foreground to-foreground/40 bg-clip-text text-transparent uppercase italic">
                        Trading Journal
                    </h1>
                    <div className="text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold mt-1">
                        Audited record of all market executions
                    </div>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-foreground text-background font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-xl"
                >
                    <Download className="w-4 h-4" />
                    Export CSV
                </button>
            </div>

            <TradeHistoryTable />
        </div>
    );
};
