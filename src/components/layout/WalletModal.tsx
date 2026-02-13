import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { createPortal } from 'react-dom';
import PhantomLogo from '../../assets/phantom.svg';
import MetaMaskLogo from '../../assets/metamask.svg';
import OKXLogo from '../../assets/okx.svg';
import WalletConnectLogo from '../../assets/walletconnect.svg';
import CoinbaseLogo from '../../assets/coinbase.svg';

interface WalletModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConnect: (walletName: string) => void;
}

const wallets = [
    { id: 'phantom', name: 'Phantom', color: '#AB9FF2', icon: PhantomLogo },
    { id: 'metamask', name: 'MetaMask', color: '#F6851B', icon: MetaMaskLogo },
    { id: 'okx', name: 'OKX Wallet', color: '#000000', icon: OKXLogo },
    { id: 'walletconnect', name: 'WalletConnect', color: '#3B99FC', icon: WalletConnectLogo },
    { id: 'coinbase', name: 'Coinbase Wallet', color: '#0052FF', icon: CoinbaseLogo },
];

export const WalletModal: React.FC<WalletModalProps> = ({ isOpen, onClose, onConnect }) => {
    const [connecting, setConnecting] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleConnect = (wallet: typeof wallets[0]) => {
        setConnecting(wallet.id);
        // Simulate connection delay
        setTimeout(() => {
            onConnect(wallet.name);
            setConnecting(null);
            onClose();
        }, 1500);
    };

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <div className="relative w-full max-w-md bg-card border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-border/50">
                    <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                        Connect Wallet
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-accent text-muted-foreground transition-colors"
                        title="Close"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <p className="text-sm text-muted-foreground text-center mb-6">
                        Choose a wallet to connect to Deriverse.
                    </p>

                    <div className="space-y-3">
                        {wallets.map((wallet) => (
                            <button
                                key={wallet.id}
                                onClick={() => handleConnect(wallet)}
                                disabled={!!connecting}
                                className={cn(
                                    "flex items-center justify-between w-full p-4 rounded-xl border border-border/50 bg-accent/10 hover:bg-accent/30 transition-all duration-200 group relative overflow-hidden",
                                    connecting === wallet.id && "bg-accent/50 border-primary/50"
                                )}
                            >
                                <div className="flex items-center gap-4 z-10">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-background/50 shadow-sm group-hover:scale-110 transition-transform overflow-hidden p-1.5">
                                        <img src={wallet.icon} alt={wallet.name} className="w-full h-full object-contain" />
                                    </div>
                                    <span className="font-semibold text-foreground">{wallet.name}</span>
                                </div>

                                {connecting === wallet.id && (
                                    <div className="flex items-center gap-2 text-primary z-10">
                                        <span className="text-xs font-medium">Connecting...</span>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    </div>
                                )}

                                { /* Wallet specific gradient background for hover effect */}
                                <div
                                    className={cn(
                                        "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500",
                                        `wallet-gradient-${wallet.id}`
                                    )}
                                />
                            </button>
                        ))}
                    </div>

                    <div className="mt-6 text-center">
                        <p className="text-xs text-muted-foreground">
                            By connecting a wallet, you agree to Deriverse's <br />
                            <a href="#" className="text-primary hover:underline">Terms of Service</a> and <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                        </p>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};
