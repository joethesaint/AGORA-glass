import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ethers } from 'ethers';

interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  isModalOpen: boolean;
  connectionType: 'web2' | 'web3' | null;
  chain: string | null;
  balance: string;
  isOnboarded: boolean;
  setOnboarded: (status: boolean) => void;
  setIsModalOpen: (isOpen: boolean) => void;
  syncPrivy: (data: { address: string | null; isConnected: boolean; chain?: string | null; balance?: string }) => void;
  updateBalance: (balance: string) => void;
  clear: () => void;
  connect: (type: 'web2' | 'web3', loginFn?: () => void) => Promise<void>;
  disconnect: (logoutFn?: () => void) => void;
}

export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      address: null,
      isConnected: false,
      isConnecting: false,
      isModalOpen: false,
      connectionType: null,
      chain: null,
      balance: '0.00',
      isOnboarded: false,
      setOnboarded: (status) => set({ isOnboarded: status }),
      setIsModalOpen: (isOpen) => set({ isModalOpen: isOpen }),
      syncPrivy: (data) => set({ 
        address: data.address, 
        isConnected: data.isConnected,
        chain: data.chain || get().chain,
        balance: data.balance || get().balance,
        connectionType: 'web3'
      }),
      updateBalance: (balance) => set({ balance }),
      clear: () => set({
        address: null,
        isConnected: false,
        chain: null,
        connectionType: null,
        balance: '0.00'
      }),
      connect: async (type: 'web2' | 'web3', loginFn?: () => void) => {
        set({ isConnecting: true, connectionType: type });
        
        if (loginFn) {
          // If a login function (like Privy's login) is provided, use it
          loginFn();
          set({ isConnecting: false });
          return;
        }

        // Fallback for manual/mock connection if no loginFn
        try {
          if (type === 'web3') {
            if (typeof window !== 'undefined' && (window as any).ethereum) {
              const provider = new ethers.BrowserProvider((window as any).ethereum);
              const accounts = await provider.send("eth_requestAccounts", []);
              const address = accounts[0];
              const balance = await provider.getBalance(address);
              const network = await provider.getNetwork();

              set({
                address,
                isConnected: true,
                isConnecting: false,
                isModalOpen: false,
                chain: network.name === 'unknown' ? 'Arc Testnet' : network.name,
                balance: parseFloat(ethers.formatEther(balance)).toFixed(4),
              });
            } else {
              set({
                address: '0xWeb3Native_Mock_35Cc...844e',
                isConnected: true,
                isConnecting: false,
                isModalOpen: false,
                chain: 'Arc Testnet (Simulated)',
                balance: '12,450.00',
              });
            }
          } else {
            // Web2 / Circle Simulation
            await new Promise((resolve) => setTimeout(resolve, 1000));
            set({
              address: '0xCircleUser_742d...f44e',
              isConnected: true,
              isConnecting: false,
              isModalOpen: false,
              chain: 'Arc Testnet',
              balance: '5,000.00',
            });
          }
        } catch (err) {
          console.error('🛡️ GLASS: Connection failed', err);
          set({ isConnecting: false });
        }
      },
      disconnect: (logoutFn?: () => void) => {
        if (logoutFn) logoutFn();
        
        set({
          address: null,
          isConnected: false,
          isConnecting: false,
          connectionType: null,
          chain: null,
          balance: '0.00',
          isOnboarded: false,
        });
        localStorage.removeItem('agora_sentinel_config');
      },
    }),
    {
      name: 'agora-glass-wallet-session',
    }
  )
);
