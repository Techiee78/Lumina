import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useLuminaStore } from '../store/useLuminaStore';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Activity, Database, Zap, Plus, X, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Node {
  id: string;
  name: string;
  cpu: number;
  memory: number;
  status: string;
  created_at: string;
}

export const Dashboard = () => {
  const { telemetry, telemetryHistory, setTelemetry } = useLuminaStore();
  const { user } = useAuth();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newNodeName, setNewNodeName] = useState('');
  const [isInserting, setIsInserting] = useState(false);

  useEffect(() => {
    const socket = io();
    socket.on('telemetry', (data) => {
      setTelemetry(data);
    });

    fetchNodes();

    return () => {
      socket.disconnect();
    };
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
      toast.error('Failed to fetch nodes: ' + err.message);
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
        cpu: Math.floor(Math.random() * 71) + 20, // 20-90
        memory: Math.floor(Math.random() * 71) + 20, // 20-90
        status: 'healthy'
      });

      if (error) throw error;
      
      toast.success('Node provisioned successfully');
      setNewNodeName('');
      setIsModalOpen(false);
      fetchNodes();
    } catch (err: any) {
      toast.error('Failed to add node: ' + err.message);
    } finally {
      setIsInserting(false);
    }
  };

  const stats = [
    { label: 'Total Compute', value: '1.2 PFLOPS', change: '+12.4%', icon: Zap, color: 'primary' },
    { label: 'Active Nodes', value: nodes.length.toLocaleString(), change: 'Stable', icon: Activity, color: 'accent-cyan' },
    { label: 'Memory Usage', value: '84.2 TB', change: 'Peak usage', icon: Database, color: 'accent-purple' },
    { label: 'Optimization', value: '98.2%', change: 'AI-Driven', icon: TrendingUp, color: 'primary' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Infrastructure Dashboard</h2>
          <p className="text-slate-400 text-sm">Real-time monitoring of your neural compute clusters</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-primary/90 transition-all neon-glow-primary"
        >
          <Plus className="size-4" />
          Provision New Node
        </button>
      </div>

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
        <div className="xl:col-span-2 glass-panel rounded-xl overflow-hidden flex flex-col min-h-[400px]">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h4 className="text-lg font-bold">Active Compute Nodes</h4>
            <button className="text-primary text-xs font-bold hover:underline">View All Nodes</button>
          </div>
          
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-4">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-sm font-medium">Synchronizing with neural grid...</p>
            </div>
          ) : nodes.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <div className="size-16 bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-white/5">
                <Activity className="size-8 text-slate-600" />
              </div>
              <h5 className="text-xl font-bold mb-2">No infrastructure nodes yet</h5>
              <p className="text-slate-500 text-sm max-w-xs mb-8">
                Your neural compute grid is currently empty. Provision your first node to start processing workloads.
              </p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-primary text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-primary/90 transition-all neon-glow-primary"
              >
                <Plus className="size-4" />
                Provision First Node
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Node Name</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">CPU Utilization</th>
                    <th className="px-6 py-4">Memory Load</th>
                    <th className="px-6 py-4 text-right">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {nodes.map((node) => (
                    <tr key={node.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 font-mono text-xs text-slate-300">{node.name}</td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20">
                          <span className="size-1 rounded-full bg-emerald-400 animate-pulse"></span> {node.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all duration-500" 
                              style={{ width: `${node.cpu}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">{node.cpu}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-accent-purple transition-all duration-500" 
                              style={{ width: `${node.memory}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">{node.memory}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-[10px] font-bold text-slate-500">
                        {new Date(node.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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

      {/* Provision Node Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-background-dark/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md glass-panel p-8 rounded-2xl border border-primary/20 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Provision New Node</h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                >
                  <X className="size-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleAddNode} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Node Identifier</label>
                  <input 
                    type="text" 
                    required
                    autoFocus
                    value={newNodeName}
                    onChange={(e) => setNewNodeName(e.target.value)}
                    className="w-full bg-slate-900/50 border border-white/5 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
                    placeholder="e.g. compute-cluster-alpha-01"
                  />
                </div>

                <div className="p-4 rounded-lg bg-primary/5 border border-primary/10 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Auto-Allocated Resources</span>
                    <Zap className="size-3 text-primary" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase">CPU Cores</p>
                      <p className="text-sm font-bold">Dynamic Allocation</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-400 uppercase">Memory</p>
                      <p className="text-sm font-bold">VRAM Optimized</p>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isInserting || !newNodeName.trim()}
                  className="w-full bg-primary text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-primary/90 transition-all neon-glow-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isInserting ? (
                    <>
                      <Loader2 className="size-5 animate-spin" />
                      Initializing Node...
                    </>
                  ) : (
                    <>
                      Confirm Provisioning
                      <ArrowRight className="size-4" />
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

const ArrowRight = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
  </svg>
);

