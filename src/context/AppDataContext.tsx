import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Tab, Shortcut, SecureNote, ActivityLog } from '../services/types';
import { api } from '../services/api';
import { useNotification } from './NotificationContext';

type ActiveView = 'dashboard' | 'favorites' | 'notes' | 'generator' | 'trash' | 'settings' | string; // tab_id or custom string

interface ConfirmDialogOptions {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  onConfirm: () => void;
}

interface AppDataContextType {
  tabs: Tab[];
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  activeTab?: Tab;
  shortcuts: Shortcut[];
  notes: SecureNote[];
  activityLogs: ActivityLog[];
  loading: boolean;
  refreshData: () => Promise<void>;
  
  // Modal states & editing items
  isShortcutModalOpen: boolean;
  setIsShortcutModalOpen: (open: boolean) => void;
  editingShortcut?: Shortcut;
  setEditingShortcut: (s?: Shortcut) => void;
  
  isTabModalOpen: boolean;
  setIsTabModalOpen: (open: boolean) => void;
  editingTab?: Tab;
  setEditingTab: (t?: Tab) => void;
  
  isLabelModalOpen: boolean;
  setIsLabelModalOpen: (open: boolean) => void;
  editingLabelTabId?: string;
  setEditingLabelTabId: (id?: string) => void;
  editingLabel?: any;
  setEditingLabel: (l?: any) => void;

  isNoteModalOpen: boolean;
  setIsNoteModalOpen: (open: boolean) => void;
  editingNote?: SecureNote;
  setEditingNote: (n?: SecureNote) => void;

  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;

  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;

  confirmDialog: ConfirmDialogOptions;
  showConfirmDialog: (options: Omit<ConfirmDialogOptions, 'isOpen'>) => void;
  hideConfirmDialog: () => void;

  // Global Quick Actions
  openAddShortcutModal: (tabId?: string, labelId?: string) => void;
  openCreateTabModal: () => void;
  openCreateNoteModal: () => void;
  
  // Common Actions with Undo
  deleteShortcutWithUndo: (shortcut: Shortcut) => Promise<void>;
  deleteTabWithUndo: (tab: Tab) => Promise<void>;
  deleteNoteWithUndo: (note: SecureNote) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([]);
  const [notes, setNotes] = useState<SecureNote[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [loading, setLoading] = useState<boolean>(true);

  // Modals
  const [isShortcutModalOpen, setIsShortcutModalOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<Shortcut | undefined>();

  const [isTabModalOpen, setIsTabModalOpen] = useState(false);
  const [editingTab, setEditingTab] = useState<Tab | undefined>();

  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const [editingLabelTabId, setEditingLabelTabId] = useState<string | undefined>();
  const [editingLabel, setEditingLabel] = useState<any | undefined>();

  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<SecureNote | undefined>();

  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSetActiveView = (view: ActiveView) => {
    setActiveView(view);
    setIsMobileMenuOpen(false);
  };

  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogOptions>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const { showSuccess, showError } = useNotification();

  const refreshData = useCallback(async () => {
    try {
      const [tData, sData, nData, aData] = await Promise.all([
        api.getTabs(),
        api.getShortcuts(),
        api.getNotes(),
        api.getActivityLog(30),
      ]);
      setTabs(tData);
      setShortcuts(sData);
      setNotes(nData);
      setActivityLogs(aData);
    } catch (err: any) {
      showError(`Failed to load vault data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Keyboard shortcut for Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showConfirmDialog = (options: Omit<ConfirmDialogOptions, 'isOpen'>) => {
    setConfirmDialog({ ...options, isOpen: true });
  };

  const hideConfirmDialog = () => {
    setConfirmDialog(prev => ({ ...prev, isOpen: false }));
  };

  const openAddShortcutModal = (tabId?: string, labelId?: string) => {
    setEditingShortcut({
      id: '',
      tab_id: tabId || (tabs[0]?.id || ''),
      label_id: labelId,
      name: '',
      description: '',
      icon: 'Globe',
      color: '#0284c7',
      tags: [],
      is_favorite: false,
      is_pinned: false,
      sort_order: 0,
      created_at: '',
      updated_at: '',
      urls: [{ title: 'Main Portal', url: 'https://', is_primary: true }],
      custom_fields: [],
      attachments: [],
    });
    setIsShortcutModalOpen(true);
  };

  const openCreateTabModal = () => {
    setEditingTab(undefined);
    setIsTabModalOpen(true);
  };

  const openCreateNoteModal = () => {
    setEditingNote(undefined);
    setIsNoteModalOpen(true);
  };

  // Deletion with Undo Toast
  const deleteShortcutWithUndo = async (shortcut: Shortcut) => {
    try {
      const res = await api.deleteShortcut(shortcut.id);
      await refreshData();
      showSuccess(`'${shortcut.name}' moved to Trash`, 'Undo', async () => {
        try {
          await api.restoreTrash(res.trash_id);
          await refreshData();
          showSuccess(`Restored '${shortcut.name}'`);
        } catch (err: any) {
          showError(`Failed to undo deletion: ${err.message}`);
        }
      });
    } catch (err: any) {
      showError(`Failed to delete shortcut: ${err.message}`);
    }
  };

  const deleteTabWithUndo = async (tab: Tab) => {
    try {
      const res = await api.deleteTab(tab.id);
      if (activeView === tab.id) setActiveView('dashboard');
      await refreshData();
      showSuccess(`Tab '${tab.name}' moved to Trash`, 'Undo', async () => {
        try {
          await api.restoreTrash(res.trash_id);
          await refreshData();
          showSuccess(`Restored tab '${tab.name}'`);
        } catch (err: any) {
          showError(`Failed to undo tab deletion: ${err.message}`);
        }
      });
    } catch (err: any) {
      showError(`Failed to delete tab: ${err.message}`);
    }
  };

  const deleteNoteWithUndo = async (note: SecureNote) => {
    try {
      const res = await api.deleteNote(note.id);
      await refreshData();
      showSuccess(`Note '${note.title}' moved to Trash`, 'Undo', async () => {
        try {
          await api.restoreTrash(res.trash_id);
          await refreshData();
          showSuccess(`Restored note '${note.title}'`);
        } catch (err: any) {
          showError(`Failed to undo note deletion: ${err.message}`);
        }
      });
    } catch (err: any) {
      showError(`Failed to delete note: ${err.message}`);
    }
  };

  const activeTab = tabs.find(t => t.id === activeView);

  return (
    <AppDataContext.Provider
      value={{
        tabs,
        activeView,
        setActiveView: handleSetActiveView,
        activeTab,
        shortcuts,
        notes,
        activityLogs,
        loading,
        refreshData,
        isShortcutModalOpen,
        setIsShortcutModalOpen,
        editingShortcut,
        setEditingShortcut,
        isTabModalOpen,
        setIsTabModalOpen,
        editingTab,
        setEditingTab,
        isLabelModalOpen,
        setIsLabelModalOpen,
        editingLabelTabId,
        setEditingLabelTabId,
        editingLabel,
        setEditingLabel,
        isNoteModalOpen,
        setIsNoteModalOpen,
        editingNote,
        setEditingNote,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        confirmDialog,
        showConfirmDialog,
        hideConfirmDialog,
        openAddShortcutModal,
        openCreateTabModal,
        openCreateNoteModal,
        deleteShortcutWithUndo,
        deleteTabWithUndo,
        deleteNoteWithUndo,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
};
