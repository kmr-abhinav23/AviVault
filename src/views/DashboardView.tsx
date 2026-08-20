import React from 'react';
import {
  Star,
  Pin,
  FolderPlus,
  Plus,
  ArrowRight,
  ShieldCheck,
  Activity,
  Zap,
  Globe,
  Lock
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { ShortcutCard } from '../components/shortcuts/ShortcutCard';
import { DynamicIcon } from '../components/common/IconPicker';

export const DashboardView: React.FC = () => {
  const {
    tabs,
    shortcuts,
    notes,
    activityLogs,
    setActiveView,
    openAddShortcutModal,
    openCreateTabModal,
  } = useAppData();
  const { layoutMode } = useTheme();

  const favoriteShortcuts = shortcuts.filter(s => s.is_favorite);
  const pinnedShortcuts = shortcuts.filter(s => s.is_pinned);
  const totalUrlsCount = shortcuts.reduce((acc, s) => acc + (s.urls?.length || 1), 0);

  const gridClass =
    layoutMode === 'list'
      ? 'grid grid-cols-1 gap-3'
      : layoutMode === 'compact'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Welcome Banner */}
      <div className="relative p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-900 via-vault-950 to-slate-900 text-white overflow-hidden shadow-2xl border border-slate-800">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-vault-500/20 text-vault-400 text-xs font-bold border border-vault-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Local-First Encrypted Workspace</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome to <span className="bg-clip-text text-transparent bg-gradient-to-r from-vault-400 to-sky-300">AviVault</span>
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Your personal website shortcut organizer, portal directory, and credential manager. Zero external API calls, pure local privacy.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => openAddShortcutModal()}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-500 hover:bg-vault-400 text-white font-bold text-xs shadow-lg shadow-vault-500/30 transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Shortcut</span>
            </button>
            <button
              onClick={openCreateTabModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create Custom Tab</span>
            </button>
          </div>
        </div>

        {/* Subtle Background Glow */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-vault-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Vault Statistics Quick Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-vault-500/10 text-vault-500">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{shortcuts.length}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Shortcuts</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
            <FolderPlus className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{tabs.length}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Custom Tabs</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-pink-500/10 text-pink-500">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{notes.length}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Secure Notes</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{totalUrlsCount}</div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Portal URLs</div>
          </div>
        </div>
      </div>

      {/* Pinned Shortcuts Shelf if any */}
      {pinnedShortcuts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Pin className="w-5 h-5 text-vault-500 fill-vault-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Pinned Quick Access ({pinnedShortcuts.length})
            </h2>
          </div>
          <div className={gridClass}>
            {pinnedShortcuts.map(sc => (
              <ShortcutCard key={sc.id} shortcut={sc} />
            ))}
          </div>
        </div>
      )}

      {/* Favorites Shortcuts Shelf if any */}
      {favoriteShortcuts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Favorite Websites & Portals
              </h2>
            </div>
            <button
              onClick={() => setActiveView('favorites')}
              className="text-xs font-bold text-vault-500 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className={gridClass}>
            {favoriteShortcuts.slice(0, 6).map(sc => (
              <ShortcutCard key={sc.id} shortcut={sc} />
            ))}
          </div>
        </div>
      )}

      {/* Tabs Overview Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Workspace Tabs ({tabs.length})
          </h2>
          <button
            onClick={openCreateTabModal}
            className="text-xs font-bold text-vault-500 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Tab</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tabs.map(tab => (
            <div
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className="p-5 rounded-2xl clay-card-light dark:clay-card-dark cursor-pointer group flex items-start justify-between"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs"
                    style={{ backgroundColor: `${tab.color}15`, color: tab.color }}
                  >
                    <DynamicIcon name={tab.icon} className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-vault-500 transition-colors">
                    {tab.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {tab.description || 'No description'}
                </p>
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-2 pt-1">
                  <span>{tab.labels?.length || 0} Labels</span>
                  <span>•</span>
                  <span>{tab.shortcuts_count || 0} Shortcuts</span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all shrink-0 ml-2" />
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Log Feed */}
      {activityLogs.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-vault-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Vault Activity
            </h2>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            {activityLogs.slice(0, 5).map(log => (
              <div key={log.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800/60 last:border-0">
                <div className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full ${log.action_type === 'opened' ? 'bg-emerald-500' : 'bg-vault-500'}`} />
                  <span className="font-bold text-slate-800 dark:text-slate-200">{log.title}</span>
                  <span className="text-slate-400">— {log.details}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
