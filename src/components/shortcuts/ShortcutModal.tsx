import React, { useState, useEffect } from 'react';
import { X, Globe, Lock, Upload, Key, Tag } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useNotification } from '../../context/NotificationContext';
import { IconPicker } from '../common/IconPicker';
import { ColorPicker } from '../common/ColorPicker';
import { MultiUrlEditor } from './MultiUrlEditor';
import { CustomFieldsEditor } from './CustomFieldsEditor';
import { api } from '../../services/api';
import type { ShortcutURL, CustomField } from '../../services/types';

export const ShortcutModal: React.FC = () => {
  const {
    tabs,
    isShortcutModalOpen,
    setIsShortcutModalOpen,
    editingShortcut,
    refreshData,
  } = useAppData();
  const { showSuccess, showError } = useNotification();

  const [tabId, setTabId] = useState('');
  const [labelId, setLabelId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Globe');
  const [color, setColor] = useState('#0284c7');
  const [tagsStr, setTagsStr] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const [urls, setUrls] = useState<ShortcutURL[]>([]);
  
  // Credentials
  const [showCreds, setShowCreds] = useState(false);
  const [accountName, setAccountName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [credNotes, setCredNotes] = useState('');

  // Custom Fields
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  // Local File Upload
  const [attachments, setAttachments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (editingShortcut) {
      setTabId(editingShortcut.tab_id || tabs[0]?.id || '');
      setLabelId(editingShortcut.label_id);
      setName(editingShortcut.name || '');
      setDescription(editingShortcut.description || '');
      setIcon(editingShortcut.icon || 'Globe');
      setColor(editingShortcut.color || '#0284c7');
      setTagsStr(editingShortcut.tags ? editingShortcut.tags.join(', ') : '');
      setIsFavorite(editingShortcut.is_favorite || false);
      setIsPinned(editingShortcut.is_pinned || false);
      setUrls(editingShortcut.urls?.length ? editingShortcut.urls : [{ title: 'Main Portal', url: 'https://', is_primary: true }]);

      if (editingShortcut.credentials) {
        setShowCreds(true);
        setAccountName(editingShortcut.credentials.account_name || '');
        setUsername(editingShortcut.credentials.username || '');
        setEmail(editingShortcut.credentials.email || '');
        setPassword(editingShortcut.credentials.password || '');
        setCredNotes(editingShortcut.credentials.notes || '');
      } else {
        setShowCreds(false);
        setAccountName('');
        setUsername('');
        setEmail('');
        setPassword('');
        setCredNotes('');
      }

      setCustomFields(editingShortcut.custom_fields || []);
      setAttachments(editingShortcut.attachments || []);
    }
  }, [editingShortcut, tabs]);

  if (!isShortcutModalOpen) return null;

  const currentTab = tabs.find(t => t.id === tabId);

  const generateQuickPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let res = '';
    for (let i = 0; i < 16; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(res);
    setShowCreds(true);
    showSuccess('Generated 16-character secure password');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    setUploading(true);
    try {
      if (editingShortcut?.id) {
        const att = await api.uploadAttachment(file, editingShortcut.id);
        setAttachments(prev => [...prev, att]);
      } else {
        showError('Please save the shortcut before attaching files.');
      }
    } catch (err: any) {
      showError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showError('Shortcut name is required');
      return;
    }
    if (!tabId) {
      showError('Please select a target Tab');
      return;
    }

    const tagsArr = tagsStr.split(',').map(t => t.trim()).filter(Boolean);

    const payload: any = {
      tab_id: tabId,
      label_id: labelId || null,
      name,
      description,
      icon,
      color,
      tags: tagsArr,
      is_favorite: isFavorite,
      is_pinned: isPinned,
      urls,
      custom_fields: customFields,
    };

    if (showCreds && (username || email || password || accountName || credNotes)) {
      payload.credentials = {
        account_name: accountName,
        username,
        email,
        password,
        notes: credNotes,
      };
    } else {
      payload.credentials = null;
    }

    try {
      if (editingShortcut?.id) {
        await api.updateShortcut(editingShortcut.id, payload);
        showSuccess(`Updated shortcut '${name}'`);
      } else {
        await api.createShortcut(payload);
        showSuccess(`Created shortcut '${name}'`);
      }
      await refreshData();
      setIsShortcutModalOpen(false);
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
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-vault-500/10 text-vault-500">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingShortcut?.id ? 'Edit Shortcut' : 'Add Website Shortcut'}
            </h2>
          </div>
          <button
            onClick={() => setIsShortcutModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Target Tab & Label */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                Tab *
              </label>
              <select
                value={tabId}
                onChange={e => { setTabId(e.target.value); setLabelId(undefined); }}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-100"
              >
                {tabs.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                Label (Optional Grouping)
              </label>
              <select
                value={labelId || ''}
                onChange={e => setLabelId(e.target.value || undefined)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-100"
              >
                <option value="">-- No Label (Unlabeled) --</option>
                {currentTab?.labels.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Name & Description */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                Shortcut Name *
              </label>
              <input
                type="text"
                placeholder="e.g. Gauhati University Student Portal"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                Description (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Brief summary or instructions..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-100 resize-none"
              />
            </div>
          </div>

          {/* Icon & Color Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60">
            <IconPicker value={icon} onChange={setIcon} />
            <ColorPicker value={color} onChange={setColor} />
          </div>

          {/* Multi-URLs Component */}
          <MultiUrlEditor urls={urls} onChange={setUrls} />

          {/* Optional Credentials Accordion */}
          <div className="border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-800/40 space-y-4">
            <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowCreds(!showCreds)}>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-vault-500" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Credential Information (Encrypted & Optional)
                </span>
              </div>
              <input
                type="checkbox"
                checked={showCreds}
                onChange={e => setShowCreds(e.target.checked)}
                className="w-4 h-4 rounded text-vault-600 focus:ring-vault-500"
              />
            </div>

            {showCreds && (
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-500">Account Name</label>
                    <input
                      type="text"
                      placeholder="e.g. GU Portal Account"
                      value={accountName}
                      onChange={e => setAccountName(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500">Username / Student ID</label>
                    <input
                      type="text"
                      placeholder="Username"
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-500">Email Address</label>
                    <input
                      type="email"
                      placeholder="user@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span>Password</span>
                      <button
                        type="button"
                        onClick={generateQuickPassword}
                        className="text-vault-500 font-bold hover:underline flex items-center gap-1"
                      >
                        <Key className="w-3 h-3" />
                        <span>Generate</span>
                      </button>
                    </div>
                    <input
                      type="password"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Custom Fields Component */}
          <CustomFieldsEditor fields={customFields} onChange={setCustomFields} />

          {/* Tags */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Tags (Comma separated)
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="college, portal, gu, exam"
                value={tagsStr}
                onChange={e => setTagsStr(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Attachments list if editing */}
          {editingShortcut?.id && (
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

          {/* Footer Submit Bar */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFavorite}
                  onChange={e => setIsFavorite(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-amber-500"
                />
                <span>Favorite</span>
              </label>
              <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={e => setIsPinned(e.target.checked)}
                  className="rounded text-vault-500 focus:ring-vault-500"
                />
                <span>Pin to Top</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsShortcutModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-bold text-white bg-vault-600 hover:bg-vault-500 rounded-xl shadow-md shadow-vault-600/25 transition-transform active:scale-95"
              >
                {editingShortcut?.id ? 'Save Changes' : 'Create Shortcut'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
