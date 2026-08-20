import React, { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Copy as DuplicateIcon,
  Tag,
  MoreVertical,
  Globe,
  Star,
  Pin
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useNotification } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { ShortcutCard } from '../components/shortcuts/ShortcutCard';
import { DynamicIcon } from '../components/common/IconPicker';
import { api } from '../services/api';

export const TabView: React.FC = () => {
  const {
    activeTab,
    shortcuts,
    openAddShortcutModal,
    setEditingTab,
    setIsTabModalOpen,
    deleteTabWithUndo,
    setEditingLabelTabId,
    setEditingLabel,
    setIsLabelModalOpen,
    refreshData,
  } = useAppData();
  const { showSuccess, showError } = useNotification();
  const { layoutMode } = useTheme();

  const gridClass =
    layoutMode === 'list'
      ? 'grid grid-cols-1 gap-3'
      : layoutMode === 'compact'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';
  const [showTabDropdown, setShowTabDropdown] = useState(false);

  if (!activeTab) {
    return (
      <div className="py-20 text-center text-slate-400">
        Select a tab from the sidebar to view shortcuts.
      </div>
    );
  }

  // Filter shortcuts for active tab
  const tabShortcuts = shortcuts.filter(s => s.tab_id === activeTab.id);

  // Group by labels
  const labelGroups = activeTab.labels.map(l => ({
    label: l,
    shortcuts: tabShortcuts.filter(s => s.label_id === l.id),
  }));

  const unlabeledShortcuts = tabShortcuts.filter(s => !s.label_id);

  const handleDuplicateTab = async () => {
    try {
      await api.duplicateTab(activeTab.id);
      refreshData();
      showSuccess(`Duplicated tab '${activeTab.name}'`);
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleDuplicateLabel = async (labelId: string, labelName: string) => {
    try {
      await api.duplicateLabel(labelId);
      refreshData();
      showSuccess(`Duplicated label '${labelName}'`);
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleDeleteLabel = async (labelId: string, labelName: string) => {
    try {
      const res = await api.deleteLabel(labelId);
      await refreshData();
      showSuccess(`Deleted label '${labelName}'`, 'Undo', async () => {
        try {
          await api.restoreTrash(res.trash_id);
          await refreshData();
          showSuccess(`Restored label '${labelName}'`);
        } catch (err: any) {
          showError(err.message);
        }
      });
    } catch (err: any) {
      showError(err.message);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Responsive Tab Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shadow-xs shrink-0"
            style={{ backgroundColor: `${activeTab.color}15`, color: activeTab.color, border: `1px solid ${activeTab.color}30` }}
          >
            <DynamicIcon name={activeTab.icon} className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white truncate">
                {activeTab.name}
              </h1>
              {activeTab.is_pinned && <Pin className="w-4 h-4 text-vault-500 fill-vault-500 shrink-0" />}
              {activeTab.is_favorite && <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {activeTab.description || 'Custom website shortcuts and portal workspace'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0 flex-wrap sm:flex-nowrap pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800/80">
          <button
            onClick={() => openAddShortcutModal(activeTab.id)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-vault-600 hover:bg-vault-500 text-white font-bold text-xs shadow-md shadow-vault-600/20 transition-transform active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Shortcut</span>
          </button>

          <button
            onClick={() => { setEditingLabelTabId(activeTab.id); setEditingLabel(undefined); setIsLabelModalOpen(true); }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors whitespace-nowrap"
          >
            <Tag className="w-4 h-4 text-indigo-500" />
            <span>Add Label</span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowTabDropdown(!showTabDropdown)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showTabDropdown && (
              <>
                <div className="fixed inset-0 z-40 bg-black/5" onClick={(e) => { e.stopPropagation(); setShowTabDropdown(false); }} />
                <div className="absolute right-0 top-10 z-50 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 text-xs animate-slide-up">
                  <button
                    onClick={() => { setShowTabDropdown(false); setEditingTab(activeTab); setIsTabModalOpen(true); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-sky-500" />
                    <span>Edit Tab</span>
                  </button>
                  <button
                    onClick={() => { setShowTabDropdown(false); handleDuplicateTab(); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <DuplicateIcon className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Duplicate Tab</span>
                  </button>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                  <button
                    onClick={() => { setShowTabDropdown(false); deleteTabWithUndo(activeTab); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-rose-50 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Move Tab to Trash</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Grouped Labels & Shortcuts Sections */}
      {labelGroups.map(({ label, shortcuts: lShortcuts }) => (
        <div key={label.id} className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${label.color}20`, color: label.color }}
              >
                <DynamicIcon name={label.icon} className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {label.name} ({lShortcuts.length})
              </h2>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => openAddShortcutModal(activeTab.id, label.id)}
                className="px-2.5 py-1 text-xs font-semibold text-vault-500 hover:bg-vault-500/10 rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Shortcut</span>
              </button>
              <button
                onClick={() => { setEditingLabelTabId(activeTab.id); setEditingLabel(label); setIsLabelModalOpen(true); }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
                title="Edit Label"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDuplicateLabel(label.id, label.name)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
                title="Duplicate Label"
              >
                <DuplicateIcon className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteLabel(label.id, label.name)}
                className="p-1 text-slate-400 hover:text-rose-500 rounded-lg"
                title="Delete Label"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {lShortcuts.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-400">
              No shortcuts inside '{label.name}'. Click '+ Shortcut' to add one.
            </div>
          ) : (
            <div className={gridClass}>
              {lShortcuts.map(sc => (
                <ShortcutCard key={sc.id} shortcut={sc} />
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Unlabeled Shortcuts Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-400" />
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Unlabeled Shortcuts ({unlabeledShortcuts.length})
            </h2>
          </div>
          <button
            onClick={() => openAddShortcutModal(activeTab.id)}
            className="px-2.5 py-1 text-xs font-semibold text-vault-500 hover:bg-vault-500/10 rounded-lg flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Shortcut</span>
          </button>
        </div>

        {unlabeledShortcuts.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-400">
            No unlabeled shortcuts.
          </div>
        ) : (
          <div className={gridClass}>
            {unlabeledShortcuts.map(sc => (
              <ShortcutCard key={sc.id} shortcut={sc} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
