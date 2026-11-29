// Thin client for CoinGecko's public market-data API. Kept deliberately small:
// one batched endpoint, one known-asset list, no SDK. See marketDataStore.ts
// for the caching/dedupe layer that keeps this to ~1 request/minute regardless
// of how many components or positions reference the same asset.

// Extend this as new instruments get monitored (kept in sync with the
// symbols src/market_monitor.py tracks: BTC-PERP, ETH-PERP, SOL-PERP, ARB-PERP, TIA-PERP).
export const SYMBOL_TO_COINGECKO_ID: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  ARB: 'arbitrum',
  TIA: 'celestia',
};

export interface MarketDataEntry {
  id: string;
  symbol: string;
  name: string;
  image: string;
  currentPrice: number;
  marketCap: number;
  totalVolume: number;
  priceChangePercentage24h: number | null;
}

// "BTC-PERP" / "btc" / "BTC" -> "BTC"
export function baseAsset(symbol: string): string {
  return symbol.split('-')[0].toUpperCase();
}

export function coinGeckoId(symbol: string): string | null {
  return SYMBOL_TO_COINGECKO_ID[baseAsset(symbol)] ?? null;
}

export function coinGeckoUrl(id: string): string {
  return `https://www.coingecko.com/en/coins/${id}`;
}

const API_BASE = 'https://api.coingecko.com/api/v3';

// Batches every known asset into one request — CoinGecko's /coins/markets
// endpoint accepts a comma-separated id list, so N assets still cost 1 call.
export async function fetchCoinGeckoMarkets(ids: string[]): Promise<MarketDataEntry[]> {
  if (ids.length === 0) return [];

  const apiKey = import.meta.env.VITE_COINGECKO_API_KEY as string | undefined;
  const url = new URL(`${API_BASE}/coins/markets`);
  url.searchParams.set('vs_currency', 'usd');
  url.searchParams.set('ids', ids.join(','));

  const headers: Record<string, string> = {};
  if (apiKey) headers['x-cg-demo-api-key'] = apiKey;

  const response = await fetch(url.toString(), { headers });
  if (!response.ok) {
    throw new Error(`CoinGecko request failed: ${response.status} ${response.statusText}`);
  }

  const raw = await response.json();
  return raw.map((c: any) => ({
    id: c.id,
    symbol: (c.symbol as string).toUpperCase(),
    name: c.name,
    image: c.image,
    currentPrice: c.current_price,
    marketCap: c.market_cap,
    totalVolume: c.total_volume,
    priceChangePercentage24h: c.price_change_percentage_24h,
  }));
}
