import React, { useState, useEffect } from 'react';
import { Trash2, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { TrashItem } from '../services/types';
import { api } from '../services/api';
import { useAppData } from '../context/AppDataContext';
import { useNotification } from '../context/NotificationContext';

export const TrashView: React.FC = () => {
  const { refreshData, showConfirmDialog } = useAppData();
  const { showSuccess, showError } = useNotification();
  const [trashItems, setTrashItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrash = async () => {
    try {
      const data = await api.getTrash();
      setTrashItems(data);
    } catch (err: any) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleRestore = async (item: TrashItem) => {
    try {
      await api.restoreTrash(item.id);
      await fetchTrash();
      await refreshData();
      showSuccess(`Restored '${item.title}'`);
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleDeletePermanent = async (item: TrashItem) => {
    showConfirmDialog({
      title: 'Permanently Delete Item?',
      message: `Are you sure you want to permanently delete '${item.title}'? This action cannot be undone.`,
      isDanger: true,
      confirmLabel: 'Delete Permanently',
      onConfirm: async () => {
        try {
          await api.deleteTrashPermanently(item.id);
          await fetchTrash();
          showSuccess(`Permanently deleted '${item.title}'`);
        } catch (err: any) {
          showError(err.message);
        }
      },
    });
  };

  const handleEmptyTrash = () => {
    if (trashItems.length === 0) return;
    showConfirmDialog({
      title: 'Empty Entire Trash?',
      message: `Are you sure you want to permanently wipe all ${trashItems.length} items in the trash?`,
      isDanger: true,
      confirmLabel: 'Empty Trash Now',
      onConfirm: async () => {
        try {
          await api.emptyTrash();
          await fetchTrash();
          showSuccess('Trash emptied successfully');
        } catch (err: any) {
          showError(err.message);
        }
      },
    });
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-500">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Trash & Soft Recovery
            </h1>
            <p className="text-xs text-slate-400">
              Recover accidentally deleted shortcuts, tabs, labels & secure notes
            </p>
          </div>
        </div>

        {trashItems.length > 0 && (
          <button
            onClick={handleEmptyTrash}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/25 transition-transform active:scale-95"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Empty Trash ({trashItems.length})</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading trash items...</div>
      ) : trashItems.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Trash is Empty
          </p>
          <p className="text-xs text-slate-400">
            No deleted items currently in the recovery vault.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {trashItems.map(item => (
            <div
              key={item.id}
              className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                  {item.item_type}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Deleted on: {new Date(item.deleted_at).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRestore(item)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vault-500/10 hover:bg-vault-500/20 text-vault-600 dark:text-vault-400 font-bold text-xs transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore</span>
                </button>
                <button
                  onClick={() => handleDeletePermanent(item)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  title="Delete Permanently"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
