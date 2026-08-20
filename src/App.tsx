import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardView } from './views/DashboardView';
import { TabView } from './views/TabView';
import { FavoritesView } from './views/FavoritesView';
import { NotesView } from './views/NotesView';
import { TrashView } from './views/TrashView';
import { SettingsView } from './views/SettingsView';
import { PasswordGeneratorCard } from './components/generator/PasswordGeneratorCard';
import { ShortcutModal } from './components/shortcuts/ShortcutModal';
import { TabModal } from './components/tabs/TabModal';
import { LabelModal } from './components/tabs/LabelModal';
import { NoteModal } from './components/notes/NoteModal';

const MainContentRouter: React.FC = () => {
  const { activeView, loading } = useAppData();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 border-4 border-vault-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-bold text-slate-500">Decrypting AviVault...</span>
      </div>
    );
  }

  if (activeView === 'dashboard') return <DashboardView />;
  if (activeView === 'favorites') return <FavoritesView />;
  if (activeView === 'notes') return <NotesView />;
  if (activeView === 'generator') return <PasswordGeneratorCard />;
  if (activeView === 'trash') return <TrashView />;
  if (activeView === 'settings') return <SettingsView />;

  return <TabView />;
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AppDataProvider>
          <AppShell>
            <MainContentRouter />
          </AppShell>
          {/* Modals */}
          <ShortcutModal />
          <TabModal />
          <LabelModal />
          <NoteModal />
        </AppDataProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
};

export default App;
