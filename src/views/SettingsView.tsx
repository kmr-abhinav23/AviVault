import React, { useState, useRef } from 'react';
import { Settings, Download, Upload, Shield, LayoutGrid, Sun, Trash2, Check, Server, RefreshCw, Compass } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useNotification } from '../context/NotificationContext';
import { useAppData } from '../context/AppDataContext';
import { api, getApiBase, setApiBase } from '../services/api';

export const SettingsView: React.FC = () => {
  const { theme, setTheme, layoutMode, setLayoutMode } = useTheme();
  const { showSuccess, showError } = useNotification();
  const { refreshData } = useAppData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [apiUrl, setApiUrl] = useState(getApiBase());
  const [testingConnection, setTestingConnection] = useState(false);
  const [browserPref, setBrowserPref] = useState<'chrome' | 'chooser' | 'inapp'>(
    (localStorage.getItem('avivault_browser_preference') as any) || 'chrome'
  );

  const handleSaveBrowserPref = (mode: 'chrome' | 'chooser' | 'inapp') => {
    setBrowserPref(mode);
    localStorage.setItem('avivault_browser_preference', mode);
    const label = mode === 'chrome' ? 'Direct Google Chrome' : mode === 'chooser' ? 'System Open With Picker (Just Once / Always)' : 'In-App Custom Tab';
    showSuccess(`Browser opening preference set to: ${label}`);
  };

  const handleSaveApiUrl = async (newUrl: string) => {
    setApiBase(newUrl);
    setApiUrl(getApiBase());
    setTestingConnection(true);
    try {
      await refreshData();
      showSuccess(`Connected successfully to ${getApiBase()}`);
    } catch (err: any) {
      showError(`Connection test failed for ${getApiBase()}: ${err.message}`);
    } finally {
      setTestingConnection(false);
    }
  };

  const handleExportBackup = () => {
    window.location.href = api.exportBackupUrl();
    showSuccess('Exporting encrypted AviVault JSON backup...');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const file = e.target.files[0];
    try {
      await api.importBackup(file);
      await refreshData();
      showSuccess('Successfully imported backup archive!');
    } catch (err: any) {
      showError(err.message);
    }
  };

  const handleClearActivity = async () => {
    try {
      await api.clearActivityLog();
      await refreshData();
      showSuccess('Cleared activity log history');
    } catch (err: any) {
      showError(err.message);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-3xl">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="p-3 rounded-2xl bg-vault-500/10 text-vault-500">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Application Settings
          </h1>
          <p className="text-xs text-slate-400">
            Manage local encryption backups, themes, browser target preferences, and offline settings
          </p>
        </div>
      </div>

      {/* Web Browser Launch Preferences */}
      <div className="p-6 rounded-3xl clay-card-light dark:clay-card-dark space-y-5">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-vault-500" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Shortcut URL Browser Launcher
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose how shortcut website links are launched on your mobile device
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => handleSaveBrowserPref('chrome')}
            className={`p-4 rounded-2xl border text-xs font-bold text-left flex flex-col justify-between space-y-2 transition-all ${
              browserPref === 'chrome'
                ? 'border-vault-500 bg-vault-500/10 text-vault-600 dark:text-vault-400 shadow-sm ring-2 ring-vault-500/20'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-extrabold text-sm">Direct Chrome</span>
              {browserPref === 'chrome' && <Check className="w-4 h-4 text-vault-500" />}
            </div>
            <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 leading-normal">
              Launches Google Chrome app directly without showing chooser or prompts.
            </p>
          </button>

          <button
            onClick={() => handleSaveBrowserPref('chooser')}
            className={`p-4 rounded-2xl border text-xs font-bold text-left flex flex-col justify-between space-y-2 transition-all ${
              browserPref === 'chooser'
                ? 'border-vault-500 bg-vault-500/10 text-vault-600 dark:text-vault-400 shadow-sm ring-2 ring-vault-500/20'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-extrabold text-sm">System Chooser</span>
              {browserPref === 'chooser' && <Check className="w-4 h-4 text-vault-500" />}
            </div>
            <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 leading-normal">
              Shows Android "Open with" picker (allows "Just Once" / "Always" choice).
            </p>
          </button>

          <button
            onClick={() => handleSaveBrowserPref('inapp')}
            className={`p-4 rounded-2xl border text-xs font-bold text-left flex flex-col justify-between space-y-2 transition-all ${
              browserPref === 'inapp'
                ? 'border-vault-500 bg-vault-500/10 text-vault-600 dark:text-vault-400 shadow-sm ring-2 ring-vault-500/20'
                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-extrabold text-sm">In-App Tab</span>
              {browserPref === 'inapp' && <Check className="w-4 h-4 text-vault-500" />}
            </div>
            <p className="text-[11px] font-normal text-slate-500 dark:text-slate-400 leading-normal">
              Opens links inside an embedded custom tab with back button.
            </p>
          </button>
        </div>
      </div>

      {/* Backend API Host Configuration */}
      <div className="p-6 rounded-3xl clay-card-light dark:clay-card-dark space-y-4">
        <div className="flex items-center gap-2">
          <Server className="w-5 h-5 text-vault-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Backend Server Host Configuration
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Specify your PC's IP address (e.g. <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono">http://192.168.x.x:8000/api</code>) when running the AviVault app on a physical Android mobile device connected via Wi-Fi/Hotspot.
        </p>

        <div className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              value={apiUrl}
              onChange={e => setApiUrl(e.target.value)}
              placeholder="http://192.168.1.100:8000/api"
              className="flex-1 px-3.5 py-2.5 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-100"
            />
            <button
              onClick={() => handleSaveApiUrl(apiUrl)}
              disabled={testingConnection}
              className="px-4 py-2.5 rounded-xl bg-vault-600 hover:bg-vault-500 text-white font-bold text-xs shadow-md shadow-vault-600/25 transition-transform active:scale-95 flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
            >
              {testingConnection ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>Save & Connect</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-slate-400">Presets:</span>
            <button
              onClick={() => handleSaveApiUrl('http://127.0.0.1:8000/api')}
              className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
            >
              Web Localhost (127.0.0.1)
            </button>
            <button
              onClick={() => handleSaveApiUrl('http://10.0.2.2:8000/api')}
              className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300"
            >
              Android Emulator (10.0.2.2)
            </button>
          </div>
        </div>
      </div>

      {/* Backup & Data Management */}
      <div className="p-6 rounded-3xl clay-card-light dark:clay-card-dark space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-vault-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Local Backup & Restore
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Export your entire vault (shortcuts, multi-URLs, custom tabs, encrypted credentials, notes) into an encrypted JSON file for safe local storage or migration.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleExportBackup}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-600 hover:bg-vault-500 text-white font-bold text-xs shadow-md shadow-vault-600/25 transition-transform active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Export Encrypted Backup</span>
          </button>

          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 font-bold text-xs cursor-pointer transition-colors">
            <Upload className="w-4 h-4 text-emerald-500" />
            <span>Import Encrypted Backup</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Appearance & Theme */}
      <div className="p-6 rounded-3xl clay-card-light dark:clay-card-dark space-y-5">
        <div className="flex items-center gap-2">
          <Sun className="w-5 h-5 text-amber-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Appearance & Theme
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(['light', 'dark', 'system'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`p-4 rounded-2xl border text-xs font-bold capitalize flex items-center justify-between transition-all ${
                theme === t
                  ? 'border-vault-500 bg-vault-500/10 text-vault-500 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{t} Theme</span>
              {theme === t && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* Default View Mode */}
      <div className="p-6 rounded-3xl clay-card-light dark:clay-card-dark space-y-5">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-5 h-5 text-sky-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Card Display Density
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(['grid', 'list', 'compact'] as const).map(m => (
            <button
              key={m}
              onClick={() => setLayoutMode(m)}
              className={`p-4 rounded-2xl border text-xs font-bold capitalize flex items-center justify-between transition-all ${
                layoutMode === m
                  ? 'border-vault-500 bg-vault-500/10 text-vault-500 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{m} Mode</span>
              {layoutMode === m && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      </div>

      {/* Data Maintenance */}
      <div className="p-6 rounded-3xl clay-card-light dark:clay-card-dark space-y-4">
        <div className="flex items-center gap-2 text-rose-500">
          <Trash2 className="w-5 h-5" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Activity Log History
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Clear the internal audit log entries recorded on your dashboard.
        </p>

        <button
          onClick={handleClearActivity}
          className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-xs transition-colors"
        >
          Clear Activity Logs
        </button>
      </div>
    </div>
  );
};
