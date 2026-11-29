'use client';

import { useSignals } from '@/context/SignalContext';
import { useAnalyticsStore } from '@/stores/analyticsStore';
import { BarChart3, TrendingUp, Zap, Target, ArrowUpRight, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AnalyticsPage() {
  const { signals, status } = useSignals();
  const { rescueMetrics, positionMetrics } = useAnalyticsStore();

  return (
    <main className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight uppercase">Operational Analytics</h1>
        <p className="text-sm text-[#8A93A3] mt-1 font-mono">Performance metrics for the AGORA autonomous stack</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Rescued", value: `$${rescueMetrics.totalRescued.toLocaleString()}`, change: "+12.5%", icon: Zap, color: "text-[#00A3FF]" },
          { label: "Success Rate", value: `${rescueMetrics.successRate}%`, change: "Optimal", icon: Target, color: "text-[#00D98F]" },
          { label: "Avg Latency", value: `${rescueMetrics.avgLatency}ms`, change: "-15ms", icon: Activity, color: "text-[#F5A623]" },
          { label: "Active Nodes", value: "1", change: "Sentinel-01", icon: BarChart3, color: "text-white" }
        ].map((metric, i) => (
          <div key={i} className="agora-card p-6 space-y-4 border-white/5">
            <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg bg-white/5`}>
                    <metric.icon size={16} className={metric.color} />
                </div>
                <span className="text-[10px] font-bold text-[#00D98F]">{metric.change}</span>
            </div>
            <div>
                <p className="text-[10px] font-bold text-[#8A93A3] uppercase tracking-widest">{metric.label}</p>
                <p className="text-2xl font-black font-mono text-white mt-1">{metric.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 agora-card p-8 min-h-[400px] flex flex-col items-center justify-center border-dashed border-white/5 text-[#484848] italic text-sm">
            <BarChart3 size={48} className="opacity-10 mb-4" />
            <p>Historical Performance Visualizer</p>
            <p className="text-[10px] uppercase tracking-widest mt-2 not-italic">Syncing with Arc Testnet History...</p>
        </div>
        
        <div className="space-y-6">
            <div className="agora-card p-6 space-y-6">
                <h3 className="text-sm font-bold text-white uppercase tracking-widest">Protocol Health</h3>
                <div className="space-y-4">
                    {[
                        { label: "Message Bus", status: "Nominal", color: "bg-[#00D98F]" },
                        { label: "Arc RPC", status: "Healthy", color: "bg-[#00D98F]" },
                        { label: "Circle SDK", status: "Active", color: "bg-[#00D98F]" },
                        { label: "Hyperliquid WS", status: "Connected", color: "bg-[#00D98F]" }
                    ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between">
                            <span className="text-xs text-[#8A93A3] font-mono">{item.label}</span>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-white">{item.status}</span>
                                <div className={`w-1.5 h-1.5 rounded-full ${item.color}`} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="agora-card p-6 bg-[#00A3FF]/5 border-[#00A3FF]/20">
                <h3 className="text-sm font-bold text-[#00A3FF] uppercase tracking-widest mb-3">Live Signal Stream</h3>
                <div className="space-y-2">
                    {signals.slice(0, 5).map((s, i) => (
                        <div key={i} className="text-[10px] font-mono text-[#8A93A3] flex items-center gap-2">
                            <span className="text-[#00A3FF]">[{new Date(s.timestamp * 1000).toLocaleTimeString([], { hour12: false })}]</span>
                            <span className="truncate">{s.event_type}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}
