import { create } from 'zustand';

interface LuminaState {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  telemetry: any[];
  telemetryHistory: any[];
  setTelemetry: (data: any[]) => void;
}

export const useLuminaStore = create<LuminaState>((set) => ({
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  telemetry: [],
  telemetryHistory: [],
  setTelemetry: (data) => set((state) => {
    const avgGpuLoad = data.reduce((acc, curr) => acc + curr.gpuLoad, 0) / data.length;
    const newHistory = [...state.telemetryHistory, { timestamp: new Date().toLocaleTimeString(), gpuLoad: avgGpuLoad }].slice(-30);
    return { telemetry: data, telemetryHistory: newHistory };
  }),
}));
