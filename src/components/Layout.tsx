import React from 'react';
import { LayoutDashboard, Cpu, Network, BarChart3, Settings, Bell, Search, HelpCircle, Bolt, LogOut } from 'lucide-react';
import { useLuminaStore } from '../store/useLuminaStore';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

export const Sidebar = () => {
  const { activeTab, setActiveTab } = useLuminaStore();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'infrastructure', label: 'Infrastructure', icon: Network },
    { id: 'alerts', label: 'System Alerts', icon: Bell },
    { id: 'analytics', label: 'AI Insights', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-20 hover:w-64 transition-all duration-300 ease-in-out bg-slate-900/50 border-r border-white/5 flex flex-col z-50 group">
      <div className="p-6 flex items-center gap-4 overflow-hidden whitespace-nowrap">
        <div className="size-10 bg-primary rounded-lg flex items-center justify-center shrink-0 neon-glow-primary">
          <Bolt className="text-white size-6" />
        </div>
        <span className="text-xl font-bold tracking-tight opacity-0 group-hover:opacity-100 transition-opacity">Lumina Core</span>
      </div>
      
      <nav className="flex-1 px-4 mt-6 space-y-2 overflow-hidden">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "flex items-center gap-4 p-3 rounded-lg w-full transition-all text-slate-400 hover:bg-white/5 hover:text-white",
              activeTab === item.id && "bg-primary/10 text-primary border border-primary/20"
            )}
          >
            <item.icon className="size-6 shrink-0" />
            <span className="font-medium opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 overflow-hidden">
        <button className="flex items-center gap-4 p-2 rounded-lg text-slate-400 hover:bg-white/5 transition-colors w-full">
          <HelpCircle className="size-6 shrink-0" />
          <span className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">Support</span>
        </button>
      </div>
    </aside>
  );
};

export const Header = () => {
  const { user, signOut } = useAuth();

  return (
    <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-background-dark/50 backdrop-blur-md">
      <div className="flex items-center gap-6">
        <h2 className="text-xl font-bold tracking-tight">Intelligence Center</h2>
        <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-slate-900/40 border border-white/5 rounded-full w-96">
          <Search className="size-4 text-slate-400" />
          <input 
            type="text" 
            className="bg-transparent border-none focus:ring-0 text-sm w-full placeholder:text-slate-500 text-white" 
            placeholder="Search clusters, nodes or logs..." 
          />
          <span className="text-[10px] text-slate-500 border border-slate-700 px-1.5 py-0.5 rounded">⌘K</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="size-10 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 transition-colors relative">
          <Bell className="size-5" />
          <span className="absolute top-2.5 right-2.5 size-2 bg-primary rounded-full ring-2 ring-background-dark"></span>
        </button>
        <div className="h-10 w-[1px] bg-white/10 mx-2"></div>
        <div className="flex items-center gap-3 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold truncate max-w-[150px]">{user?.email}</p>
            <p className="text-[10px] text-primary font-medium">Authorized User</p>
          </div>
          <button 
            onClick={() => signOut()}
            className="size-9 rounded-lg bg-white/5 hover:bg-red-500/20 hover:text-red-400 flex items-center justify-center border border-white/5 transition-all"
            title="Sign Out"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
