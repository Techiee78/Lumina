import React, { useEffect, useState } from 'react';
import { Cpu, Database, Activity, Server, Search, Plus, Loader2, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useLuminaStore } from '../store/useLuminaStore';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

interface Node {
  id: string;
  name: string;
  cpu: number;
  memory: number;
  status: string;
  created_at: string;
}

export const Infrastructure: React.FC = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNodeName, setNewNodeName] = useState('');
  const [isInserting, setIsInserting] = useState(false);
  const { user } = useAuth();
  const { telemetry } = useLuminaStore();

  useEffect(() => {
    fetchNodes();
  }, [user]);

  const fetchNodes = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('nodes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNodes(data || []);
    } catch (err: any) {
      toast.error('Failed to fetch infrastructure: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newNodeName.trim()) return;
    
    setIsInserting(true);
    try {
      const { error } = await supabase.from('nodes').insert({
        user_id: user.id,
        name: newNodeName,
        cpu: Math.floor(Math.random() * 71) + 20,
        memory: Math.floor(Math.random() * 71) + 20,
        status: 'healthy'
      });

      if (error) throw error;
      
      toast.success('Node provisioned successfully');
      setNewNodeName('');
      setIsModalOpen(false);
      fetchNodes();
    } catch (err: any) {
      toast.error('Failed to provision node: ' + err.message);
    } finally {
      setIsInserting(false);
    }
  };

  return (
    <div className="space-y-6 p-8 overflow-y-auto custom-scrollbar flex-1">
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
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black text-sm font-bold rounded-lg hover:bg-emerald-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Provision Node
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Nodes', value: nodes.length, icon: Server, color: 'text-blue-400' },
          { label: 'Active Compute', value: nodes.filter(n => n.status === 'healthy').length, icon: Cpu, color: 'text-emerald-400' },
          { label: 'Storage Units', value: nodes.length, icon: Database, color: 'text-purple-400' },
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

      <div className="glass-panel overflow-hidden min-h-[400px] flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-sm">Synchronizing infrastructure state...</p>
          </div>
        ) : nodes.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-6 border border-zinc-800">
              <Server className="w-8 h-8 text-zinc-700" />
            </div>
            <h5 className="text-xl font-bold mb-2">No infrastructure nodes yet</h5>
            <p className="text-zinc-500 text-sm max-w-xs mb-8">
              Your neural compute grid is currently empty. Provision your first node to start processing workloads.
            </p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-emerald-500 text-black font-bold rounded-lg hover:bg-emerald-400 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Provision First Node
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-bottom border-zinc-800/50 bg-zinc-900/30">
                  <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Node Name</th>
                  <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">CPU</th>
                  <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Memory</th>
                  <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {nodes.map((node) => (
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
                          node.status === 'healthy' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-red-500"
                        )} />
                        <span className="text-sm font-medium text-white">{node.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border",
                        node.status === 'healthy' ? "text-emerald-400 border-emerald-400/20 bg-emerald-400/5" : "text-red-400 border-red-400/20 bg-red-400/5"
                      )}>
                        {node.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden max-w-[80px]">
                          <div 
                            className={cn(
                              "h-full transition-all duration-500",
                              node.cpu > 80 ? "bg-red-500" : node.cpu > 50 ? "bg-amber-500" : "bg-emerald-500"
                            )}
                            style={{ width: `${node.cpu}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-zinc-400">{node.cpu}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden max-w-[80px]">
                          <div 
                            className={cn(
                              "h-full transition-all duration-500",
                              node.memory > 80 ? "bg-red-500" : node.memory > 50 ? "bg-amber-500" : "bg-emerald-500"
                            )}
                            style={{ width: `${node.memory}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-zinc-400">{node.memory}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-zinc-500">{new Date(node.created_at).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-zinc-500 hover:text-white transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Provision Node Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-panel p-8 rounded-2xl border border-emerald-500/20 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">Provision New Node</h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              <form onSubmit={handleAddNode} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest ml-1">Node Identifier</label>
                  <input 
                    type="text" 
                    required
                    autoFocus
                    value={newNodeName}
                    onChange={(e) => setNewNodeName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
                    placeholder="e.g. compute-cluster-alpha-01"
                  />
                </div>

                <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Auto-Allocated Resources</span>
                    <Cpu className="w-3 h-3 text-emerald-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-zinc-400 uppercase">CPU Cores</p>
                      <p className="text-sm font-bold text-white">Dynamic Allocation</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-zinc-400 uppercase">Memory</p>
                      <p className="text-sm font-bold text-white">VRAM Optimized</p>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isInserting || !newNodeName.trim()}
                  className="w-full bg-emerald-500 text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isInserting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Initializing Node...
                    </>
                  ) : (
                    <>
                      Confirm Provisioning
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MoreVertical = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
  </svg>
);
