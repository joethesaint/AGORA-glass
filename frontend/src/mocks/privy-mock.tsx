import React, { createContext, useContext, useState, ReactNode } from 'react';

const PrivyContext = createContext<any>(null);

export const PrivyProvider = ({ children }: { children: ReactNode }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);

  const login = () => {
    setAuthenticated(true);
    setUser({ 
      id: 'mock-user-id', 
      wallet: { address: '0xMockAddress1234567890abcdef1234567890ab' } 
    });
  };

  const logout = () => {
    setAuthenticated(false);
    setUser(null);
  };

  const value = {
    ready: true,
    authenticated,
    user,
    login,
    logout,
  };

  return <PrivyContext.Provider value={value}>{children}</PrivyContext.Provider>;
};

export const usePrivy = () => {
  return useContext(PrivyContext) || {
    ready: true,
    authenticated: false,
    user: null,
    login: () => {},
    logout: () => {},
  };
};

const mockWallets = [
  {
    address: '0xMockAddress1234567890abcdef1234567890ab',
    walletClientType: 'mock',
    connectorType: 'mock',
    getEthersProvider: async () => ({}),
  }
];

const emptyWallets: any[] = [];

export const useWallets = () => {
  const privy = usePrivy();
  if (privy.authenticated) {
    return { wallets: mockWallets };
  }
  return { wallets: emptyWallets };
};
