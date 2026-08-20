import React, { useState, useEffect } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useNotification } from '../../context/NotificationContext';
import { IconPicker } from '../common/IconPicker';
import { ColorPicker } from '../common/ColorPicker';
import { api } from '../../services/api';

export const TabModal: React.FC = () => {
  const { isTabModalOpen, setIsTabModalOpen, editingTab, refreshData } = useAppData();
  const { showSuccess, showError } = useNotification();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Folder');
  const [color, setColor] = useState('#3b82f6');

  useEffect(() => {
    if (editingTab) {
      setName(editingTab.name || '');
      setDescription(editingTab.description || '');
      setIcon(editingTab.icon || 'Folder');
      setColor(editingTab.color || '#3b82f6');
    } else {
      setName('');
      setDescription('');
      setIcon('Folder');
      setColor('#3b82f6');
    }
  }, [editingTab]);

  if (!isTabModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showError('Tab name is required');
      return;
    }

    try {
      if (editingTab?.id) {
        await api.updateTab(editingTab.id, { name, description, icon, color });
        showSuccess(`Updated tab '${name}'`);
      } else {
        await api.createTab({ name, description, icon, color });
        showSuccess(`Created custom tab '${name}'`);
      }
      await refreshData();
      setIsTabModalOpen(false);
    } catch (err: any) {
      showError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-vault-500/10 text-vault-500">
              <FolderPlus className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingTab?.id ? 'Edit Custom Tab' : 'Create Custom Tab'}
            </h2>
          </div>
          <button
            onClick={() => setIsTabModalOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Tab Name *
            </label>
            <input
              type="text"
              placeholder="e.g. 🎓 College, 💻 Development, 🏦 Banking"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Description (Optional)
            </label>
            <input
              type="text"
              placeholder="Portals and tools contained in this tab..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
            <IconPicker value={icon} onChange={setIcon} />
            <ColorPicker value={color} onChange={setColor} />
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsTabModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold text-white bg-vault-600 hover:bg-vault-500 rounded-xl shadow-md shadow-vault-600/25 transition-transform active:scale-95"
            >
              {editingTab?.id ? 'Save Changes' : 'Create Tab'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
