import React, { useState, useRef, useEffect } from 'react';
import { Bell, User, Calendar, Wallet, ChevronDown, LogOut, CheckCircle, Info, AlertTriangle, Search, Maximize, Minimize } from 'lucide-react';
import { WalletModal } from './WalletModal';
import { cn } from '../../lib/utils';

const notificationsData = [
    { id: 1, type: 'success', text: 'Trade Executed: Long BTC/USDT @ $64,200', time: '2 mins ago', icon: CheckCircle, unread: true },
    { id: 2, type: 'info', text: 'PnL Milestone: You reached +$10k this month!', time: '1 hour ago', icon: Info, unread: true },
    { id: 3, type: 'warning', text: 'Stop Loss hit: ETH/USDT @ $3,450', time: '3 hours ago', icon: AlertTriangle, unread: false },
];

const dateRanges = ['Last 24h', 'Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'All Time'];

export const Header: React.FC = () => {
    const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
    const [connectedWallet, setConnectedWallet] = useState<string | null>(null);
    const [walletAddress, setWalletAddress] = useState<string | null>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // New States
    const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
    const [selectedRange, setSelectedRange] = useState('Last 30 Days');
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState(notificationsData);

    const markAllRead = () => {
        setNotifications((prev) => prev.map(n => ({ ...n, unread: false })));
    };

    // Refs for click-outside detection
    const dateRangeRef = useRef<HTMLDivElement>(null);
    const notificationsRef = useRef<HTMLDivElement>(null);
    const walletDropdownRef = useRef<HTMLDivElement>(null);

    // Close all dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (dateRangeRef.current && !dateRangeRef.current.contains(target)) setIsDateRangeOpen(false);
            if (notificationsRef.current && !notificationsRef.current.contains(target)) setIsNotificationsOpen(false);
            if (walletDropdownRef.current && !walletDropdownRef.current.contains(target)) setIsDropdownOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleConnect = (walletName: string) => {
        setConnectedWallet(walletName);
        setWalletAddress(`${walletName === 'Phantom' ? '7XwK...9jL2' : '0x71...3A9F'}`);
    };

    const handleDisconnect = () => {
        setConnectedWallet(null);
        setWalletAddress(null);
        setIsDropdownOpen(false);
    };

    const unreadCount = notifications.filter(n => n.unread).length;

    // Fullscreen Logic
    const [isFullscreen, setIsFullscreen] = useState(false);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    // Sync state if user exits via ESC
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    return (
        <>
            <WalletModal
                isOpen={isWalletModalOpen}
                onClose={() => setIsWalletModalOpen(false)}
                onConnect={handleConnect}
            />
            <header className="h-20 border-b border-border/40 bg-background/40 backdrop-blur-xl flex items-center justify-between px-8 z-20">
                <div className="flex items-center gap-8">
                    <div className="hidden lg:flex items-center bg-foreground/5 border border-border rounded-full px-4 py-2 w-80 group focus-within:border-border/50 transition-all">
                        <Search className="w-4 h-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                        <input
                            type="text"
                            placeholder="Search trades, assets, or events..."
                            className="bg-transparent border-none focus:ring-0 text-xs text-foreground placeholder:text-muted-foreground/50 w-full ml-3"
                        />
                        <div className="flex items-center gap-1">
                            <kbd className="px-1.5 py-0.5 rounded border border-border bg-muted text-[9px] text-muted-foreground font-mono">⌘</kbd>
                            <kbd className="px-1.5 py-0.5 rounded border border-border bg-muted text-[9px] text-muted-foreground font-mono">K</kbd>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    {/* Fullscreen Toggle */}
                    <button
                        onClick={toggleFullscreen}
                        className="p-3 rounded-full border border-border bg-muted/20 hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-all cursor-pointer group hidden md:flex"
                        title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                    >
                        {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                    </button>

                    {/* Date Range Selector */}
                    <div className="relative" ref={dateRangeRef}>
                        <button
                            onClick={() => {
                                setIsDateRangeOpen(!isDateRangeOpen);
                                setIsNotificationsOpen(false);
                            }}
                            className="hidden md:flex items-center gap-3 px-5 py-2.5 rounded-full border border-border bg-muted/20 text-xs font-bold text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-all cursor-pointer group uppercase tracking-widest"
                        >
                            <Calendar className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                            <span>{selectedRange}</span>
                            <ChevronDown className={cn("w-3 h-3 transition-transform duration-300", isDateRangeOpen && "rotate-180")} />
                        </button>

                        {isDateRangeOpen && (
                            <div className="absolute top-full right-0 mt-3 w-56 rounded-2xl border border-border bg-card/95 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-2 animate-in fade-in slide-in-from-top-4 duration-300 z-50">
                                <div className="px-3 py-2 text-[9px] uppercase tracking-[0.3em] font-black text-muted-foreground/40 border-b border-white/5 mb-2">Time Horizon</div>
                                {dateRanges.map((range) => (
                                    <button
                                        key={range}
                                        onClick={() => {
                                            setSelectedRange(range);
                                            setIsDateRangeOpen(false);
                                        }}
                                        className={cn(
                                            "w-full flex items-center px-4 py-2.5 rounded-xl text-[11px] font-bold text-left transition-all uppercase tracking-widest",
                                            selectedRange === range
                                                ? "bg-muted text-foreground shadow-inner"
                                                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                                        )}
                                    >
                                        {range}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Notifications Bell */}
                    <div className="relative" ref={notificationsRef}>
                        <button
                            onClick={() => {
                                setIsNotificationsOpen(!isNotificationsOpen);
                                setIsDateRangeOpen(false);
                            }}
                            className={cn(
                                "p-3 rounded-full transition-all relative border border-white/5 group",
                                isNotificationsOpen ? "bg-foreground text-background shadow-2xl" : "bg-muted/20 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                            )}
                            aria-label="Notifications"
                        >
                            <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                            {unreadCount > 0 && (
                                <span className="absolute top-0 right-0 w-5 h-5 bg-blue-600 rounded-full border-2 border-black flex items-center justify-center text-[9px] font-black text-white shadow-lg animate-bounce">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {isNotificationsOpen && (
                            <div className="absolute right-0 top-full mt-3 w-96 rounded-3xl border border-border bg-card/98 backdrop-blur-3xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden animate-in fade-in slide-in-from-top-6 duration-400 z-50">
                                <div className="px-6 py-5 border-b border-border/40 flex items-center justify-between bg-muted/10">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-black uppercase tracking-widest text-foreground">System Logs</span>
                                        <span className="text-[10px] text-muted-foreground font-bold">{unreadCount} unread transmissions</span>
                                    </div>
                                    <button
                                        onClick={markAllRead}
                                        className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-500 hover:text-blue-400 transition-colors"
                                    >
                                        Audit All
                                    </button>
                                </div>
                                <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                    {notifications.length > 0 ? (
                                        notifications.map((notif) => (
                                            <div key={notif.id} className={cn(
                                                "px-6 py-4 border-b border-border/40 last:border-0 hover:bg-muted/5 transition-all cursor-pointer group relative",
                                                notif.unread && "bg-muted/10"
                                            )}>
                                                {notif.unread && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.8)]" />}
                                                <div className="flex gap-4">
                                                    <div className={cn(
                                                        "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border border-white/5 shadow-xl",
                                                        notif.type === 'success' ? "bg-green-500/10 text-green-500" :
                                                            notif.type === 'warning' ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500"
                                                    )}>
                                                        <notif.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <p className="text-[11px] text-foreground/90 leading-relaxed font-bold tracking-wide uppercase italic">{notif.text}</p>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">{notif.time}</span>
                                                            <span className="w-1 h-1 rounded-full bg-white/10" />
                                                            <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">Priority.High</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="py-20 flex flex-col items-center justify-center text-center opacity-40">
                                            <Bell className="w-12 h-12 mb-4 text-muted-foreground" />
                                            <p className="text-xs font-black uppercase tracking-[0.2em]">Silence is golden</p>
                                        </div>
                                    )}
                                </div>
                                <button className="w-full py-4 text-[10px] text-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all border-t border-border/40 uppercase tracking-[0.4em] font-black italic">
                                    Terminal Master Logs →
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="h-8 w-[1px] bg-white/10 hidden md:block" />

                    {/* Wallet Button / Profile */}
                    {connectedWallet ? (
                        <div className="relative" ref={walletDropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center gap-4 pl-5 pr-2 py-2 rounded-full border border-border bg-muted/20 hover:bg-muted/50 transition-all cursor-pointer group shadow-xl"
                            >
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] font-black text-foreground italic tracking-tighter">{walletAddress}</span>
                                    <span className="text-[8px] text-muted-foreground uppercase tracking-widest font-black">Connected. {connectedWallet}</span>
                                </div>
                                <div className="h-10 w-10 rounded-2xl border border-border bg-foreground flex items-center justify-center text-background shadow-2xl transition-all group-hover:rotate-6 group-hover:scale-110">
                                    <User className="w-5 h-5" />
                                </div>
                                <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform duration-300", isDropdownOpen && "rotate-180")} />
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-border bg-card/95 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-2 animate-in fade-in slide-in-from-top-4 duration-300 z-50">
                                    <div className="px-4 py-3 text-[9px] uppercase tracking-[0.3em] font-black text-muted-foreground/40 border-b border-white/5 mb-2">Account Matrix</div>
                                    <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[11px] font-bold text-foreground hover:bg-muted/50 transition-all text-left uppercase tracking-widest">
                                        <User className="w-4 h-4 text-blue-400" />
                                        Profile Access
                                    </button>
                                    <div className="my-2 h-[1px] bg-white/5" />
                                    <button
                                        onClick={handleDisconnect}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[11px] font-bold text-red-400 hover:bg-red-500/10 transition-all text-left uppercase tracking-widest"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Sever Connection
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={() => setIsWalletModalOpen(true)}
                            className={cn(
                                "group flex items-center gap-3 px-8 py-3 rounded-full font-black text-[11px] transition-all shadow-2xl shadow-blue-500/10 uppercase tracking-[0.2em] relative overflow-hidden",
                                "bg-foreground text-background hover:scale-105 active:scale-95"
                            )}
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            <Wallet className="w-4 h-4" />
                            Connect Wallet
                        </button>
                    )}
                </div>
            </header>
        </>
    );
};
