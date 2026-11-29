import React, { createContext, useContext, ReactNode } from 'react';
import { useAgentSignals } from '@/hooks/useAgentSignals';

interface SignalContextType {
  signals: any[];
  status: 'connecting' | 'connected' | 'disconnected';
  sendSignal: (type: string, data: any) => void;
  lifetimeCount: number;
  lifetimeStats: Record<string, number>;
}

const SignalContext = createContext<SignalContextType | undefined>(undefined);

export function SignalProvider({ children }: { children: ReactNode }) {
  const signalData = useAgentSignals();
  
  return (
    <SignalContext.Provider value={signalData}>
      {children}
    </SignalContext.Provider>
  );
}

export function useSignals() {
  const context = useContext(SignalContext);
  if (context === undefined) {
    throw new Error('useSignals must be used within a SignalProvider');
  }
  return context;
}
