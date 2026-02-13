import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ReceiptText, PieChart, RefreshCw, Settings, LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';
import logo from '../../assets/Deriverse.jpg';

const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
    { icon: ReceiptText, label: 'Journal', href: '/journal' },
    { icon: PieChart, label: 'Analytics', href: '/analytics' },
    { icon: RefreshCw, label: 'Portfolio', href: '/portfolio' },
    { icon: Settings, label: 'Settings', href: '/settings' },
];

export const Sidebar: React.FC = () => {
    const location = useLocation();

    return (
        <aside className="w-64 h-full border-r border-border bg-card/30 backdrop-blur-xl hidden md:flex flex-col">
            <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl border border-border/10 overflow-hidden shadow-2xl bg-black">
                    <img src={logo} alt="Deriverse Logo" className="w-full h-full object-cover" />
                </div>
                <span className="font-bold text-xl tracking-tight text-foreground">Deriverse</span>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
                {sidebarItems.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                        <Link
                            key={item.label}
                            to={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-muted text-foreground border border-border shadow-lg shadow-black/50"
                                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-border">
                <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                    <LogOut className="w-5 h-5" />
                    Logout
                </button>
            </div>
        </aside>
    );
};
