import React, { createContext, useContext, useState, useCallback } from 'react';

export interface ToastItem {
  id: string;
  type?: 'success' | 'info' | 'warning' | 'error';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

interface NotificationContextType {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
  showSuccess: (message: string, actionLabel?: string, onAction?: () => void) => void;
  showError: (message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addToast = useCallback((toastIn: Omit<ToastItem, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const toast: ToastItem = { ...toastIn, id };
    setToasts(prev => [toast, ...prev]);

    const duration = toast.duration || (toast.actionLabel ? 6000 : 3500);
    setTimeout(() => {
      removeToast(id);
    }, duration);
  }, [removeToast]);

  const showSuccess = useCallback((message: string, actionLabel?: string, onAction?: () => void) => {
    addToast({ type: 'success', message, actionLabel, onAction });
  }, [addToast]);

  const showError = useCallback((message: string) => {
    addToast({ type: 'error', message });
  }, [addToast]);

  return (
    <NotificationContext.Provider value={{ toasts, addToast, removeToast, showSuccess, showError }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
  return ctx;
};
