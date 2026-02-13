import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { fetchUserSettings, updateUserSettings, addApiKey, deleteApiKey, type UserSettings, type APIKey, type SecurityLog } from '../lib/api';
import { User, Lock, Bell, Palette, Globe, ShieldCheck, Trash2, Key, History, Plus, AlertCircle } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { cn } from '../lib/utils';

import { useTheme } from '../contexts/ThemeContext';

export const SettingsPage: React.FC = () => {
    const { theme, setTheme } = useTheme();
    const [activeTab, setActiveTab] = React.useState('account');
    const { data: settings, loading, refetch } = useApi<UserSettings>(fetchUserSettings);

    const tabs = [
        { id: 'account', label: 'Account', icon: User },
        { id: 'preferences', label: 'Preferences', icon: Palette },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security & API', icon: Lock },
    ];

    const handleSettingsUpdate = async (updates: Partial<UserSettings>) => {
        try {
            await updateUserSettings(updates);
            refetch();
        } catch (err) {
            console.error('Failed to update settings:', err);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-9 w-32 bg-muted/30 rounded animate-pulse" />
                <div className="flex flex-col md:flex-row gap-6">
                    <Card className="w-full md:w-64 h-fit">
                        <CardContent className="p-4 space-y-2">
                            {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-muted/50 rounded-lg animate-pulse" />)}
                        </CardContent>
                    </Card>
                    <Card className="flex-1">
                        <CardContent className="h-[300px] flex items-center justify-center">
                            <div className="animate-pulse text-muted-foreground text-sm uppercase font-bold tracking-widest">Encrypting environment...</div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-foreground via-foreground to-foreground/40 bg-clip-text text-transparent uppercase italic">
                    Settings
                </h1>
                <p className="text-xs text-muted-foreground uppercase tracking-[0.2em] font-bold">Preferences & Terminal Configuration</p>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                <Card className="w-full md:w-64 h-fit">
                    <CardContent className="p-4 space-y-2">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                                    activeTab === tab.id
                                        ? "bg-foreground/10 text-foreground border border-border shadow-lg shadow-black/50 translate-x-1"
                                        : "hover:bg-foreground/5 text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </CardContent>
                </Card>

                <div className="flex-1">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-bold uppercase tracking-widest text-foreground/90">
                                {tabs.find(t => t.id === activeTab)?.label}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {activeTab === 'account' && (
                                <div className="space-y-6">
                                    <div className="flex items-center gap-6 p-4 rounded-xl bg-foreground/5 border border-border">
                                        <div className="w-20 h-20 rounded-2xl border border-border bg-background flex items-center justify-center text-3xl font-black italic text-foreground shadow-2xl">
                                            {settings?.displayName?.[0] || 'D'}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-foreground">{settings?.displayName}</h3>
                                            <p className="text-sm text-muted-foreground font-mono">{settings?.email}</p>
                                        </div>
                                    </div>
                                    <div className="grid gap-6 max-w-sm">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest ml-1">Display Name</label>
                                            <input
                                                type="text"
                                                title="Display Name"
                                                placeholder="Enter your display name"
                                                className="w-full px-4 py-3 rounded-xl border border-border bg-foreground/5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
                                                defaultValue={settings?.displayName}
                                                onBlur={(e) => handleSettingsUpdate({ displayName: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest ml-1">Email (Read Only)</label>
                                            <input
                                                type="email"
                                                title="Email (Read Only)"
                                                placeholder="Your email address"
                                                className="w-full px-4 py-3 rounded-xl border border-border bg-muted/50 text-muted-foreground font-mono cursor-not-allowed"
                                                defaultValue={settings?.email}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'preferences' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-5 border border-border bg-muted/20 rounded-2xl">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 rounded-lg bg-muted/50 border border-border"><Palette className="w-5 h-5 text-foreground" /></div>
                                            <div>
                                                <div className="font-bold text-foreground">Visual Theme</div>
                                                <div className="text-xs text-muted-foreground">Select your interface atmosphere</div>
                                            </div>
                                        </div>
                                        <select
                                            title="Visual Theme"
                                            className="px-4 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none"
                                            value={theme}
                                            onChange={(e) => {
                                                const newTheme = e.target.value as 'dark' | 'bright';
                                                setTheme(newTheme);
                                                handleSettingsUpdate({ theme: newTheme });
                                            }}
                                        >
                                            <option value="dark">Dark</option>
                                            <option value="bright">Bright</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center justify-between p-5 border border-border bg-muted/20 rounded-2xl">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 rounded-lg bg-muted/50 border border-border"><Globe className="w-5 h-5 text-foreground" /></div>
                                            <div>
                                                <div className="font-bold text-foreground">Reporting Currency</div>
                                                <div className="text-xs text-muted-foreground">Preferred fiat for all analytics</div>
                                            </div>
                                        </div>
                                        <select
                                            title="Reporting Currency"
                                            className="px-4 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none"
                                            value={settings?.currency}
                                            onChange={(e) => handleSettingsUpdate({ currency: e.target.value })}
                                        >
                                            <option>USD ($)</option>
                                            <option>EUR (€)</option>
                                            <option>GBP (£)</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'notifications' && (
                                <div className="space-y-3">
                                    {[
                                        { id: 'tradeAlerts', label: 'Real-time Trade Alerts', desc: 'Notify on entry, exit and target hits' },
                                        { id: 'pnlMilestones', label: 'PnL Milestones', desc: 'celebrate performance records' },
                                        { id: 'systemUpdates', label: 'System & Security', desc: 'Critical infrastructure notifications' }
                                    ].map((item) => (
                                        <div key={item.id} className="flex items-center justify-between p-5 border border-border bg-muted/20 rounded-2xl group hover:border-foreground/10 transition-all">
                                            <div>
                                                <div className="font-bold text-foreground group-hover:text-primary transition-colors uppercase tracking-widest text-xs">{item.label}</div>
                                                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{item.desc}</div>
                                            </div>
                                            <div className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    title={item.label}
                                                    className="sr-only peer"
                                                    checked={settings?.notifications ? settings.notifications[item.id as keyof UserSettings['notifications']] : false}
                                                    onChange={(e) => handleSettingsUpdate({
                                                        notifications: { ...settings?.notifications, [item.id]: e.target.checked }
                                                    } as Partial<UserSettings>)}
                                                />
                                                <div className="w-11 h-6 bg-muted/50 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary border border-border"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'security' && (
                                <div className="space-y-8">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="text-sm font-bold text-foreground uppercase tracking-widest">API Connectivity</h4>
                                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Bonded Exchange Credentials</p>
                                            </div>
                                            <button
                                                onClick={async () => {
                                                    const key = prompt('Enter API Key (Mock)');
                                                    if (key) {
                                                        await addApiKey('Binance', key, 'secret');
                                                        refetch();
                                                    }
                                                }}
                                                className="flex items-center gap-2 px-4 py-2 border border-blue-500/20 bg-blue-500/10 text-blue-400 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-blue-500/20 transition-all"
                                            >
                                                <Plus className="w-3 h-3" /> Connect Exchange
                                            </button>
                                        </div>

                                        {settings?.apiKeys && settings.apiKeys.length > 0 ? (
                                            <div className="grid gap-3">
                                                {settings.apiKeys.map((key: APIKey) => (
                                                    <div key={key.id} className="p-4 bg-foreground/5 border border-border rounded-2xl flex items-center justify-between group hover:border-foreground/10 transition-all">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                                                                <Key className="w-5 h-5 text-orange-500" />
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-sm font-black italic text-foreground">{key.exchange}</span>
                                                                    <span className="px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-500 text-[8px] font-black">{key.status}</span>
                                                                </div>
                                                                <code className="text-[10px] text-muted-foreground font-mono">{key.key}</code>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={async () => { if (confirm('Remove this key?')) { await deleteApiKey(key.id); refetch(); } }}
                                                            className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 text-red-400 rounded-lg transition-all"
                                                            title="Delete API Key"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="p-12 bg-muted/20 rounded-3xl border border-dashed border-border flex items-center justify-center flex-col gap-4 text-center">
                                                <div className="w-14 h-14 rounded-full bg-muted/50 flex items-center justify-center border border-border shadow-2xl">
                                                    <ShieldCheck className="w-7 h-7 text-muted-foreground/40" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-foreground font-bold uppercase tracking-widest">No Active Credentials</p>
                                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1 max-w-[240px]">Synchronize your accounts for automated execution analysis.</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <h4 className="text-sm font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                                                <History className="w-4 h-4 text-purple-400" /> Account Entropy
                                            </h4>
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Recent security & login activity</p>
                                        </div>
                                        <div className="divide-y divide-border bg-muted/5 border border-border rounded-2xl overflow-hidden">
                                            {settings?.securityLogs?.map((log: SecurityLog) => (
                                                <div key={log.id} className="p-4 flex items-center justify-between hover:bg-muted/10 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                                        <div>
                                                            <div className="text-[11px] font-black text-foreground uppercase tracking-widest">{log.event}</div>
                                                            <div className="text-[9px] text-muted-foreground font-mono uppercase tracking-tighter mt-0.5">{log.location} • {log.ip}</div>
                                                        </div>
                                                    </div>
                                                    <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{log.time}</div>
                                                </div>
                                            )) || (
                                                    <div className="p-8 text-center text-[10px] text-muted-foreground uppercase font-black uppercase tracking-[0.2em]">No recent activity logged</div>
                                                )}
                                        </div>
                                    </div>

                                    <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl flex items-start gap-3">
                                        <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                        <div>
                                            <div className="text-[10px] font-black text-red-500 uppercase tracking-widest">Danger Zone</div>
                                            <p className="text-[9px] text-red-500/60 uppercase tracking-wider mt-1">Removing API keys will immediately cease all automated data indexing from associated sub-accounts.</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};
