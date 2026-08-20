import React, { useState, useEffect } from 'react';
import { Search, ExternalLink, Plus, FolderPlus, FileText, Key, Heart, Trash2, Settings, ArrowRight } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { api } from '../../services/api';
import type { SearchResults } from '../../services/types';
import { DynamicIcon } from './IconPicker';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    setActiveView,
    openAddShortcutModal,
    openCreateTabModal,
    openCreateNoteModal,
  } = useAppData();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults>({ tabs: [], labels: [], shortcuts: [], notes: [] });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ tabs: [], labels: [], shortcuts: [], notes: [] });
      return;
    }

    const timer = setTimeout(() => {
      api.search(query).then(res => setResults(res)).catch(() => {});
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isCommandPaletteOpen) return null;

  const totalResults = [
    ...results.shortcuts,
    ...results.tabs,
    ...results.labels,
    ...results.notes,
  ];

  const quickActions = [
    { label: 'Add New Shortcut', icon: Plus, action: () => { openAddShortcutModal(); setIsCommandPaletteOpen(false); } },
    { label: 'Create Custom Tab', icon: FolderPlus, action: () => { openCreateTabModal(); setIsCommandPaletteOpen(false); } },
    { label: 'Add Secure Note', icon: FileText, action: () => { openCreateNoteModal(); setIsCommandPaletteOpen(false); } },
    { label: 'Password Generator', icon: Key, action: () => { setActiveView('generator'); setIsCommandPaletteOpen(false); } },
    { label: 'View Favorites', icon: Heart, action: () => { setActiveView('favorites'); setIsCommandPaletteOpen(false); } },
    { label: 'Open Trash', icon: Trash2, action: () => { setActiveView('trash'); setIsCommandPaletteOpen(false); } },
    { label: 'Application Settings', icon: Settings, action: () => { setActiveView('settings'); setIsCommandPaletteOpen(false); } },
  ];

  const handleSelect = (item: any) => {
    setIsCommandPaletteOpen(false);
    if (item.type === 'shortcut' && item.url) {
      api.openShortcut(item.id);
      window.open(item.url, '_blank');
    } else if (item.type === 'tab') {
      setActiveView(item.id);
    } else if (item.type === 'label') {
      setActiveView(item.tab_id);
    } else if (item.type === 'note') {
      setActiveView('notes');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[80vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search AviVault shortcuts, tabs, notes, credentials..."
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
            className="w-full bg-transparent text-base focus:outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
          />
          <kbd className="hidden sm:inline-block text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
            Esc
          </kbd>
        </div>

        {/* Content Section */}
        <div className="overflow-y-auto p-3 space-y-4 max-h-[60vh]">
          {query.trim() === '' ? (
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3 py-1 mb-1">
                Quick Actions & Navigation
              </div>
              <div className="space-y-1">
                {quickActions.map((qa, idx) => {
                  const Icon = qa.icon;
                  return (
                    <button
                      key={idx}
                      onClick={qa.action}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-vault-600 dark:text-vault-400 group-hover:scale-105 transition-transform">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                          {qa.label}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              {totalResults.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  No matching shortcuts, tabs, or notes found for "{query}"
                </div>
              ) : (
                <div className="space-y-1">
                  {totalResults.map((item, idx) => (
                    <button
                      key={`${item.type}-${item.id}-${idx}`}
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                        selectedIndex === idx
                          ? 'bg-vault-500 text-white shadow-md'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`p-2 rounded-lg ${selectedIndex === idx ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}
                          style={{ color: selectedIndex === idx ? '#fff' : item.color }}
                        >
                          <DynamicIcon name={item.icon} className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="text-sm font-semibold truncate">{item.title}</div>
                          <div className={`text-xs truncate ${selectedIndex === idx ? 'text-white/80' : 'text-slate-400'}`}>
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      {item.type === 'shortcut' && (
                        <ExternalLink className={`w-4 h-4 shrink-0 ml-2 ${selectedIndex === idx ? 'text-white' : 'text-slate-400'}`} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>Navigation:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">↑</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">↓</kbd>
            <span>Select:</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">Enter</kbd>
          </div>
          <span className="font-mono text-vault-500">AviVault Palette</span>
        </div>
      </div>
      <div className="fixed inset-0 -z-10" onClick={() => setIsCommandPaletteOpen(false)} />
    </div>
  );
};
