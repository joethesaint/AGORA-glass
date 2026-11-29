import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { PrivyProvider } from '@privy-io/react-auth';
import { SignalProvider } from './context/SignalContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import App from './App';

// We recommend using environment variables for the App ID
const privyAppId = import.meta.env.VITE_PRIVY_APP_ID || 'dummy-app-id';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <PrivyProvider
        appId={privyAppId}
        config={{
          loginMethods: ['email', 'wallet'],
          appearance: {
            theme: 'dark',
            accentColor: '#00A3FF',
            logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
          },
        }}
      >
        <BrowserRouter>
          <SignalProvider>
            <App />
          </SignalProvider>
        </BrowserRouter>
      </PrivyProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
