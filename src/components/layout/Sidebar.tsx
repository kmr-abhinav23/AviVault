import React from 'react';
import {
  LayoutDashboard,
  Heart,
  FolderPlus,
  FileText,
  Key,
  Trash2,
  Settings,
  Plus,
  Lock,
  X
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { DynamicIcon } from '../common/IconPicker';

export const Sidebar: React.FC = () => {
  const {
    tabs,
    activeView,
    setActiveView,
    openCreateTabModal,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  } = useAppData();

  const mainNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'favorites', label: 'Favorites', icon: Heart },
  ];

  const secondaryNav = [
    { id: 'notes', label: 'Secure Notes', icon: FileText },
    { id: 'generator', label: 'Password Generator', icon: Key },
    { id: 'trash', label: 'Trash', icon: Trash2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderContent = () => (
    <div className="flex flex-col justify-between h-full">
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveView('dashboard')}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-vault-600 to-sky-400 text-white flex items-center justify-center shadow-lg shadow-vault-500/25">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-900 dark:text-white leading-none">
              AviVault
            </h1>
            <span className="text-[10px] font-semibold tracking-wider text-vault-500 uppercase">
              Credential Vault
            </span>
          </div>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Core Pages */}
        <div className="space-y-1">
          {mainNav.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-vault-500 text-white shadow-md shadow-vault-500/20 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* My Tabs Section */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              My Tabs ({tabs.length})
            </span>
            <button
              onClick={() => { setIsMobileMenuOpen(false); openCreateTabModal(); }}
              className="p-1 rounded-lg text-slate-400 hover:text-vault-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Create Custom Tab"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            {tabs.map(tab => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveView(tab.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all group ${
                    isActive
                      ? 'bg-vault-500/10 dark:bg-vault-500/20 text-vault-600 dark:text-vault-400 font-semibold border border-vault-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <DynamicIcon name={tab.icon} className="w-4 h-4 shrink-0" style={{ color: tab.color }} />
                    <span className="truncate">{tab.name}</span>
                  </div>
                  {tab.shortcuts_count !== undefined && tab.shortcuts_count > 0 && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-vault-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                      {tab.shortcuts_count}
                    </span>
                  )}
                </button>
              );
            })}

            {tabs.length === 0 && (
              <button
                onClick={() => { setIsMobileMenuOpen(false); openCreateTabModal(); }}
                className="w-full text-left px-3 py-2 text-xs text-slate-400 hover:text-vault-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex items-center gap-2"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Create first tab...</span>
              </button>
            )}
          </div>
        </div>

        {/* Tools & Utilities */}
        <div className="space-y-1 border-t border-slate-100 dark:border-slate-800/80 pt-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-3">
            Vault Tools
          </span>
          {secondaryNav.map(item => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-vault-500 text-white shadow-md shadow-vault-500/20 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sidebar Footer Badge */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800/80">
        <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/40 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Local-First Vault</span>
          </div>
          <span className="text-[10px] font-mono">v1.0</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0 z-30 transition-colors flex-col justify-between">
        {renderContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl border-r border-slate-200 dark:border-slate-800">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
};
