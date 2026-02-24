import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useLuminaStore } from '../store/useLuminaStore';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';
import { TrendingUp, Activity, Database, Zap, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export const Dashboard = () => {
  const { telemetry, telemetryHistory, setTelemetry } = useLuminaStore();
  const [nodes, setNodes] = useState<any[]>([]);

  useEffect(() => {
    const socket = io();
    socket.on('telemetry', (data) => {
      setTelemetry(data);
    });

    fetch('/api/nodes')
      .then(res => res.json())
      .then(setNodes);

    return () => {
      socket.disconnect();
    };
  }, []);

  const stats = [
    { label: 'Total Compute', value: '1.2 PFLOPS', change: '+12.4%', icon: Zap, color: 'primary' },
    { label: 'Active Nodes', value: '4,096', change: 'Stable', icon: Activity, color: 'accent-cyan' },
    { label: 'Memory Usage', value: '84.2 TB', change: 'Peak usage', icon: Database, color: 'accent-purple' },
    { label: 'Optimization', value: '98.2%', change: 'AI-Driven', icon: TrendingUp, color: 'primary' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.label} 
            className="glass-panel p-6 rounded-xl relative overflow-hidden group"
          >
            <div className={`absolute -right-4 -top-4 size-24 bg-${stat.color}/10 rounded-full blur-2xl group-hover:bg-${stat.color}/20 transition-all`}></div>
            <p className="text-slate-400 text-sm font-medium mb-1 flex items-center gap-2">
              <stat.icon className="size-3" /> {stat.label}
            </p>
            <h3 className="text-3xl font-bold tracking-tight">{stat.value}</h3>
            <p className="text-emerald-400 text-xs font-medium mt-2 flex items-center gap-1">
              {stat.change}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="glass-panel p-8 rounded-xl flex flex-col items-center justify-center text-center">
          <h4 className="text-lg font-bold mb-6 w-full text-left">System Health Score</h4>
          <div className="relative size-48">
            <svg className="size-full" viewBox="0 0 36 36">
              <circle className="stroke-slate-800" cx="18" cy="18" fill="none" r="16" strokeWidth="2.5"></circle>
              <circle 
                className="stroke-primary" 
                cx="18" cy="18" fill="none" r="16" 
                strokeDasharray="94, 100" 
                strokeLinecap="round" 
                strokeWidth="2.5"
              ></circle>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold">94%</span>
              <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-bold">Optimal</span>
            </div>
          </div>
          <p className="mt-8 text-slate-400 text-sm">All GPU clusters reporting nominal operating temperatures and latency.</p>
        </div>

        <div className="lg:col-span-2 glass-panel p-8 rounded-xl flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className="text-lg font-bold">Neural Pulse Cluster</h4>
              <p className="text-slate-500 text-sm">Real-time GPU Load Metrics</p>
            </div>
          </div>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryHistory}>
                <defs>
                  <linearGradient id="colorGpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6961ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6961ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="timestamp" hide />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#100f23', border: '1px solid rgba(105,97,255,0.2)' }}
                  itemStyle={{ color: '#6961ff' }}
                />
                <Area type="monotone" dataKey="gpuLoad" stroke="#6961ff" fillOpacity={1} fill="url(#colorGpu)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 glass-panel rounded-xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h4 className="text-lg font-bold">Active Compute Nodes</h4>
            <button className="text-primary text-xs font-bold hover:underline">View All Nodes</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-[10px] uppercase tracking-wider font-bold text-slate-400">
                <tr>
                  <th className="px-6 py-4">Node ID</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Workload</th>
                  <th className="px-6 py-4 text-right">Throughput</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {nodes.map((node) => (
                  <tr key={node.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 font-mono text-xs text-slate-300">{node.name}</td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20">
                        <span className="size-1 rounded-full bg-emerald-400 animate-pulse"></span> ONLINE
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-32 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-500" 
                          style={{ width: `${telemetry.find(t => t.nodeId === node.id)?.gpuLoad || 0}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-xs font-bold text-slate-400">
                      {(telemetry.find(t => t.nodeId === node.id)?.throughput || 0).toFixed(1)} GB/s
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl border border-primary/20 bg-primary/5 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <CheckCircle2 className="text-primary size-5" />
            <h4 className="text-lg font-bold">Predictive Intelligence</h4>
          </div>
          <div className="flex-1 space-y-6">
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-slate-400">Failure Probability</span>
                <span className="text-rose-400">0.02%</span>
              </div>
              <div className="h-3 w-full bg-slate-800 rounded-full p-0.5">
                <div className="h-full bg-emerald-500 rounded-full w-[2%] shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 italic">Based on thermal trends and power variance logs.</p>
            </div>
            <div className="p-4 rounded-lg bg-white/5 border border-white/5">
              <h5 className="text-xs font-bold text-primary mb-2 flex items-center gap-2">
                <Zap className="size-3" /> Optimization Tip
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                Cluster Beta is under-utilized. Migrating training task <span className="text-primary">Llama3-8B-Run</span> could reduce core temps by 4°C.
              </p>
              <button className="w-full mt-4 py-2 bg-primary/20 border border-primary/30 rounded text-[10px] font-bold hover:bg-primary transition-colors">
                APPLY OPTIMIZATION
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
