import React from 'react';
import { X, Check } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';

import type { Trade } from '../../lib/api';

export interface TradeFormData {
    symbol: string;
    type: 'Long' | 'Short';
    entry: string | number;
    exit: string | number;
    size: string | number;
    fees: string | number;
    date: string;
    status: string;
    notes: string;
}

interface TradeDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: TradeFormData) => Promise<void>;
    initialData?: Trade;
}

export const TradeDrawer: React.FC<TradeDrawerProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
    const { register, handleSubmit, control, reset, getValues, formState: { errors, isSubmitting } } = useForm<TradeFormData>({
        defaultValues: initialData || {
            symbol: '',
            type: 'Long',
            entry: '',
            exit: '',
            size: '',
            fees: '',
            date: new Date().toISOString().slice(0, 16),
            status: 'Open',
            notes: ''
        }
    });

    // PnL Preview
    const entry = useWatch({ control, name: 'entry' });
    const exit = useWatch({ control, name: 'exit' });
    const size = useWatch({ control, name: 'size' });
    const type = useWatch({ control, name: 'type' });
    const fees = useWatch({ control, name: 'fees' });

    const calculatePreview = () => {
        if (!entry || !exit || !size) return null;
        const e = Number(entry);
        const x = Number(exit);
        const s = Number(size);
        const f = Number(fees) || 0;

        const rawPnl = (x - e) * s;
        let pnl = type === 'Long' ? rawPnl : -rawPnl;
        pnl -= f;

        return pnl;
    };

    const previewPnl = calculatePreview();

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-y-0 right-0 w-full md:w-[480px] bg-background border-l border-border z-50 shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/10">
                            <div>
                                <h2 className="text-xl font-bold">{initialData ? 'Edit Trade' : 'New Trade'}</h2>
                                <p className="text-sm text-muted-foreground">
                                    {initialData ? `Ref: #${initialData.id}` : 'Record a new position'}
                                </p>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors" aria-label="Close drawer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">

                            {/* Symbol & Type */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Symbol</label>
                                    <input
                                        {...register('symbol', { required: 'Symbol is required' })}
                                        placeholder="BTC/USD"
                                        className="w-full h-10 px-3 rounded-lg bg-muted/20 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/50 uppercase"
                                    />
                                    {errors.symbol && <span className="text-xs text-red-400">{errors.symbol.message as string}</span>}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Direction</label>
                                    <div className="grid grid-cols-2 gap-2 h-10 p-1 bg-muted/20 rounded-lg border border-border">
                                        {['Long', 'Short'].map((t) => (
                                            <button
                                                key={t}
                                                type="button"
                                                onClick={() => {
                                                    const values = getValues();
                                                    reset({ ...values, type: t as 'Long' | 'Short' });
                                                }}
                                                className={`rounded-md text-sm font-medium transition-all ${type === t
                                                    ? t === 'Long' ? 'bg-green-500/20 text-green-500 shadow-sm' : 'bg-red-500/20 text-red-500 shadow-sm'
                                                    : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                    <input type="hidden" {...register('type')} />
                                </div>
                            </div>

                            {/* Entry & Exit */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Entry Price</label>
                                    <input
                                        type="number" step="any"
                                        {...register('entry', { required: true })}
                                        placeholder="0.00"
                                        className="w-full h-10 px-3 rounded-lg bg-muted/20 border border-border focus:border-primary outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Exit Price</label>
                                    <input
                                        type="number" step="any"
                                        {...register('exit', { required: true })}
                                        placeholder="0.00"
                                        className="w-full h-10 px-3 rounded-lg bg-muted/20 border border-border focus:border-primary outline-none"
                                    />
                                </div>
                            </div>

                            {/* Size & Fees */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Size (Units)</label>
                                    <input
                                        type="number" step="any"
                                        {...register('size', { required: true })}
                                        placeholder="0"
                                        className="w-full h-10 px-3 rounded-lg bg-muted/20 border border-border focus:border-primary outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Fees ($)</label>
                                    <input
                                        type="number" step="any"
                                        {...register('fees')}
                                        placeholder="0.00"
                                        className="w-full h-10 px-3 rounded-lg bg-muted/20 border border-border focus:border-primary outline-none"
                                    />
                                </div>
                            </div>

                            {/* Date */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Date & Time</label>
                                <input
                                    type="datetime-local"
                                    {...register('date', { required: true })}
                                    className="w-full h-10 px-3 rounded-lg bg-muted/20 border border-border focus:border-primary outline-none [color-scheme:dark]"
                                />
                            </div>

                            {/* Notes */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Notes</label>
                                <textarea
                                    {...register('notes')}
                                    placeholder="Strategy, execution details, emotions..."
                                    className="w-full h-24 px-3 py-2 rounded-lg bg-muted/20 border border-border focus:border-primary outline-none resize-none"
                                />
                            </div>

                            {/* Preview Card */}
                            {previewPnl !== null && !isNaN(previewPnl) && (
                                <div className={`p-4 rounded-xl border ${previewPnl >= 0 ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'
                                    }`}>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium opacity-80">Estimated PnL</span>
                                        <span className={`text-lg font-bold ${previewPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                            {previewPnl >= 0 ? '+' : ''}{previewPnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                                        </span>
                                    </div>
                                </div>
                            )}

                        </form>

                        {/* Footer */}
                        <div className="p-6 border-t border-border bg-background pb-8 md:pb-6">
                            <button
                                onClick={handleSubmit(onSubmit)}
                                disabled={isSubmitting}
                                className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Check className="w-5 h-5" />
                                        {initialData ? 'Update Trade' : 'Record Trade'}
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
