import React, { useEffect, useState } from 'react';
import { Cpu, Database, Activity, Server, Search, Filter, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useLuminaStore } from '../store/useLuminaStore';

interface Node {
  id: number;
  name: string;
  type: string;
  status: 'online' | 'offline' | 'maintenance';
  ip_address: string;
  region: string;
}

export const Infrastructure: React.FC = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const { telemetry } = useLuminaStore();

  useEffect(() => {
    fetchNodes();
  }, []);

  const fetchNodes = async () => {
    try {
      const response = await fetch('/api/nodes');
      const data = await response.json();
      setNodes(data);
    } catch (error) {
      console.error('Error fetching nodes:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Infrastructure Inventory</h1>
          <p className="text-zinc-400 text-sm">Real-time status of all compute and storage nodes</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search nodes..."
              className="bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500/50 w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black text-sm font-bold rounded-lg hover:bg-emerald-400 transition-colors">
            <Server className="w-4 h-4" />
            Provision Node
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Nodes', value: nodes.length, icon: Server, color: 'text-blue-400' },
          { label: 'Active Compute', value: nodes.filter(n => (n.type || 'compute') === 'compute').length, icon: Cpu, color: 'text-emerald-400' },
          { label: 'Storage Units', value: nodes.filter(n => (n.type || 'compute') === 'storage').length, icon: Database, color: 'text-purple-400' },
          { label: 'Avg. Latency', value: '14ms', icon: Activity, color: 'text-amber-400' },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-4 flex items-center gap-4">
            <div className={cn("p-3 rounded-xl bg-zinc-900 border border-zinc-800", stat.color)}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-bold text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-bottom border-zinc-800/50 bg-zinc-900/30">
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Node Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Region</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">IP Address</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Load</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-zinc-500">Loading infrastructure data...</td>
                </tr>
              ) : (
                nodes.map((node) => {
                  const nodeTelemetry = telemetry.find(t => t.nodeId === node.id);
                  const load = nodeTelemetry ? nodeTelemetry.gpuLoad : Math.floor(Math.random() * 40) + 20;
                  
                  return (
                    <motion.tr 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      key={node.id} 
                      className="hover:bg-zinc-800/20 transition-colors group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-2 h-2 rounded-full",
                            node.status === 'online' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : 
                            node.status === 'offline' ? "bg-red-500" : "bg-amber-500"
                          )} />
                          <span className="text-sm font-medium text-white">{node.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-zinc-400 uppercase">{node.type || 'compute'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border",
                          node.status === 'online' ? "text-emerald-400 border-emerald-400/20 bg-emerald-400/5" :
                          node.status === 'offline' ? "text-red-400 border-red-400/20 bg-red-400/5" :
                          "text-amber-400 border-amber-400/20 bg-amber-400/5"
                        )}>
                          {node.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-zinc-400">{node.region}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-zinc-500">{node.ip_address}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden max-w-[80px]">
                            <div 
                              className={cn(
                                "h-full transition-all duration-500",
                                load > 80 ? "bg-red-500" : load > 50 ? "bg-amber-500" : "bg-emerald-500"
                              )}
                              style={{ width: `${load}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-zinc-400">{load}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-zinc-500 hover:text-white transition-colors">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const MoreVertical = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
  </svg>
);
