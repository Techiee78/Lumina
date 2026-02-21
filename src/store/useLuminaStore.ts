import { create } from 'zustand';

interface LuminaState {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  telemetry: any[];
  setTelemetry: (data: any[]) => void;
}

export const useLuminaStore = create<LuminaState>((set) => ({
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  telemetry: [],
  setTelemetry: (data) => set({ telemetry: data }),
}));
