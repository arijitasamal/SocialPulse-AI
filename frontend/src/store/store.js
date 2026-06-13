import { create } from 'zustand'

export const useStore = create((set) => ({
  // --- Auth Slice ---
  user: JSON.parse(localStorage.getItem('sp_user') || 'null'),
  token: localStorage.getItem('sp_token') || null,
  isAuthenticated: !!localStorage.getItem('sp_token'),
  
  login: (user, token) => {
    localStorage.setItem('sp_user', JSON.stringify(user));
    localStorage.setItem('sp_token', token);
    set({ user, token, isAuthenticated: true });
  },
  
  logout: () => {
    localStorage.removeItem('sp_user');
    localStorage.removeItem('sp_token');
    set({ user: null, token: null, isAuthenticated: false, history: [], datasets: [] });
  },
  
  updateUser: (updatedUser) => {
    localStorage.setItem('sp_user', JSON.stringify(updatedUser));
    set({ user: updatedUser });
  },
  
  // --- UI Slice ---
  sidebarOpen: true,
  commandPaletteOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  
  // --- Analysis & Datasets Cache Slice ---
  history: [],
  datasets: [],
  
  setHistory: (history) => set({ history }),
  addAnalysisToHistory: (analysis) => set((state) => ({ 
    history: [analysis, ...state.history].slice(0, 100) 
  })),
  
  setDatasets: (datasets) => set({ datasets }),
  addDataset: (dataset) => set((state) => ({ 
    datasets: [dataset, ...state.datasets] 
  })),
  updateDatasetStatus: (id, status, rowCount) => set((state) => ({
    datasets: state.datasets.map(d => d.id === id ? { ...d, status, row_count: rowCount || d.row_count } : d)
  }))
}))
export default useStore;
