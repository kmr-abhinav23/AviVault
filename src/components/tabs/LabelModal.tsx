import React, { useState, useEffect } from 'react';
import { X, Tag } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useNotification } from '../../context/NotificationContext';
import { IconPicker } from '../common/IconPicker';
import { ColorPicker } from '../common/ColorPicker';
import { api } from '../../services/api';

export const LabelModal: React.FC = () => {
  const {
    isLabelModalOpen,
    setIsLabelModalOpen,
    editingLabelTabId,
    editingLabel,
    refreshData,
  } = useAppData();
  const { showSuccess, showError } = useNotification();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Tag');
  const [color, setColor] = useState('#6366f1');

  useEffect(() => {
    if (editingLabel) {
      setName(editingLabel.name || '');
      setDescription(editingLabel.description || '');
      setIcon(editingLabel.icon || 'Tag');
      setColor(editingLabel.color || '#6366f1');
    } else {
      setName('');
      setDescription('');
      setIcon('Tag');
      setColor('#6366f1');
    }
  }, [editingLabel]);

  if (!isLabelModalOpen || !editingLabelTabId) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showError('Label name is required');
      return;
    }

    try {
      if (editingLabel?.id) {
        await api.updateLabel(editingLabel.id, { name, description, icon, color });
        showSuccess(`Updated label '${name}'`);
      } else {
        await api.createLabel({ tab_id: editingLabelTabId, name, description, icon, color });
        showSuccess(`Created label '${name}'`);
      }
      await refreshData();
      setIsLabelModalOpen(false);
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
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
              <Tag className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingLabel?.id ? 'Edit Grouping Label' : 'Create Label inside Tab'}
            </h2>
          </div>
          <button
            onClick={() => setIsLabelModalOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Label Name *
            </label>
            <input
              type="text"
              placeholder="e.g. 🏛️ University, 📚 Study, 💰 Finance"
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
              placeholder="Grouping description..."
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
              onClick={() => setIsLabelModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-md shadow-indigo-600/25 transition-transform active:scale-95"
            >
              {editingLabel?.id ? 'Save Changes' : 'Create Label'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
