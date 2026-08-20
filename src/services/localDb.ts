import type {
  Tab,
  Label,
  Shortcut,
  SecureNote,
  TrashItem,
  ActivityLog,
  SearchResults,
  SearchResultItem,
} from './types';

const STORAGE_KEYS = {
  TABS: 'avivault_local_tabs',
  LABELS: 'avivault_local_labels',
  SHORTCUTS: 'avivault_local_shortcuts',
  NOTES: 'avivault_local_notes',
  TRASH: 'avivault_local_trash',
  ACTIVITY: 'avivault_local_activity',
  SETTINGS: 'avivault_local_settings',
};

// Simple ID generator
const generateId = () => Math.random().toString(36).substring(2, 11) + Date.now().toString(36);

// Helper functions for localStorage JSON handling
function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return defaultValue;
  }
}

function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to localStorage:`, e);
  }
}

// Seed default initial data if storage is completely empty
export function initializeLocalSeedData() {
  const existingTabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
  if (existingTabs.length > 0) return;

  const collegeTabId = 'tab_college';
  const devTabId = 'tab_dev';
  const financeTabId = 'tab_finance';
  const uniLabelId = 'label_uni';

  const defaultTabs: Tab[] = [
    {
      id: collegeTabId,
      name: 'College & Education',
      icon: 'GraduationCap',
      color: '#8b5cf6',
      description: 'University portals, LMS, examination & library shortcuts',
      sort_order: 1,
      is_favorite: false,
      is_pinned: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      labels: [
        {
          id: uniLabelId,
          tab_id: collegeTabId,
          name: 'University Portals',
          icon: 'School',
          color: '#ec4899',
          description: 'Gauhati University & Student Dashboards',
          sort_order: 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ],
    },
    {
      id: devTabId,
      name: 'Development & Tools',
      icon: 'Code',
      color: '#0284c7',
      description: 'GitHub, cloud services, Vercel, API dashboards & docs',
      sort_order: 2,
      is_favorite: false,
      is_pinned: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      labels: [],
    },
    {
      id: financeTabId,
      name: 'Finance & Banking',
      icon: 'Landmark',
      color: '#10b981',
      description: 'Banking dashboards, investment portals & tax services',
      sort_order: 3,
      is_favorite: false,
      is_pinned: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      labels: [],
    },
  ];

  const defaultShortcuts: Shortcut[] = [
    {
      id: 'sc_github',
      tab_id: devTabId,
      name: 'GitHub Workspace',
      description: 'Primary code repositories and development pipelines',
      icon: 'Github',
      color: '#0f172a',
      tags: ['dev', 'code', 'git'],
      is_favorite: true,
      is_pinned: true,
      sort_order: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      urls: [
        { id: 'url_1', title: 'GitHub Main', url: 'https://github.com', is_primary: true, sort_order: 1 },
        { id: 'url_2', title: 'Gists', url: 'https://gist.github.com', is_primary: false, sort_order: 2 },
      ],
      custom_fields: [],
      attachments: [],
    },
    {
      id: 'sc_gu',
      tab_id: collegeTabId,
      label_id: uniLabelId,
      name: 'Gauhati University Portal',
      description: 'Student examination portal & results dashboard',
      icon: 'GraduationCap',
      color: '#8b5cf6',
      tags: ['university', 'exam', 'portal'],
      is_favorite: true,
      is_pinned: true,
      sort_order: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      urls: [
        { id: 'url_3', title: 'Student Portal', url: 'https://portal.gu.ac.in', is_primary: true, sort_order: 1 },
        { id: 'url_4', title: 'Examination Results', url: 'https://results.gu.ac.in', is_primary: false, sort_order: 2 },
      ],
      custom_fields: [],
      attachments: [],
    },
  ];

  setStorageItem(STORAGE_KEYS.TABS, defaultTabs);
  setStorageItem(STORAGE_KEYS.SHORTCUTS, defaultShortcuts);
  setStorageItem(STORAGE_KEYS.NOTES, []);
  setStorageItem(STORAGE_KEYS.TRASH, []);
  setStorageItem(STORAGE_KEYS.ACTIVITY, []);
}

// Activity Logging helper
function logActivity(
  action_type: ActivityLog['action_type'],
  item_type: ActivityLog['item_type'],
  title: string,
  details?: string,
  item_id?: string
) {
  const logs = getStorageItem<ActivityLog[]>(STORAGE_KEYS.ACTIVITY, []);
  const newLog: ActivityLog = {
    id: generateId(),
    action_type,
    item_type,
    item_id,
    title,
    details,
    timestamp: new Date().toISOString(),
  };
  setStorageItem(STORAGE_KEYS.ACTIVITY, [newLog, ...logs].slice(0, 100));
}

export const localDb = {
  // Tabs
  getTabs: async (): Promise<Tab[]> => {
    initializeLocalSeedData();
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    
    return tabs.map(t => ({
      ...t,
      shortcuts_count: shortcuts.filter(s => s.tab_id === t.id).length,
      labels: (t.labels || []).map(l => ({
        ...l,
        shortcuts_count: shortcuts.filter(s => s.label_id === l.id).length,
      })),
    })).sort((a, b) => a.sort_order - b.sort_order);
  },

  createTab: async (data: Partial<Tab>): Promise<Tab> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    const newTab: Tab = {
      id: generateId(),
      name: data.name || 'New Tab',
      icon: data.icon || 'Folder',
      color: data.color || '#0284c7',
      description: data.description || '',
      sort_order: tabs.length + 1,
      is_favorite: data.is_favorite || false,
      is_pinned: data.is_pinned || false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      labels: [],
      shortcuts_count: 0,
    };
    setStorageItem(STORAGE_KEYS.TABS, [...tabs, newTab]);
    logActivity('added', 'tab', newTab.name, `Created custom tab '${newTab.name}'`, newTab.id);
    return newTab;
  },

  updateTab: async (id: string, data: Partial<Tab>): Promise<Tab> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    const index = tabs.findIndex(t => t.id === id);
    if (index === -1) throw new Error('Tab not found');
    const updated = {
      ...tabs[index],
      ...data,
      updated_at: new Date().toISOString(),
    };
    tabs[index] = updated;
    setStorageItem(STORAGE_KEYS.TABS, tabs);
    logActivity('edited', 'tab', updated.name, `Updated tab '${updated.name}'`, updated.id);
    return updated;
  },

  duplicateTab: async (id: string): Promise<Tab> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    const tabToDup = tabs.find(t => t.id === id);
    if (!tabToDup) throw new Error('Tab not found');
    return localDb.createTab({
      ...tabToDup,
      name: `${tabToDup.name} (Copy)`,
    });
  },

  deleteTab: async (id: string): Promise<{ message: string; trash_id: string }> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    const tabToDelete = tabs.find(t => t.id === id);
    if (!tabToDelete) throw new Error('Tab not found');

    const updatedTabs = tabs.filter(t => t.id !== id);
    setStorageItem(STORAGE_KEYS.TABS, updatedTabs);

    const trash = getStorageItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
    const trashId = generateId();
    trash.unshift({
      id: trashId,
      item_type: 'tab',
      title: tabToDelete.name,
      original_data: JSON.stringify(tabToDelete),
      deleted_at: new Date().toISOString(),
    });
    setStorageItem(STORAGE_KEYS.TRASH, trash);

    logActivity('deleted', 'tab', tabToDelete.name, `Moved tab '${tabToDelete.name}' to trash`, tabToDelete.id);
    return { message: 'Tab moved to trash', trash_id: trashId };
  },

  reorderTabs: async (items: { id: string; sort_order: number }[]): Promise<any> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    items.forEach(item => {
      const target = tabs.find(t => t.id === item.id);
      if (target) target.sort_order = item.sort_order;
    });
    setStorageItem(STORAGE_KEYS.TABS, tabs);
    return { status: 'success' };
  },

  // Labels
  createLabel: async (data: Partial<Label>): Promise<Label> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    const tabIndex = tabs.findIndex(t => t.id === data.tab_id);
    if (tabIndex === -1) throw new Error('Parent Tab not found');

    const newLabel: Label = {
      id: generateId(),
      tab_id: data.tab_id!,
      name: data.name || 'New Group Label',
      icon: data.icon || 'Tag',
      color: data.color || '#ec4899',
      description: data.description || '',
      sort_order: (tabs[tabIndex].labels || []).length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      shortcuts_count: 0,
    };

    tabs[tabIndex].labels = [...(tabs[tabIndex].labels || []), newLabel];
    setStorageItem(STORAGE_KEYS.TABS, tabs);
    logActivity('added', 'label', newLabel.name, `Created label '${newLabel.name}'`, newLabel.id);
    return newLabel;
  },

  updateLabel: async (id: string, data: Partial<Label>): Promise<Label> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    let foundLabel: Label | null = null;

    tabs.forEach(t => {
      const idx = (t.labels || []).findIndex(l => l.id === id);
      if (idx !== -1) {
        t.labels[idx] = { ...t.labels[idx], ...data, updated_at: new Date().toISOString() };
        foundLabel = t.labels[idx];
      }
    });

    if (!foundLabel) throw new Error('Label not found');
    setStorageItem(STORAGE_KEYS.TABS, tabs);
    logActivity('edited', 'label', (foundLabel as Label).name, `Updated label`, (foundLabel as Label).id);
    return foundLabel;
  },

  deleteLabel: async (id: string): Promise<{ message: string; trash_id: string }> => {
    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    let deletedName = '';
    let deletedData: any = null;

    tabs.forEach(t => {
      const idx = (t.labels || []).findIndex(l => l.id === id);
      if (idx !== -1) {
        deletedData = t.labels[idx];
        deletedName = t.labels[idx].name;
        t.labels.splice(idx, 1);
      }
    });

    setStorageItem(STORAGE_KEYS.TABS, tabs);
    const trash = getStorageItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
    const trashId = generateId();
    trash.unshift({
      id: trashId,
      item_type: 'label',
      title: deletedName || 'Label',
      original_data: JSON.stringify(deletedData),
      deleted_at: new Date().toISOString(),
    });
    setStorageItem(STORAGE_KEYS.TRASH, trash);

    logActivity('deleted', 'label', deletedName, `Deleted label '${deletedName}'`, id);
    return { message: 'Label moved to trash', trash_id: trashId };
  },

  // Shortcuts
  getShortcuts: async (params?: { tab_id?: string; label_id?: string; favorites_only?: boolean; pinned_only?: boolean }): Promise<Shortcut[]> => {
    initializeLocalSeedData();
    let shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);

    if (params?.tab_id) shortcuts = shortcuts.filter(s => s.tab_id === params.tab_id);
    if (params?.label_id) shortcuts = shortcuts.filter(s => s.label_id === params.label_id);
    if (params?.favorites_only) shortcuts = shortcuts.filter(s => s.is_favorite);
    if (params?.pinned_only) shortcuts = shortcuts.filter(s => s.is_pinned);

    return shortcuts.sort((a, b) => a.sort_order - b.sort_order);
  },

  getShortcut: async (id: string): Promise<Shortcut> => {
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    const sc = shortcuts.find(s => s.id === id);
    if (!sc) throw new Error('Shortcut not found');
    return sc;
  },

  createShortcut: async (data: any): Promise<Shortcut> => {
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    const newSc: Shortcut = {
      id: generateId(),
      tab_id: data.tab_id,
      label_id: data.label_id || undefined,
      name: data.name || 'New Shortcut',
      description: data.description || '',
      icon: data.icon || 'Globe',
      color: data.color || '#0284c7',
      tags: data.tags || [],
      is_favorite: data.is_favorite || false,
      is_pinned: data.is_pinned || false,
      sort_order: shortcuts.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      urls: (data.urls && data.urls.length > 0) ? data.urls.map((u: any, i: number) => ({ ...u, id: generateId(), sort_order: i + 1 })) : [{ id: generateId(), title: 'Main Portal', url: 'https://', is_primary: true, sort_order: 1 }],
      credentials: data.credentials || null,
      custom_fields: data.custom_fields || [],
      attachments: data.attachments || [],
    };

    setStorageItem(STORAGE_KEYS.SHORTCUTS, [...shortcuts, newSc]);
    logActivity('added', 'shortcut', newSc.name, `Created shortcut '${newSc.name}'`, newSc.id);
    return newSc;
  },

  updateShortcut: async (id: string, data: any): Promise<Shortcut> => {
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    const index = shortcuts.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Shortcut not found');

    const updated = {
      ...shortcuts[index],
      ...data,
      updated_at: new Date().toISOString(),
    };
    shortcuts[index] = updated;
    setStorageItem(STORAGE_KEYS.SHORTCUTS, shortcuts);
    logActivity('edited', 'shortcut', updated.name, `Updated shortcut '${updated.name}'`, updated.id);
    return updated;
  },

  openShortcut: async (id: string): Promise<{ status: string; name: string }> => {
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    const sc = shortcuts.find(s => s.id === id);
    if (sc) {
      logActivity('opened', 'shortcut', sc.name, `Opened website portal '${sc.name}'`, sc.id);
      return { status: 'success', name: sc.name };
    }
    return { status: 'success', name: 'Shortcut' };
  },

  duplicateShortcut: async (id: string): Promise<Shortcut> => {
    const sc = await localDb.getShortcut(id);
    return localDb.createShortcut({
      ...sc,
      name: `${sc.name} (Copy)`,
    });
  },

  deleteShortcut: async (id: string): Promise<{ message: string; trash_id: string }> => {
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    const scToDelete = shortcuts.find(s => s.id === id);
    if (!scToDelete) throw new Error('Shortcut not found');

    const updatedShortcuts = shortcuts.filter(s => s.id !== id);
    setStorageItem(STORAGE_KEYS.SHORTCUTS, updatedShortcuts);

    const trash = getStorageItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
    const trashId = generateId();
    trash.unshift({
      id: trashId,
      item_type: 'shortcut',
      title: scToDelete.name,
      original_data: JSON.stringify(scToDelete),
      deleted_at: new Date().toISOString(),
    });
    setStorageItem(STORAGE_KEYS.TRASH, trash);

    logActivity('deleted', 'shortcut', scToDelete.name, `Moved shortcut '${scToDelete.name}' to trash`, scToDelete.id);
    return { message: 'Shortcut moved to trash', trash_id: trashId };
  },

  bulkShortcutAction: async (payload: { shortcut_ids: string[]; action: string; target_tab_id?: string; target_label_id?: string }): Promise<{ affected: number; message?: string }> => {
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    let count = 0;

    shortcuts.forEach(s => {
      if (payload.shortcut_ids.includes(s.id)) {
        count++;
        if (payload.action === 'move' && payload.target_tab_id) {
          s.tab_id = payload.target_tab_id;
          s.label_id = payload.target_label_id || undefined;
        } else if (payload.action === 'favorite') {
          s.is_favorite = true;
        } else if (payload.action === 'unfavorite') {
          s.is_favorite = false;
        } else if (payload.action === 'pin') {
          s.is_pinned = true;
        } else if (payload.action === 'unpin') {
          s.is_pinned = false;
        }
      }
    });

    setStorageItem(STORAGE_KEYS.SHORTCUTS, shortcuts);
    return { affected: count, message: `Bulk action '${payload.action}' applied to ${count} shortcuts` };
  },

  reorderShortcuts: async (items: { id: string; sort_order: number }[]): Promise<any> => {
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    items.forEach(item => {
      const sc = shortcuts.find(s => s.id === item.id);
      if (sc) sc.sort_order = item.sort_order;
    });
    setStorageItem(STORAGE_KEYS.SHORTCUTS, shortcuts);
    return { status: 'success' };
  },

  // Secure Notes
  getNotes: async (params?: { favorites_only?: boolean; pinned_only?: boolean }): Promise<SecureNote[]> => {
    let notes = getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []);
    if (params?.favorites_only) notes = notes.filter(n => n.is_favorite);
    if (params?.pinned_only) notes = notes.filter(n => n.is_pinned);
    return notes.sort((a, b) => a.sort_order - b.sort_order);
  },

  getNote: async (id: string): Promise<SecureNote> => {
    const notes = getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []);
    const note = notes.find(n => n.id === id);
    if (!note) throw new Error('Note not found');
    return note;
  },

  createNote: async (data: any): Promise<SecureNote> => {
    const notes = getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []);
    const newNote: SecureNote = {
      id: generateId(),
      title: data.title || 'Untitled Secure Note',
      icon: data.icon || 'Lock',
      color: data.color || '#8b5cf6',
      description: data.description || '',
      content: data.content || '',
      tags: data.tags || [],
      is_favorite: data.is_favorite || false,
      is_pinned: data.is_pinned || false,
      sort_order: notes.length + 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      custom_fields: data.custom_fields || [],
      attachments: data.attachments || [],
    };
    setStorageItem(STORAGE_KEYS.NOTES, [...notes, newNote]);
    logActivity('added', 'note', newNote.title, `Created secure note '${newNote.title}'`, newNote.id);
    return newNote;
  },

  updateNote: async (id: string, data: any): Promise<SecureNote> => {
    const notes = getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []);
    const index = notes.findIndex(n => n.id === id);
    if (index === -1) throw new Error('Note not found');
    const updated = {
      ...notes[index],
      ...data,
      updated_at: new Date().toISOString(),
    };
    notes[index] = updated;
    setStorageItem(STORAGE_KEYS.NOTES, notes);
    logActivity('edited', 'note', updated.title, `Updated secure note '${updated.title}'`, updated.id);
    return updated;
  },

  deleteNote: async (id: string): Promise<{ message: string; trash_id: string }> => {
    const notes = getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []);
    const noteToDelete = notes.find(n => n.id === id);
    if (!noteToDelete) throw new Error('Note not found');

    setStorageItem(STORAGE_KEYS.NOTES, notes.filter(n => n.id !== id));
    const trash = getStorageItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
    const trashId = generateId();
    trash.unshift({
      id: trashId,
      item_type: 'secure_note',
      title: noteToDelete.title,
      original_data: JSON.stringify(noteToDelete),
      deleted_at: new Date().toISOString(),
    });
    setStorageItem(STORAGE_KEYS.TRASH, trash);

    logActivity('deleted', 'note', noteToDelete.title, `Moved note '${noteToDelete.title}' to trash`, id);
    return { message: 'Secure note moved to trash', trash_id: trashId };
  },

  // Search
  search: async (query: string): Promise<SearchResults> => {
    const q = query.toLowerCase().trim();
    if (!q) return { tabs: [], labels: [], shortcuts: [], notes: [] };

    const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
    const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
    const notes = getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []);

    const resTabs: SearchResultItem[] = tabs
      .filter(t => t.name.toLowerCase().includes(q) || (t.description && t.description.toLowerCase().includes(q)))
      .map(t => ({ id: t.id, type: 'tab', title: t.name, subtitle: t.description || 'Workspace Tab', icon: t.icon, color: t.color }));

    const resLabels: SearchResultItem[] = [];
    tabs.forEach(t => {
      (t.labels || []).forEach(l => {
        if (l.name.toLowerCase().includes(q) || (l.description && l.description.toLowerCase().includes(q))) {
          resLabels.push({ id: l.id, tab_id: t.id, type: 'label', title: l.name, subtitle: `In tab ${t.name}`, icon: l.icon, color: l.color });
        }
      });
    });

    const resShortcuts: SearchResultItem[] = shortcuts
      .filter(s => s.name.toLowerCase().includes(q) || (s.description && s.description.toLowerCase().includes(q)) || s.tags.some(tag => tag.toLowerCase().includes(q)))
      .map(s => ({ id: s.id, tab_id: s.tab_id, label_id: s.label_id, type: 'shortcut', title: s.name, subtitle: s.urls[0]?.url || '', icon: s.icon, color: s.color, url: s.urls[0]?.url }));

    const resNotes: SearchResultItem[] = notes
      .filter(n => n.title.toLowerCase().includes(q) || (n.content && n.content.toLowerCase().includes(q)))
      .map(n => ({ id: n.id, type: 'note', title: n.title, subtitle: n.description || 'Secure Note', icon: n.icon, color: n.color }));

    return { tabs: resTabs, labels: resLabels, shortcuts: resShortcuts, notes: resNotes };
  },

  // Trash
  getTrash: async (): Promise<TrashItem[]> => getStorageItem<TrashItem[]>(STORAGE_KEYS.TRASH, []),

  restoreTrash: async (id: string): Promise<{ message: string }> => {
    const trash = getStorageItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
    const item = trash.find(t => t.id === id);
    if (!item) throw new Error('Trash item not found');

    const data = JSON.parse(item.original_data);

    if (item.item_type === 'tab') {
      const tabs = getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []);
      setStorageItem(STORAGE_KEYS.TABS, [...tabs, data]);
    } else if (item.item_type === 'shortcut') {
      const shortcuts = getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []);
      setStorageItem(STORAGE_KEYS.SHORTCUTS, [...shortcuts, data]);
    } else if (item.item_type === 'secure_note') {
      const notes = getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []);
      setStorageItem(STORAGE_KEYS.NOTES, [...notes, data]);
    }

    setStorageItem(STORAGE_KEYS.TRASH, trash.filter(t => t.id !== id));
    logActivity('restored', item.item_type as any, item.title, `Restored '${item.title}' from trash`, item.id);
    return { message: 'Item restored successfully' };
  },

  deleteTrashPermanently: async (id: string): Promise<{ message: string }> => {
    const trash = getStorageItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
    setStorageItem(STORAGE_KEYS.TRASH, trash.filter(t => t.id !== id));
    return { message: 'Permanently deleted' };
  },

  emptyTrash: async (): Promise<{ message: string }> => {
    setStorageItem(STORAGE_KEYS.TRASH, []);
    return { message: 'Trash emptied' };
  },

  // Backup & Import
  exportBackupUrl: (): string => {
    const backupData = {
      version: '1.0.0',
      exported_at: new Date().toISOString(),
      tabs: getStorageItem<Tab[]>(STORAGE_KEYS.TABS, []),
      shortcuts: getStorageItem<Shortcut[]>(STORAGE_KEYS.SHORTCUTS, []),
      notes: getStorageItem<SecureNote[]>(STORAGE_KEYS.NOTES, []),
    };
    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    return URL.createObjectURL(blob);
  },

  importBackup: async (file: File): Promise<any> => {
    const text = await file.text();
    const data = JSON.parse(text);
    if (data.tabs) setStorageItem(STORAGE_KEYS.TABS, data.tabs);
    if (data.shortcuts) setStorageItem(STORAGE_KEYS.SHORTCUTS, data.shortcuts);
    if (data.notes) setStorageItem(STORAGE_KEYS.NOTES, data.notes);
    logActivity('added', 'backup', 'Import Backup', 'Imported vault backup from file');
    return { message: 'Backup imported successfully' };
  },

  // Activity Log
  getActivityLog: async (limit: number = 30): Promise<ActivityLog[]> => {
    const logs = getStorageItem<ActivityLog[]>(STORAGE_KEYS.ACTIVITY, []);
    return logs.slice(0, limit);
  },

  clearActivityLog: async (): Promise<{ message: string }> => {
    setStorageItem(STORAGE_KEYS.ACTIVITY, []);
    return { message: 'Cleared' };
  },
};
