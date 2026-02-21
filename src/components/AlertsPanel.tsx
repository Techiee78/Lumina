import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Info, Filter, Search, MoreVertical } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface Alert {
  id: number;
  node_id: number;
  node_name: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  status: 'active' | 'resolved';
  created_at: string;
}

export const AlertsPanel: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning'>('all');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/alerts');
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (id: number) => {
    try {
      await fetch(`/api/alerts/${id}/resolve`, { method: 'POST' });
      setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'all') return true;
    return a.severity === filter;
  });

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'warning': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      default: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System Alerts</h1>
          <p className="text-zinc-400 text-sm">Monitor and manage infrastructure anomalies</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800">
            {(['all', 'critical', 'warning'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                  filter === f 
                    ? "bg-zinc-800 text-white shadow-sm" 
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <button className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-bottom border-zinc-800/50 bg-zinc-900/30">
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Node</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Message</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">Loading alerts...</td>
                </tr>
              ) : filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">No active alerts found</td>
                </tr>
              ) : (
                filteredAlerts.map((alert) => (
                  <motion.tr 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={alert.id} 
                    className="hover:bg-zinc-800/20 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-bold uppercase tracking-wider",
                        getSeverityStyles(alert.severity)
                      )}>
                        {getSeverityIcon(alert.severity)}
                        {alert.severity}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-white">{alert.node_name}</div>
                      <div className="text-[10px] text-zinc-500 font-mono">ID: {alert.node_id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-zinc-300 max-w-xs truncate">{alert.message}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-zinc-400">
                        {format(new Date(alert.created_at), 'MMM d, HH:mm:ss')}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={cn(
                        "inline-flex items-center gap-1 text-xs",
                        alert.status === 'resolved' ? "text-emerald-400" : "text-amber-400"
                      )}>
                        {alert.status === 'resolved' ? <CheckCircle className="w-3 h-3" /> : <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
                        {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {alert.status === 'active' ? (
                        <button 
                          onClick={() => resolveAlert(alert.id)}
                          className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors px-3 py-1 border border-zinc-800 rounded hover:border-zinc-700"
                        >
                          Resolve
                        </button>
                      ) : (
                        <button className="text-zinc-600 cursor-not-allowed">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
