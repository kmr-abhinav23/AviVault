import { Capacitor } from '@capacitor/core';
import type { Tab, Label, Shortcut, SecureNote, TrashItem, ActivityLog, SearchResults, AppSettings } from './types';
import { localDb } from './localDb';

export const getApiBase = (): string => {
  const customHost = localStorage.getItem('avivault_api_base');
  if (customHost && customHost.trim()) {
    return customHost.trim().replace(/\/+$/, '');
  }

  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '');
  }

  if (Capacitor.isNativePlatform()) {
    return 'http://10.0.2.2:8000/api';
  }

  return 'http://127.0.0.1:8000/api';
};

export const setApiBase = (newUrl: string) => {
  if (newUrl && newUrl.trim()) {
    localStorage.setItem('avivault_api_base', newUrl.trim().replace(/\/+$/, ''));
  } else {
    localStorage.removeItem('avivault_api_base');
  }
};

// Mode toggle: Forced offline local storage mode
export const isForceOffline = (): boolean => {
  return localStorage.getItem('avivault_force_offline') === 'true' || Capacitor.isNativePlatform();
};

export const setForceOffline = (offline: boolean) => {
  localStorage.setItem('avivault_force_offline', offline ? 'true' : 'false');
};

async function executeApiCall<T>(remoteCall: () => Promise<T>, fallbackCall: () => Promise<T>): Promise<T> {
  if (isForceOffline()) {
    return fallbackCall();
  }
  try {
    return await remoteCall();
  } catch (err: any) {
    console.warn('Backend server unreachable, executing with local database fallback:', err.message);
    return fallbackCall();
  }
}

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const baseUrl = getApiBase();
  const res = await fetch(`${baseUrl}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}: ${res.statusText}`;
    try {
      const err = await res.json();
      if (err.detail) msg = err.detail;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export const api = {
  // Tabs
  getTabs: () => executeApiCall(() => fetchJSON<Tab[]>('/tabs'), () => localDb.getTabs()),
  createTab: (data: Partial<Tab>) => executeApiCall(() => fetchJSON<Tab>('/tabs', { method: 'POST', body: JSON.stringify(data) }), () => localDb.createTab(data)),
  updateTab: (id: string, data: Partial<Tab>) => executeApiCall(() => fetchJSON<Tab>(`/tabs/${id}`, { method: 'PUT', body: JSON.stringify(data) }), () => localDb.updateTab(id, data)),
  duplicateTab: (id: string) => executeApiCall(() => fetchJSON<Tab>(`/tabs/${id}/duplicate`, { method: 'POST' }), () => localDb.duplicateTab(id)),
  deleteTab: (id: string) => executeApiCall(() => fetchJSON<{ message: string; trash_id: string }>(`/tabs/${id}`, { method: 'DELETE' }), () => localDb.deleteTab(id)),
  reorderTabs: (items: { id: string; sort_order: number }[]) => executeApiCall(() => fetchJSON('/tabs/reorder', { method: 'POST', body: JSON.stringify(items) }), () => localDb.reorderTabs(items)),

  // Labels
  getLabelsByTab: (tabId: string) => executeApiCall(() => fetchJSON<Label[]>(`/labels/by-tab/${tabId}`), async () => {
    const tabs = await localDb.getTabs();
    return tabs.find(t => t.id === tabId)?.labels || [];
  }),
  createLabel: (data: Partial<Label>) => executeApiCall(() => fetchJSON<Label>('/labels', { method: 'POST', body: JSON.stringify(data) }), () => localDb.createLabel(data)),
  updateLabel: (id: string, data: Partial<Label>) => executeApiCall(() => fetchJSON<Label>(`/labels/${id}`, { method: 'PUT', body: JSON.stringify(data) }), () => localDb.updateLabel(id, data)),
  duplicateLabel: (id: string) => executeApiCall(() => fetchJSON<Label>(`/labels/${id}/duplicate`, { method: 'POST' }), async () => {
    return localDb.createLabel({ tab_id: '', name: 'Copy of Label' });
  }),
  deleteLabel: (id: string) => executeApiCall(() => fetchJSON<{ message: string; trash_id: string }>(`/labels/${id}`, { method: 'DELETE' }), () => localDb.deleteLabel(id)),
  reorderLabels: (items: { id: string; sort_order: number }[]) => executeApiCall(() => fetchJSON('/labels/reorder', { method: 'POST', body: JSON.stringify(items) }), async () => ({ status: 'success' })),

  // Shortcuts
  getShortcuts: (params?: { tab_id?: string; label_id?: string; favorites_only?: boolean; pinned_only?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.tab_id) q.set('tab_id', params.tab_id);
    if (params?.label_id) q.set('label_id', params.label_id);
    if (params?.favorites_only) q.set('favorites_only', 'true');
    if (params?.pinned_only) q.set('pinned_only', 'true');
    return executeApiCall(() => fetchJSON<Shortcut[]>(`/shortcuts?${q.toString()}`), () => localDb.getShortcuts(params));
  },
  getShortcut: (id: string) => executeApiCall(() => fetchJSON<Shortcut>(`/shortcuts/${id}`), () => localDb.getShortcut(id)),
  createShortcut: (data: any) => executeApiCall(() => fetchJSON<Shortcut>('/shortcuts', { method: 'POST', body: JSON.stringify(data) }), () => localDb.createShortcut(data)),
  updateShortcut: (id: string, data: any) => executeApiCall(() => fetchJSON<Shortcut>(`/shortcuts/${id}`, { method: 'PUT', body: JSON.stringify(data) }), () => localDb.updateShortcut(id, data)),
  openShortcut: (id: string) => executeApiCall(() => fetchJSON<{ status: string; name: string }>(`/shortcuts/${id}/open`, { method: 'POST' }), () => localDb.openShortcut(id)),
  duplicateShortcut: (id: string) => executeApiCall(() => fetchJSON<Shortcut>(`/shortcuts/${id}/duplicate`, { method: 'POST' }), () => localDb.duplicateShortcut(id)),
  deleteShortcut: (id: string) => executeApiCall(() => fetchJSON<{ message: string; trash_id: string }>(`/shortcuts/${id}`, { method: 'DELETE' }), () => localDb.deleteShortcut(id)),
  bulkShortcutAction: (payload: { shortcut_ids: string[]; action: string; target_tab_id?: string; target_label_id?: string }) =>
    executeApiCall(() => fetchJSON<{ affected: number; message?: string }>('/shortcuts/bulk', { method: 'POST', body: JSON.stringify(payload) }), () => localDb.bulkShortcutAction(payload)),
  reorderShortcuts: (items: { id: string; sort_order: number }[]) => executeApiCall(() => fetchJSON('/shortcuts/reorder', { method: 'POST', body: JSON.stringify(items) }), () => localDb.reorderShortcuts(items)),

  // Secure Notes
  getNotes: (params?: { favorites_only?: boolean; pinned_only?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.favorites_only) q.set('favorites_only', 'true');
    if (params?.pinned_only) q.set('pinned_only', 'true');
    return executeApiCall(() => fetchJSON<SecureNote[]>(`/notes?${q.toString()}`), () => localDb.getNotes(params));
  },
  getNote: (id: string) => executeApiCall(() => fetchJSON<SecureNote>(`/notes/${id}`), () => localDb.getNote(id)),
  createNote: (data: any) => executeApiCall(() => fetchJSON<SecureNote>('/notes', { method: 'POST', body: JSON.stringify(data) }), () => localDb.createNote(data)),
  updateNote: (id: string, data: any) => executeApiCall(() => fetchJSON<SecureNote>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(data) }), () => localDb.updateNote(id, data)),
  duplicateNote: (id: string) => executeApiCall(() => fetchJSON<SecureNote>(`/notes/${id}/duplicate`, { method: 'POST' }), async () => {
    const note = await localDb.getNote(id);
    return localDb.createNote({ ...note, title: `${note.title} (Copy)` });
  }),
  deleteNote: (id: string) => executeApiCall(() => fetchJSON<{ message: string; trash_id: string }>(`/notes/${id}`, { method: 'DELETE' }), () => localDb.deleteNote(id)),

  // Global Search
  search: (query: string) => executeApiCall(() => fetchJSON<SearchResults>(`/search?q=${encodeURIComponent(query)}`), () => localDb.search(query)),

  // Trash
  getTrash: () => executeApiCall(() => fetchJSON<TrashItem[]>('/trash'), () => localDb.getTrash()),
  restoreTrash: (id: string) => executeApiCall(() => fetchJSON<{ message: string }>(`/trash/${id}/restore`, { method: 'POST' }), () => localDb.restoreTrash(id)),
  deleteTrashPermanently: (id: string) => executeApiCall(() => fetchJSON<{ message: string }>(`/trash/${id}`, { method: 'DELETE' }), () => localDb.deleteTrashPermanently(id)),
  emptyTrash: () => executeApiCall(() => fetchJSON<{ message: string }>('/trash/empty', { method: 'POST' }), () => localDb.emptyTrash()),

  // Backup & Restore
  exportBackupUrl: () => localDb.exportBackupUrl(),
  importBackup: async (file: File) => executeApiCall(async () => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${getApiBase()}/backup/import`, { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Backup import failed');
    return res.json();
  }, () => localDb.importBackup(file)),

  // Attachments
  uploadAttachment: async (file: File, shortcutId?: string, noteId?: string) => executeApiCall(async () => {
    const formData = new FormData();
    formData.append('file', file);
    if (shortcutId) formData.append('shortcut_id', shortcutId);
    if (noteId) formData.append('secure_note_id', noteId);
    const res = await fetch(`${getApiBase()}/attachments`, { method: 'POST', body: formData });
    if (!res.ok) throw new Error('Attachment upload failed');
    return res.json();
  }, async () => {
    return { id: Math.random().toString(36).substr(2, 9), file_name: file.name, file_size: file.size, created_at: new Date().toISOString() };
  }),
  downloadAttachmentUrl: (id: string) => `${getApiBase()}/attachments/${id}/download`,
  deleteAttachment: (id: string) => executeApiCall(() => fetchJSON<{ message: string }>(`/attachments/${id}`, { method: 'DELETE' }), async () => ({ message: 'Deleted' })),

  // Settings
  getSettings: () => executeApiCall(() => fetchJSON<AppSettings>('/settings'), async () => ({
    theme: 'system' as const,
    layout_mode: 'grid' as const,
    default_tab: '',
    confirm_destructive: true,
    widgets: { favorites: true, pinned: true, recent: true, quick_actions: true, stats: true, activity: true },
  })),
  updateSettings: (data: Partial<AppSettings>) => executeApiCall(() => fetchJSON<{ status: string }>('/settings', { method: 'POST', body: JSON.stringify(data) }), async () => ({ status: 'success' })),

  // Activity Log
  getActivityLog: (limit: number = 30) => executeApiCall(() => fetchJSON<ActivityLog[]>(`/activity?limit=${limit}`), () => localDb.getActivityLog(limit)),
  clearActivityLog: () => executeApiCall(() => fetchJSON<{ message: string }>('/activity/clear', { method: 'POST' }), () => localDb.clearActivityLog()),
};
