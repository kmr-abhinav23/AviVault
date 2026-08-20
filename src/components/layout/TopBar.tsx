import React from 'react';
import { Search, Plus, LayoutGrid, List, AlignJustify, Moon, Sun, Monitor, Menu } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useTheme } from '../../context/ThemeContext';

export const TopBar: React.FC = () => {
  const { setIsCommandPaletteOpen, openAddShortcutModal, setIsMobileMenuOpen } = useAppData();
  const { theme, setTheme, layoutMode, setLayoutMode } = useTheme();

  return (
    <header className="h-16 px-3 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-20 transition-colors gap-2">
      <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          title="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar Button */}
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 w-full max-w-[180px] sm:max-w-xs md:max-w-md bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 rounded-xl text-left text-slate-400 transition-all group shrink"
        >
          <Search className="w-4 h-4 text-slate-400 group-hover:text-vault-500 transition-colors shrink-0" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex-1 truncate">
            Search...
          </span>
          <kbd className="hidden sm:inline-block text-[10px] font-mono font-semibold bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-600 shadow-2xs">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Layout Mode Selector */}
        <div className="hidden sm:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/50 text-slate-500">
          <button
            onClick={() => setLayoutMode('grid')}
            className={`p-1.5 rounded-lg transition-colors ${layoutMode === 'grid' ? 'bg-white dark:bg-slate-700 text-vault-500 font-bold shadow-xs' : 'hover:text-slate-800 dark:hover:text-white'}`}
            title="Grid Cards Layout"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayoutMode('list')}
            className={`p-1.5 rounded-lg transition-colors ${layoutMode === 'list' ? 'bg-white dark:bg-slate-700 text-vault-500 font-bold shadow-xs' : 'hover:text-slate-800 dark:hover:text-white'}`}
            title="Compact Rows List Layout"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLayoutMode('compact')}
            className={`p-1.5 rounded-lg transition-colors ${layoutMode === 'compact' ? 'bg-white dark:bg-slate-700 text-vault-500 font-bold shadow-xs' : 'hover:text-slate-800 dark:hover:text-white'}`}
            title="Dense High-Density Layout"
          >
            <AlignJustify className="w-4 h-4" />
          </button>
        </div>

        {/* Theme Selector */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/50 text-slate-500">
          <button
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-lg transition-colors ${theme === 'light' ? 'bg-white dark:bg-slate-700 text-amber-500 shadow-xs' : 'hover:text-slate-800 dark:hover:text-white'}`}
            title="Light Theme"
          >
            <Sun className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded-lg transition-colors ${theme === 'dark' ? 'bg-white dark:bg-slate-700 text-vault-400 shadow-xs' : 'hover:text-slate-800 dark:hover:text-white'}`}
            title="Dark Theme"
          >
            <Moon className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`p-1.5 rounded-lg transition-colors ${theme === 'system' ? 'bg-white dark:bg-slate-700 text-sky-500 shadow-xs' : 'hover:text-slate-800 dark:hover:text-white'}`}
            title="System Theme"
          >
            <Monitor className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={() => openAddShortcutModal()}
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-vault-600 to-sky-500 hover:from-vault-500 hover:to-sky-400 text-white font-bold text-xs shadow-md shadow-vault-500/25 transition-all hover:scale-105 active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Shortcut</span>
        </button>
      </div>
    </header>
  );
};
