'use client';

import { useWalletStore } from '@/stores/walletStore';
import { Wallet, LogOut, Loader2, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrivy, useWallets } from '@privy-io/react-auth';
import { ethers } from 'ethers';

export const WalletConnect = () => {
  const { login, logout, ready, authenticated, user } = usePrivy();
  const { wallets } = useWallets();
  const { chain, isConnected, syncPrivy, clear, updateBalance } = useWalletStore();
  
  const [showDropdown, setShowDropdown] = useState(false);

  // Sync Privy state to Zustand store for global access
  useEffect(() => {
    if (ready) {
      if (authenticated && user) {
        const address = user.wallet?.address || wallets[0]?.address || null;
        const currentChain = wallets[0]?.chainId ? wallets[0]?.chainId.split(':')[1] : 'Arc Testnet';
        
        syncPrivy({
          address,
          isConnected: true,
          chain: currentChain,
        });

        // Fetch real balance if wallet is available
        if (wallets[0] && wallets[0].getEthereumProvider) {
          wallets[0].getEthereumProvider().then(provider => {
            if (!provider) return;
            const ethersProvider = new ethers.BrowserProvider(provider);
            ethersProvider.getBalance(address!).then(bal => {
              updateBalance(parseFloat(ethers.formatEther(bal)).toFixed(2));
            }).catch(e => console.error(e));
          }).catch(e => console.error(e));
        }
      } else {
        if (isConnected) {
          clear();
        }
      }
    }
  }, [ready, authenticated, user, wallets, isConnected, syncPrivy, clear, updateBalance]);

  const formatAddress = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const addressToDisplay = user?.wallet?.address || wallets[0]?.address || '';

  if (!ready) {
    return (
      <button disabled className="flex items-center gap-2 px-4 py-2 bg-[#00A3FF]/50 text-white rounded-xl font-bold text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading...</span>
      </button>
    );
  }

  if (!authenticated) {
    return (
      <button
        onClick={login}
        className="flex items-center gap-2 px-4 py-2 bg-[#00A3FF] hover:bg-[#008BDB] text-white rounded-xl font-bold text-sm transition-all shadow-[0_0_20px_rgba(0,163,255,0.3)] active:scale-95"
      >
        <Wallet className="w-4 h-4" />
        <span>Connect Wallet</span>
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-3 px-3 py-2 bg-[#1E2532] border border-[#2D3748] hover:border-[#4A5568] rounded-xl transition-all group"
      >
        <div className="w-2 h-2 rounded-full bg-[#00D98F] animate-pulse" />
        <div className="text-left hidden sm:block">
          <p className="text-[10px] text-[#8A93A3] font-mono leading-none mb-1">{chain || 'Connected'}</p>
          <p className="text-sm font-bold font-mono text-white leading-none">{formatAddress(addressToDisplay)}</p>
        </div>
        <ChevronDown className={`w-4 h-4 text-[#8A93A3] transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {showDropdown && (
          <>
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setShowDropdown(false)} 
            />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-0 mt-2 w-48 bg-[#1A202C] border border-[#2D3748] rounded-xl shadow-2xl z-20 overflow-hidden"
            >
              <div className="p-3 border-b border-[#2D3748] bg-[#2D3748]/30">
                <p className="text-[10px] text-[#8A93A3] uppercase font-bold tracking-widest mb-1">Status</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00D98F]" />
                  <span className="text-xs text-[#F2F2F2]">Verified Sentinel</span>
                </div>
                {user?.email?.address && (
                  <p className="text-[10px] text-[#8A93A3] mt-2 truncate">
                    {user.email.address}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  logout();
                  setShowDropdown(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-[#FF3B3B] hover:bg-[#FF3B3B]/10 transition-colors text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Disconnect</span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
