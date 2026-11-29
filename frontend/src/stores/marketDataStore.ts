import { create } from 'zustand';
import { triggerAlert } from '@/components/AlertSystem';
import {
  SYMBOL_TO_COINGECKO_ID,
  baseAsset,
  fetchCoinGeckoMarkets,
  type MarketDataEntry,
} from '@/lib/coingecko';

// Free-tier-friendly by construction: every known asset is fetched in a single
// batched request, results are shared app-wide, and a TTL + in-flight guard
// mean repeated mounts (list + modal + analytics, all showing the same coin)
// cost at most one network call per minute — comfortably inside CoinGecko's
// free public/demo rate limits even without an API key.
const TTL_MS = 60_000;

interface MarketDataState {
  bySymbol: Record<string, MarketDataEntry>;
  lastFetchedAt: number;
  status: 'idle' | 'loading' | 'ready' | 'error';
  inFlight: Promise<void> | null;
  ensureFresh: () => void;
  getForSymbol: (symbol: string) => MarketDataEntry | undefined;
}

export const useMarketDataStore = create<MarketDataState>((set, get) => ({
  bySymbol: {},
  lastFetchedAt: 0,
  status: 'idle',
  inFlight: null,

  getForSymbol: (symbol: string) => get().bySymbol[baseAsset(symbol)],

  ensureFresh: () => {
    const { lastFetchedAt, inFlight } = get();
    if (inFlight) return;
    if (Date.now() - lastFetchedAt < TTL_MS) return;

    const ids = Object.values(SYMBOL_TO_COINGECKO_ID);
    const fetchPromise = (async () => {
      set({ status: 'loading' });
      try {
        const entries = await fetchCoinGeckoMarkets(ids);
        const bySymbol: Record<string, MarketDataEntry> = {};
        for (const entry of entries) bySymbol[entry.symbol] = entry;
        set({ bySymbol, lastFetchedAt: Date.now(), status: 'ready' });
      } catch (err: any) {
        set({ status: 'error' });
        triggerAlert({
          type: 'system',
          title: 'Market Data Unavailable',
          message: 'Could not reach CoinGecko for instrument info. Position data is unaffected.',
          severity: 'low',
          trace: err?.stack || String(err),
        });
      } finally {
        set({ inFlight: null });
      }
    })();

    set({ inFlight: fetchPromise });
  },
}));
