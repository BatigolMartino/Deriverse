import React, { useState } from 'react';
import { TradeHistoryTable } from '../components/dashboard/TradeHistoryTable';
import { TradeDrawer, type TradeFormData } from '../components/dashboard/TradeDrawer';
import { Download, Plus } from 'lucide-react';
import { createTrade, updateTrade, type Trade } from '../lib/api';
import { useToast } from '../hooks/useToast';

export const JournalPage: React.FC = () => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingTrade, setEditingTrade] = useState<Trade | undefined>(undefined);
    const [refreshKey, setRefreshKey] = useState(0); // Trigger table refresh
    const { showToast } = useToast();

    const handleExport = () => {
        window.open('/api/export/trades?format=csv', '_blank');
    };

    const handleAddTrade = () => {
        setEditingTrade(undefined);
        setIsDrawerOpen(true);
    };

    const handleEditTrade = (trade: Trade) => {
        setEditingTrade(trade);
        setIsDrawerOpen(true);
    };

    const handleSaveTrade = async (data: TradeFormData) => {
        try {
            const payload = {
                ...data,
                entry: Number(data.entry),
                exit: Number(data.exit),
                size: Number(data.size),
                fees: Number(data.fees) || 0,
            };

            if (editingTrade) {
                await updateTrade(editingTrade.id, payload);
                showToast('Trade updated successfully', 'success');
            } else {
                await createTrade(payload);
                showToast('New trade recorded', 'success');
            }
            setIsDrawerOpen(false);
            setRefreshKey(prev => prev + 1); // Refresh table
        } catch (error) {
            console.error(error);
            showToast('Failed to save trade', 'error');
        }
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

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleAddTrade}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
                    >
                        <Plus className="w-4 h-4" />
                        New Entry
                    </button>

                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-secondary text-secondary-foreground font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-all hover:scale-105 active:scale-95 shadow-xl"
                    >
                        <Download className="w-4 h-4" />
                        Export
                    </button>
                </div>
            </div>

            {/* Pass refreshKey to force re-render/re-fetch if needed, or rely on internal hook dependency if we pass it down */}
            {/* Since TradeHistoryTable uses useApi with its own deps, passing a key prop is the easiest way to force reset */}
            <TradeHistoryTable key={refreshKey} onEdit={handleEditTrade} onDataChange={() => setRefreshKey(p => p + 1)} />

            <TradeDrawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                onSubmit={handleSaveTrade}
                initialData={editingTrade}
            />
        </div>
    );
};
