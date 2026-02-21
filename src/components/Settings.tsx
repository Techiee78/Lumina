import React, { useState } from 'react';
import { Save, User, Shield, Bell, Globe, Database, Cpu } from 'lucide-react';
import { motion } from 'motion/react';

export const Settings: React.FC = () => {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
        <p className="text-slate-400 mt-1">Configure your Lumina environment and security protocols</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-1">
          <button className="w-full text-left px-4 py-2 rounded-lg bg-primary/10 text-primary font-bold text-sm flex items-center gap-3">
            <User className="size-4" /> Profile & Account
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg text-slate-400 hover:bg-white/5 font-medium text-sm flex items-center gap-3">
            <Shield className="size-4" /> Security & Access
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg text-slate-400 hover:bg-white/5 font-medium text-sm flex items-center gap-3">
            <Bell className="size-4" /> Notifications
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg text-slate-400 hover:bg-white/5 font-medium text-sm flex items-center gap-3">
            <Globe className="size-4" /> Network Config
          </button>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="glass-panel p-6 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Database className="size-5 text-primary" /> 
              Infrastructure Preferences
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <p className="font-bold text-sm">Auto-Scale Compute</p>
                  <p className="text-xs text-slate-500">Automatically provision nodes when load exceeds 85%</p>
                </div>
                <div className="size-10 bg-emerald-500/20 rounded-full border border-emerald-500/30 flex items-center justify-center">
                  <div className="size-4 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]"></div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <p className="font-bold text-sm">Predictive Maintenance</p>
                  <p className="text-xs text-slate-500">Enable AI-driven hardware failure forecasting</p>
                </div>
                <div className="size-10 bg-primary/20 rounded-full border border-primary/30 flex items-center justify-center">
                  <div className="size-4 bg-primary rounded-full shadow-[0_0_10px_#7c3aed]"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Cpu className="size-5 text-accent-cyan" /> 
              Telemetry Dashboard
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Refresh Interval (ms)</label>
                <input 
                  type="number" 
                  defaultValue={1000}
                  className="w-full bg-slate-900/50 border border-white/5 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <input type="checkbox" defaultChecked className="size-4 rounded border-white/10 bg-white/5 text-primary focus:ring-primary" />
                <span className="text-sm text-slate-300">Enable real-time WebSocket streaming</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button 
              onClick={handleSave}
              className="bg-primary text-white font-bold px-8 py-3 rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-all neon-glow-primary"
            >
              {saved ? 'Settings Saved!' : (
                <>
                  <Save className="size-4" /> Save Configuration
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
