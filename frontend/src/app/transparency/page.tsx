'use client';

import { useSignals } from '@/context/SignalContext';
import { Shield, Search, Filter, ArrowUpRight, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TransparencyPage() {
  const { signals, status } = useSignals();
  
  const reasoningTraces = signals.filter(s => s.event_type === 'ReasoningTrace');

  return (
    <main className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight uppercase">Audit & Transparency</h1>
          <p className="text-sm text-[#8A93A3] mt-1 font-mono">Immutable reasoning traces pinned to Arc Network</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 p-1 rounded-xl border border-white/5">
           <div className="px-3 py-1.5 rounded-lg bg-[#00A3FF]/10 border border-[#00A3FF]/20 text-[#00A3FF] text-[10px] font-bold uppercase tracking-widest">
              Live Auditing
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
           {reasoningTraces.length === 0 ? (
             <div className="agora-card flex flex-col items-center justify-center py-20 text-[#484848] italic text-sm gap-4 border-dashed border-white/5">
                <Shield size={32} className="opacity-10" />
                <p>Waiting for sentinel decisions to be broadcasted...</p>
             </div>
           ) : (
             reasoningTraces.map((trace, i) => (
               <motion.div 
                 key={i}
                 initial={{ opacity: 0, x: -20 }}
                 animate={{ opacity: 1, x: 0 }}
                 className="agora-card p-6 space-y-4 border-white/5 hover:border-[#00A3FF]/30 transition-all group"
               >
                 <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#00A3FF]/10 flex items-center justify-center">
                            <Shield size={18} className="text-[#00A3FF]" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white uppercase tracking-tight">Rescue Authority Hash</h3>
                            <p className="text-[10px] font-mono text-[#8A93A3] truncate max-w-[200px]">{trace.data.reason_hash}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-[10px] font-bold text-[#00D98F] bg-[#00D98F]/10 px-2 py-1 rounded uppercase">Verified</span>
                        <p className="text-[9px] text-[#484848] mt-1 font-mono">{new Date(trace.timestamp * 1000).toLocaleTimeString()}</p>
                    </div>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/5">
                    <div>
                        <p className="text-[9px] font-bold text-[#8A93A3] uppercase tracking-widest mb-1">Decision Confidence</p>
                        <p className="text-sm font-bold text-white font-mono">{(trace.data.confidence * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                        <p className="text-[9px] font-bold text-[#8A93A3] uppercase tracking-widest mb-1">Action Type</p>
                        <p className="text-sm font-bold text-[#00A3FF] font-mono">MARGIN_RESCUE</p>
                    </div>
                    <div className="flex justify-end items-end">
                        <button className="flex items-center gap-1 text-[10px] font-bold text-[#8A93A3] hover:text-white transition-colors uppercase tracking-widest">
                            View on Arcscan
                            <ArrowUpRight size={12} />
                        </button>
                    </div>
                 </div>
               </motion.div>
             ))
           )}
        </div>

        <div className="space-y-6">
           <div className="agora-card p-6 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Search size={16} className="text-[#00A3FF]" />
                Audit Filters
              </h3>
              <div className="space-y-3">
                 <button className="w-full text-left p-3 rounded-xl bg-[#00A3FF]/10 border border-[#00A3FF]/20 text-[#00A3FF] text-xs font-bold uppercase tracking-widest transition-all">
                    Show All Decision Traces
                 </button>
                 <button className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/5 text-[#8A93A3] text-xs font-bold uppercase tracking-widest hover:border-white/20 transition-all">
                    Rescue Actions Only
                 </button>
                 <button className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/5 text-[#8A93A3] text-xs font-bold uppercase tracking-widest hover:border-white/20 transition-all">
                    Risk Assessment Only
                 </button>
              </div>
           </div>

           <div className="agora-card p-6 space-y-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Clock size={16} className="text-[#F5A623]" />
                Recent Blockchain State
              </h3>
              <div className="space-y-4">
                 {[
                   { label: "Identity Registry", value: "0x8004...BD9e", status: "Synced" },
                   { label: "Attribution Contract", value: "0x1157...E09", status: "Active" },
                   { label: "Vault Registry", value: "0xdF07...15C", status: "Verified" }
                 ].map((item, i) => (
                   <div key={i} className="flex justify-between items-center group">
                      <div>
                        <p className="text-[10px] font-bold text-[#8A93A3] uppercase tracking-tighter">{item.label}</p>
                        <p className="text-xs font-mono text-white group-hover:text-[#00A3FF] transition-colors cursor-pointer">{item.value}</p>
                      </div>
                      <span className="text-[8px] font-black text-[#00D98F] uppercase tracking-widest bg-[#00D98F]/5 px-1.5 py-0.5 rounded border border-[#00D98F]/10">
                        {item.status}
                      </span>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </main>
  );
}
