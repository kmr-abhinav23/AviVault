import React, { useState } from 'react';
import { Star, Pin, Lock, Edit2, Trash2, Copy, Paperclip } from 'lucide-react';
import type { SecureNote } from '../../services/types';
import { useAppData } from '../../context/AppDataContext';
import { useNotification } from '../../context/NotificationContext';
import { DynamicIcon } from '../common/IconPicker';
import { api } from '../../services/api';

export const NoteCard: React.FC<{ note: SecureNote }> = ({ note }) => {
  const { setEditingNote, setIsNoteModalOpen, deleteNoteWithUndo, refreshData } = useAppData();
  const { showSuccess, showError } = useNotification();
  const [showContent, setShowContent] = useState(false);

  const handleToggleFavorite = async () => {
    try {
      await api.updateNote(note.id, { is_favorite: !note.is_favorite });
      refreshData();
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleCopyContent = () => {
    if (note.content) {
      navigator.clipboard.writeText(note.content);
      showSuccess('Secure note content copied to clipboard');
    }
  };

  return (
    <div className="p-5 rounded-2xl clay-card-light dark:clay-card-dark flex flex-col justify-between space-y-4 group">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${note.color}15`, color: note.color, border: `1px solid ${note.color}30` }}
            >
              <DynamicIcon name={note.icon} className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {note.title}
                </h3>
                {note.is_pinned && <Pin className="w-3.5 h-3.5 text-vault-500 fill-vault-500" />}
                {note.is_favorite && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
              </div>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                {note.description || 'Secure encrypted note'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleToggleFavorite}
              className={`p-1.5 rounded-lg transition-colors ${note.is_favorite ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600 hover:text-amber-500'}`}
            >
              <Star className="w-4 h-4 fill-current" />
            </button>
            <button
              onClick={() => { setEditingNote(note); setIsNoteModalOpen(true); }}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => deleteNoteWithUndo(note)}
              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/40"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Encrypted Content Box */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1 font-semibold text-slate-500">
              <Lock className="w-3 h-3 text-vault-500" />
              <span>AES-256 Content</span>
            </span>
            <button
              onClick={() => setShowContent(!showContent)}
              className="text-vault-500 hover:underline font-bold"
            >
              {showContent ? 'Hide' : 'Reveal'}
            </button>
          </div>

          <div className="text-xs font-mono text-slate-700 dark:text-slate-200 break-words line-clamp-3">
            {showContent ? (
              note.content || '(Empty Note)'
            ) : (
              '••••••••••••••••••••••••••••••••'
            )}
          </div>
        </div>
      </div>

      {/* Footer Tags & Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          {note.attachments && note.attachments.length > 0 && (
            <span className="flex items-center gap-1 font-medium">
              <Paperclip className="w-3.5 h-3.5" />
              <span>{note.attachments.length}</span>
            </span>
          )}
        </div>

        <button
          onClick={handleCopyContent}
          className="flex items-center gap-1 text-vault-500 hover:text-vault-600 font-bold"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>Copy Content</span>
        </button>
      </div>
    </div>
  );
};
