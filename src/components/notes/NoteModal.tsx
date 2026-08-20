import React, { useState, useEffect } from 'react';
import { X, Lock, Upload } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useNotification } from '../../context/NotificationContext';
import { IconPicker } from '../common/IconPicker';
import { ColorPicker } from '../common/ColorPicker';
import { CustomFieldsEditor } from '../shortcuts/CustomFieldsEditor';
import { api } from '../../services/api';
import type { CustomField } from '../../services/types';

export const NoteModal: React.FC = () => {
  const { isNoteModalOpen, setIsNoteModalOpen, editingNote, refreshData } = useAppData();
  const { showSuccess, showError } = useNotification();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('FileText');
  const [color, setColor] = useState('#ec4899');
  const [content, setContent] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title || '');
      setDescription(editingNote.description || '');
      setIcon(editingNote.icon || 'FileText');
      setColor(editingNote.color || '#ec4899');
      setContent(editingNote.content || '');
      setTagsStr(editingNote.tags ? editingNote.tags.join(', ') : '');
      setIsFavorite(editingNote.is_favorite || false);
      setIsPinned(editingNote.is_pinned || false);
      setCustomFields(editingNote.custom_fields || []);
      setAttachments(editingNote.attachments || []);
    } else {
      setTitle('');
      setDescription('');
      setIcon('FileText');
      setColor('#ec4899');
      setContent('');
      setTagsStr('');
      setIsFavorite(false);
      setIsPinned(false);
      setCustomFields([]);
      setAttachments([]);
    }
  }, [editingNote]);

  if (!isNoteModalOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    setUploading(true);
    try {
      if (editingNote?.id) {
        const att = await api.uploadAttachment(file, undefined, editingNote.id);
        setAttachments(prev => [...prev, att]);
      } else {
        showError('Please save the secure note before attaching files.');
      }
    } catch (err: any) {
      showError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showError('Note title is required');
      return;
    }

    const tagsArr = tagsStr.split(',').map(t => t.trim()).filter(Boolean);

    const payload = {
      title,
      description,
      icon,
      color,
      content,
      tags: tagsArr,
      is_favorite: isFavorite,
      is_pinned: isPinned,
      custom_fields: customFields,
    };

    try {
      if (editingNote?.id) {
        await api.updateNote(editingNote.id, payload);
        showSuccess(`Updated secure note '${title}'`);
      } else {
        await api.createNote(payload);
        showSuccess(`Created secure note '${title}'`);
      }
      await refreshData();
      setIsNoteModalOpen(false);
    } catch (err: any) {
      showError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-500">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingNote?.id ? 'Edit Secure Note' : 'Create Secure Encrypted Note'}
            </h2>
          </div>
          <button
            onClick={() => setIsNoteModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Note Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Wi-Fi Password, Server SSH Keys, Recovery Codes"
              value={title}
              onChange={e => setTitle(e.target.value)}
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
              placeholder="Brief summary..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
            <IconPicker value={icon} onChange={setIcon} />
            <ColorPicker value={color} onChange={setColor} />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Encrypted Note Content
            </label>
            <textarea
              rows={5}
              placeholder="Store confidential text, passwords, recovery keys..."
              value={content}
              onChange={e => setContent(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 font-mono resize-none"
            />
          </div>

          <CustomFieldsEditor fields={customFields} onChange={setCustomFields} />

          {/* Attachments list if editing */}
          {editingNote?.id && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Local Attachments
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Upload className="w-4 h-4 text-vault-500" />
                  <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                  <input type="file" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              <div className="space-y-1">
                {attachments.map(att => (
                  <div key={att.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
                    <span className="truncate">{att.file_name}</span>
                    <a href={api.downloadAttachmentUrl(att.id)} target="_blank" rel="noreferrer" className="text-vault-500 font-bold hover:underline">
                      Download
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFavorite}
                  onChange={e => setIsFavorite(e.target.checked)}
                  className="rounded text-amber-500"
                />
                <span>Favorite</span>
              </label>
              <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={e => setIsPinned(e.target.checked)}
                  className="rounded text-vault-500"
                />
                <span>Pin to Top</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-bold text-white bg-pink-600 hover:bg-pink-500 rounded-xl shadow-md shadow-pink-600/25 transition-transform active:scale-95"
              >
                {editingNote?.id ? 'Save Changes' : 'Create Secure Note'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
