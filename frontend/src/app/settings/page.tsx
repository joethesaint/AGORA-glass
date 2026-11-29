'use client';

import { useState, useEffect } from 'react';
import { Save, RotateCcw, Bell, Wifi, Palette, Shield, Info } from 'lucide-react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useWalletStore } from '@/stores/walletStore';
import { useAnalyticsStore } from '@/stores/analyticsStore';
import { triggerAlert } from '@/components/AlertSystem';

interface SettingsSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const SettingsSection = ({ title, icon, children }: SettingsSectionProps) => (
  <div className="agora-card p-5 space-y-4">
    <div className="flex items-center gap-3 pb-3 border-b border-white/5">
      <div className="text-[#00A3FF]">{icon}</div>
      <h2 className="text-base font-bold text-white uppercase tracking-wider">{title}</h2>
    </div>
    <div className="space-y-1">
      {children}
    </div>
  </div>
);

interface ToggleProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const Toggle = ({ label, description, checked, onChange }: ToggleProps) => (
  <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/[0.02] transition-colors border border-transparent hover:border-white/5 group">
    <div className="space-y-0.5">
      <p className="text-sm font-semibold text-white/90 group-hover:text-white transition-colors">{label}</p>
      <p className="text-[11px] text-[#8A93A3]">{description}</p>
    </div>
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full transition-all duration-300 ease-in-out ${
        checked ? 'bg-[#00A3FF] shadow-[0_0_10px_rgba(0,163,255,0.4)]' : 'bg-white/10'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-3 h-3 transform bg-white rounded-full transition-all duration-300 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

interface SliderProps {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}

const Slider = ({ label, description, value, min, max, step, unit, onChange }: SliderProps) => (
  <div className="p-3 rounded-xl hover:bg-white/[0.02] transition-colors border border-transparent hover:border-white/5 group space-y-3">
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-white/90 group-hover:text-white transition-colors">{label}</p>
        <p className="text-[11px] text-[#8A93A3]">{description}</p>
      </div>
      <span className="text-sm font-mono font-bold text-[#00A3FF] bg-[#00A3FF]/10 px-2 py-0.5 rounded">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00A3FF]"
    />
  </div>
);

interface InputProps {
  label: string;
  description: string;
  value: string;
  placeholder?: string;
  type?: string;
  onChange: (value: string) => void;
}

const Input = ({ label, description, value, placeholder, type = 'text', onChange }: InputProps) => (
  <div className="p-3 rounded-xl hover:bg-white/[0.02] transition-colors border border-transparent hover:border-white/5 group space-y-2">
    <div className="space-y-0.5">
      <p className="text-sm font-semibold text-white/90 group-hover:text-white transition-colors">{label}</p>
      <p className="text-[11px] text-[#8A93A3]">{description}</p>
    </div>
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-white text-xs font-mono placeholder-white/20 focus:outline-none focus:border-[#00A3FF]/50 transition-all"
    />
  </div>
);

const colorOptions = [
  { value: '#00A3FF', label: 'Blue' },
  { value: '#00D98F', label: 'Green' },
  { value: '#d4ff3e', label: 'Neon' },
  { value: '#FF6B35', label: 'Orange' },
  { value: '#FF3B3B', label: 'Red' },
  { value: '#A855F7', label: 'Purple' },
];

export default function SettingsPage() {
  const { setOnboarded } = useWalletStore();
  const { clearHistory } = useAnalyticsStore();

  // Connection Settings
  const [wsUrl, setWsUrl] = useState('ws://localhost:8765');
  const [autoReconnect, setAutoReconnect] = useState(true);
  const [reconnectInterval, setReconnectInterval] = useState(3);

  // Notification Settings
  const [marginAlerts, setMarginAlerts] = useState(true);
  const [rescueAlerts, setRescueAlerts] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastEnabled, setToastEnabled] = useState(true);

  // Risk Settings
  const [marginThreshold, setMarginThreshold] = useState(0.15);
  const [criticalMargin, setCriticalMargin] = useState(0.08);
  const [maxLeverage, setMaxLeverage] = useState(5);
  const [autoDeleverage, setAutoDeleverage] = useState(false);

  // Appearance Settings
  const [accentColor, setAccentColor] = useState('#00A3FF');
  const [compactMode, setCompactMode] = useState(false);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('agora-settings');
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (p.connection) {
          setWsUrl(p.connection.wsUrl || 'ws://localhost:8765');
          setAutoReconnect(p.connection.autoReconnect !== false);
          setReconnectInterval(p.connection.reconnectInterval || 3);
        }
        if (p.notifications) {
          setMarginAlerts(p.notifications.marginAlerts !== false);
          setRescueAlerts(p.notifications.rescueAlerts !== false);
          setPriceAlerts(!!p.notifications.priceAlerts);
          setSoundEnabled(p.notifications.soundEnabled !== false);
          setToastEnabled(p.notifications.toastEnabled !== false);
        }
        if (p.risk) {
          setMarginThreshold(p.risk.marginThreshold || 0.15);
          setCriticalMargin(p.risk.criticalMargin || 0.08);
          setMaxLeverage(p.risk.maxLeverage || 5);
          setAutoDeleverage(!!p.risk.autoDeleverage);
        }
        if (p.appearance) {
          setAccentColor(p.appearance.accentColor || '#00A3FF');
          setCompactMode(!!p.appearance.compactMode);
          setAnimationsEnabled(p.appearance.animationsEnabled !== false);
        }
      } catch (e) {}
    }
  }, []);

  const handleSave = () => {
    const settings = {
      connection: { wsUrl, autoReconnect, reconnectInterval },
      notifications: { marginAlerts, rescueAlerts, priceAlerts, soundEnabled, toastEnabled },
      risk: { marginThreshold, criticalMargin, maxLeverage, autoDeleverage },
      appearance: { accentColor, compactMode, animationsEnabled },
    };
    localStorage.setItem('agora-settings', JSON.stringify(settings));
    document.documentElement.style.setProperty('--accent', accentColor);
    
    triggerAlert({
      type: 'success',
      title: 'Settings Saved',
      message: 'Dashboard configuration updated.',
      severity: 'low'
    });
  };

  const handleReset = () => {
    if (confirm('Full factory reset will clear all sessions and history. Continue?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <ProtectedRoute>
      <main className="p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
            <p className="text-sm text-[#8A93A3] mt-1">Configure your Sentinel terminal preferences</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => {
                 if (confirm('Clear local history and cache?')) {
                   clearHistory();
                   triggerAlert({ type: 'system', title: 'Cache Cleared', message: 'Local signal history removed.', severity: 'low' });
                 }
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-[#8A93A3] border border-white/5 rounded-lg hover:border-white/20 transition-colors"
            >
              <RotateCcw size={14} />
              Clear Cache
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-3 px-6 py-2.5 bg-[#00A3FF] text-white rounded-xl font-bold text-sm hover:bg-[#008BDB] transition-all shadow-[0_0_20px_rgba(0,163,255,0.3)] active:scale-95"
            >
              <Save size={14} />
              Save Changes
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <SettingsSection title="About AGORA-glass" icon={<Info size={20} />}>
               <div className="p-4 space-y-4">
                  <p className="text-sm text-[#8A93A3] leading-relaxed">
                    AGORA-glass is an autonomous risk management agent. It protects perpetual futures traders from liquidations by detecting risk and injecting margin in under 500ms using Circle Gateway and Arc Network.
                  </p>
               </div>
            </SettingsSection>
          </div>

          <SettingsSection title="Connection" icon={<Wifi size={20} />}>
            <Input label="WebSocket URL" description="Sentinel bridge endpoint" value={wsUrl} onChange={setWsUrl} />
            <Toggle label="Auto-Reconnect" description="Recover lost connections" checked={autoReconnect} onChange={setAutoReconnect} />
          </SettingsSection>

          <SettingsSection title="Risk Management" icon={<Shield size={20} />}>
            <Slider label="Warning Threshold" description="Alert ratio" value={marginThreshold} min={0.05} max={0.5} step={0.01} unit="" onChange={setMarginThreshold} />
            <Slider label="Critical Level" description="Rescue ratio" value={criticalMargin} min={0.02} max={0.15} step={0.01} unit="" onChange={setCriticalMargin} />
          </SettingsSection>

          <SettingsSection title="Notifications" icon={<Bell size={20} />}>
            <Toggle label="Margin Alerts" description="Ratio warnings" checked={marginAlerts} onChange={setMarginAlerts} />
            <Toggle label="Rescue Alerts" description="Rescue ops" checked={rescueAlerts} onChange={setRescueAlerts} />
          </SettingsSection>

          <SettingsSection title="Appearance" icon={<Palette size={20} />}>
            <Toggle label="Compact Mode" description="High density UI" checked={compactMode} onChange={setCompactMode} />
          </SettingsSection>
        </div>

        <div className="bg-[#FF3B3B]/5 border border-[#FF3B3B]/20 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Shield size={18} className="text-[#FF3B3B]" />
            <h2 className="text-lg font-bold text-white uppercase tracking-tight">Danger Zone</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-black/20 rounded-xl border border-white/5 space-y-4">
               <div>
                 <p className="text-sm font-bold text-white">Reset Onboarding</p>
                 <p className="text-xs text-[#8A93A3]">Clear monitoring target and vault config.</p>
               </div>
               <button
                onClick={() => {
                  if (confirm('Reset monitoring config?')) {
                    localStorage.removeItem('agora_sentinel_config');
                    setOnboarded(false);
                    window.location.href = '/';
                  }
                }}
                className="w-full py-2 bg-[#FF3B3B]/10 text-[#FF3B3B] border border-[#FF3B3B]/20 rounded-lg font-bold text-xs hover:bg-[#FF3B3B] hover:text-white transition-all"
              >
                Reset Setup
              </button>
            </div>

            <div className="p-4 bg-black/20 rounded-xl border border-white/5 space-y-4">
               <div>
                 <p className="text-sm font-bold text-white">Factory Reset</p>
                 <p className="text-xs text-[#8A93A3]">Wipe all local data, settings, and sessions.</p>
               </div>
               <button
                onClick={handleReset}
                className="w-full py-2 bg-[#FF3B3B] text-white rounded-lg font-bold text-xs hover:bg-[#D32F2F] transition-all shadow-[0_0_20px_rgba(255,59,59,0.2)]"
              >
                Full Reset
              </button>
            </div>
          </div>
        </div>
      </main>
    </ProtectedRoute>
  );
}
