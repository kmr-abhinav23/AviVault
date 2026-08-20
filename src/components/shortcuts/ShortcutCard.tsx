import React, { useState } from 'react';
import {
  ExternalLink,
  MoreVertical,
  Star,
  Pin,
  Eye,
  EyeOff,
  Copy,
  Edit2,
  Trash2,
  Copy as DuplicateIcon,
  Globe,
  ChevronDown
} from 'lucide-react';
import type { Shortcut } from '../../services/types';
import { useAppData } from '../../context/AppDataContext';
import { useNotification } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';
import { DynamicIcon } from '../common/IconPicker';
import { api } from '../../services/api';
import { openExternalUrl } from '../../utils/openUrl';

export const ShortcutCard: React.FC<{ shortcut: Shortcut }> = ({ shortcut }) => {
  const {
    setEditingShortcut,
    setIsShortcutModalOpen,
    deleteShortcutWithUndo,
    refreshData,
  } = useAppData();
  const { showSuccess, showError } = useNotification();
  const { layoutMode } = useTheme();

  const [showPassword, setShowPassword] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUrlDropdown, setShowUrlDropdown] = useState(false);

  const primaryUrlObj = shortcut.urls.find(u => u.is_primary) || shortcut.urls[0];
  const primaryUrl = primaryUrlObj?.url || '#';

  const handleOpenPrimary = (e: React.MouseEvent) => {
    e.stopPropagation();
    api.openShortcut(shortcut.id);
    openExternalUrl(primaryUrl);
  };

  const handleOpenSpecificUrl = (url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setShowUrlDropdown(false);
    api.openShortcut(shortcut.id);
    openExternalUrl(url);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showSuccess(`${label} copied to clipboard`);
  };

  const handleToggleFavorite = async () => {
    try {
      await api.updateShortcut(shortcut.id, { is_favorite: !shortcut.is_favorite });
      refreshData();
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleTogglePin = async () => {
    try {
      await api.updateShortcut(shortcut.id, { is_pinned: !shortcut.is_pinned });
      refreshData();
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleDuplicate = async () => {
    try {
      await api.duplicateShortcut(shortcut.id);
      refreshData();
      showSuccess(`Duplicated shortcut '${shortcut.name}'`);
    } catch (err: any) {
      showError(err.message);
    }
  };

  // 1. Compact Layout Mode (Dense row layout)
  if (layoutMode === 'compact') {
    return (
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-vault-500/50 transition-all shadow-xs group gap-3 ${showDropdown || showUrlDropdown ? 'relative z-50 ring-2 ring-vault-500/20' : 'relative z-1'}`}>
        <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${shortcut.color}20`, color: shortcut.color }}
          >
            <DynamicIcon name={shortcut.icon} className="w-4 h-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {shortcut.name}
              </h4>
              {shortcut.is_pinned && <Pin className="w-3 h-3 text-vault-500 fill-vault-500 shrink-0" />}
              {shortcut.is_favorite && <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />}
            </div>
            <p className="text-[11px] text-slate-400 truncate font-mono mt-0.5">{primaryUrl}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100 dark:border-slate-800/80">
          <button
            onClick={handleOpenPrimary}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-vault-600 hover:bg-vault-500 text-white font-bold text-xs shadow-xs transition-transform active:scale-95"
          >
            <span>Open</span>
            <ExternalLink className="w-3 h-3" />
          </button>

          <div className="flex items-center gap-1">
            <button
              onClick={() => { setEditingShortcut(shortcut); setIsShortcutModalOpen(true); }}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => deleteShortcutWithUndo(shortcut)}
              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Full Horizontal List Layout Mode
  if (layoutMode === 'list') {
    return (
      <div className={`p-4 rounded-2xl clay-card flex flex-col md:flex-row md:items-center justify-between gap-4 group transition-all ${showDropdown || showUrlDropdown ? 'relative z-50 shadow-2xl ring-2 ring-vault-500/20' : 'relative z-1'}`}>
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-xs shrink-0"
            style={{ backgroundColor: `${shortcut.color}15`, color: shortcut.color, border: `1px solid ${shortcut.color}30` }}
          >
            <DynamicIcon name={shortcut.icon} className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {shortcut.name}
              </h3>
              {shortcut.is_pinned && <span title="Pinned"><Pin className="w-3.5 h-3.5 text-vault-500 fill-vault-500" /></span>}
              {shortcut.is_favorite && <span title="Favorite"><Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /></span>}
            </div>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {shortcut.description || primaryUrl}
            </p>
          </div>

          {shortcut.tags && shortcut.tags.length > 0 && (
            <div className="hidden lg:flex items-center gap-1 shrink-0">
              {shortcut.tags.slice(0, 3).map((tag, idx) => (
                <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action Controls & Open Button */}
        <div className="flex items-center gap-3 shrink-0">
          {shortcut.credentials?.username && (
            <button
              onClick={() => handleCopy(shortcut.credentials!.username!, 'Username')}
              className="hidden sm:flex items-center gap-1 text-xs font-mono px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-vault-500"
              title="Copy Username"
            >
              <Copy className="w-3 h-3" />
              <span className="truncate max-w-[100px]">{shortcut.credentials.username}</span>
            </button>
          )}

          <div className="relative">
            <div className="flex items-center gap-1">
              <button
                onClick={handleOpenPrimary}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-vault-600 hover:bg-vault-500 text-white font-bold text-xs shadow-sm shadow-vault-600/20 transition-transform active:scale-95"
              >
                <span>Open</span>
                <ExternalLink className="w-3 h-3" />
              </button>

              {shortcut.urls.length > 1 && (
                <button
                  onClick={() => setShowUrlDropdown(!showUrlDropdown)}
                  className="p-1.5 rounded-xl bg-vault-700 hover:bg-vault-600 text-white shadow-sm"
                  title="More Portal URLs"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              )}
            </div>

            {showUrlDropdown && shortcut.urls.length > 1 && (
              <>
                <div className="fixed inset-0 z-40 bg-black/5" onClick={(e) => { e.stopPropagation(); setShowUrlDropdown(false); }} />
                <div className="absolute right-0 top-9 z-50 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1 text-xs animate-slide-up">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Related Portals ({shortcut.urls.length})
                  </div>
                  {shortcut.urls.map((u, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => handleOpenSpecificUrl(u.url, e)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between text-slate-700 dark:text-slate-200"
                    >
                      <span className="truncate">{u.title}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleToggleFavorite}
            className={`p-1.5 rounded-lg transition-colors ${shortcut.is_favorite ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600 hover:text-amber-500'}`}
          >
            <Star className="w-4 h-4 fill-current" />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40 bg-black/5" onClick={(e) => { e.stopPropagation(); setShowDropdown(false); }} />
                <div
                  className="absolute right-0 top-8 z-50 w-52 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 text-xs text-slate-700 dark:text-slate-200 animate-slide-up"
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    onClick={() => { setShowDropdown(false); handleTogglePin(); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Pin className="w-3.5 h-3.5 text-vault-500" />
                    <span>{shortcut.is_pinned ? 'Unpin' : 'Pin to Top'}</span>
                  </button>
                  <button
                    onClick={() => { setShowDropdown(false); setEditingShortcut(shortcut); setIsShortcutModalOpen(true); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-sky-500" />
                    <span>Edit Shortcut</span>
                  </button>
                  <button
                    onClick={() => { setShowDropdown(false); handleDuplicate(); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <DuplicateIcon className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    onClick={() => { setShowDropdown(false); handleCopy(primaryUrl, 'Primary URL'); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy URL</span>
                  </button>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                  <button
                    onClick={() => { setShowDropdown(false); deleteShortcutWithUndo(shortcut); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-rose-50 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center gap-2 font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Move to Trash</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. Standard Card Grid Layout Mode
  return (
    <div className={`p-5 rounded-2xl clay-card group flex flex-col justify-between space-y-4 transition-all ${showDropdown || showUrlDropdown ? 'relative z-50 shadow-2xl ring-2 ring-vault-500/20' : 'relative z-1'}`}>
      {/* Top Card Bar */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-xs shrink-0"
            style={{ backgroundColor: `${shortcut.color}15`, color: shortcut.color, border: `1px solid ${shortcut.color}30` }}
          >
            <DynamicIcon name={shortcut.icon} className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {shortcut.name}
              </h3>
              {shortcut.is_pinned && <span title="Pinned"><Pin className="w-3.5 h-3.5 text-vault-500 fill-vault-500" /></span>}
              {shortcut.is_favorite && <span title="Favorite"><Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /></span>}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
              {shortcut.description || 'No description provided'}
            </p>
          </div>
        </div>

        {/* Action Menu Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleToggleFavorite}
            className={`p-1.5 rounded-lg transition-colors ${shortcut.is_favorite ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600 hover:text-amber-500'}`}
          >
            <Star className="w-4 h-4 fill-current" />
          </button>
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40 bg-black/5" onClick={(e) => { e.stopPropagation(); setShowDropdown(false); }} />
                <div
                  className="absolute right-0 top-8 z-50 w-52 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 text-xs text-slate-700 dark:text-slate-200 animate-slide-up"
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    onClick={() => { setShowDropdown(false); handleTogglePin(); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Pin className="w-3.5 h-3.5 text-vault-500" />
                    <span>{shortcut.is_pinned ? 'Unpin' : 'Pin to Top'}</span>
                  </button>
                  <button
                    onClick={() => { setShowDropdown(false); setEditingShortcut(shortcut); setIsShortcutModalOpen(true); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-sky-500" />
                    <span>Edit Shortcut</span>
                  </button>
                  <button
                    onClick={() => { setShowDropdown(false); handleDuplicate(); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <DuplicateIcon className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    onClick={() => { setShowDropdown(false); handleCopy(primaryUrl, 'Primary URL'); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy URL</span>
                  </button>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                  <button
                    onClick={() => { setShowDropdown(false); deleteShortcutWithUndo(shortcut); }}
                    className="w-full px-3.5 py-2 text-left hover:bg-rose-50 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center gap-2 font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Move to Trash</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Multi-URLs Section */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 min-w-0">
            <Globe className="w-3.5 h-3.5 text-vault-500 shrink-0" />
            <span className="truncate font-mono text-[11px]">{primaryUrlObj?.title || 'Main Portal'}</span>
          </div>

          <div className="relative shrink-0">
            <div className="flex items-center gap-1">
              <button
                onClick={handleOpenPrimary}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vault-600 hover:bg-vault-500 text-white font-bold text-xs shadow-sm shadow-vault-600/20 transition-transform active:scale-95"
              >
                <span>Open Website</span>
                <ExternalLink className="w-3 h-3" />
              </button>

              {shortcut.urls.length > 1 && (
                <button
                  onClick={() => setShowUrlDropdown(!showUrlDropdown)}
                  className="p-1.5 rounded-xl bg-vault-700 hover:bg-vault-600 text-white shadow-sm"
                  title="More Portal URLs"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              )}
            </div>

            {showUrlDropdown && shortcut.urls.length > 1 && (
              <>
                <div className="fixed inset-0 z-40 bg-black/5" onClick={(e) => { e.stopPropagation(); setShowUrlDropdown(false); }} />
                <div className="absolute right-0 top-9 z-50 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1 text-xs animate-slide-up">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Related Portals ({shortcut.urls.length})
                  </div>
                  {shortcut.urls.map((u, idx) => (
                    <button
                      key={idx}
                      onClick={(e) => handleOpenSpecificUrl(u.url, e)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between text-slate-700 dark:text-slate-200"
                    >
                      <span className="truncate">{u.title}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Credential Bar if exists */}
      {shortcut.credentials && (
        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5 text-xs">
          {shortcut.credentials.username && (
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="text-[11px] text-slate-400">Username:</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-semibold font-mono truncate">{shortcut.credentials.username}</span>
                <button
                  onClick={() => handleCopy(shortcut.credentials!.username!, 'Username')}
                  className="text-slate-400 hover:text-vault-500 shrink-0"
                  title="Copy Username"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {shortcut.credentials.password && (
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="text-[11px] text-slate-400">Password:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono tracking-widest font-bold">
                  {showPassword ? shortcut.credentials.password : '••••••••••••'}
                </span>
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-vault-500"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => handleCopy(shortcut.credentials!.password!, 'Password')}
                  className="text-slate-400 hover:text-vault-500"
                  title="Copy Password"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tags Badges */}
      {shortcut.tags && shortcut.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {shortcut.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
