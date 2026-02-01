// C.U.T.E UI Store - Mustafa Kemal Çıngıl
import { create } from 'zustand';

type View = 'home' | 'create' | 'session' | 'history' | 'templates' | 'settings';
type Theme = 'dark' | 'light';

interface UIState {
  currentView: View;
  theme: Theme;
  sidebarOpen: boolean;
  modalOpen: string | null;
  notifications: Notification[];
  
  setView: (view: View) => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export const useUIStore = create<UIState>((set, get) => ({
  currentView: 'home',
  theme: 'dark',
  sidebarOpen: true,
  modalOpen: null,
  notifications: [],

  setView: (currentView) => set({ currentView }),
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  openModal: (modalId) => set({ modalOpen: modalId }),
  closeModal: () => set({ modalOpen: null }),

  addNotification: (notification) => {
    const id = crypto.randomUUID();
    const newNotification = { ...notification, id };
    set({ notifications: [...get().notifications, newNotification] });
    
    if (notification.duration !== 0) {
      setTimeout(() => {
        get().removeNotification(id);
      }, notification.duration || 5000);
    }
  },

  removeNotification: (id) => {
    set({ notifications: get().notifications.filter((n) => n.id !== id) });
  },

  clearNotifications: () => set({ notifications: [] }),
}));
