import React from 'react';
import { Sidebar, Header } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { AlertsPanel } from './components/AlertsPanel';
import { Infrastructure } from './components/Infrastructure';
import { Settings } from './components/Settings';
import { Auth } from './components/Auth';
import { useLuminaStore } from './store/useLuminaStore';
import { useAuth } from './contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3 } from 'lucide-react';
import { Toaster } from 'sonner';

export default function App() {
  const { activeTab } = useLuminaStore();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center">
        <div className="size-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'infrastructure':
        return <Infrastructure />;
      case 'alerts':
        return <AlertsPanel />;
      case 'settings':
        return <Settings />;
      case 'analytics':
        return (
          <div className="p-8 flex flex-col items-center justify-center h-full text-center">
            <div className="size-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 border border-primary/20">
              <BarChart3 className="size-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-4">AI Insights Engine</h2>
            <p className="text-slate-400 max-w-md">
              The predictive intelligence module is currently training on your infrastructure telemetry. 
              Real-time failure forecasting and optimization recommendations will be available shortly.
            </p>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-background-dark text-slate-100 overflow-hidden">
      <Toaster theme="dark" position="top-right" />
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1 overflow-hidden flex flex-col"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-primary/10 bg-background-dark/80 backdrop-blur-md px-6 py-2 flex items-center justify-between z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-accent-cyan shadow-[0_0_8px_#00f5ff]"></span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">AI Core: Online</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-accent-cyan shadow-[0_0_8px_#00f5ff]"></span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Data Stream: Stable</span>
          </div>
        </div>
        <div className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
          Lumina Systems © 2024 Predictive Intelligence Division
        </div>
      </footer>
    </div>
  );
}
