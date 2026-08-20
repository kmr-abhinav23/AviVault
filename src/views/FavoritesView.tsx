import React from 'react';
import { Star, Globe, Lock } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { ShortcutCard } from '../components/shortcuts/ShortcutCard';
import { NoteCard } from '../components/notes/NoteCard';

export const FavoritesView: React.FC = () => {
  const { shortcuts, notes } = useAppData();
  const { layoutMode } = useTheme();

  const favShortcuts = shortcuts.filter(s => s.is_favorite);
  const favNotes = notes.filter(n => n.is_favorite);

  const gridClass =
    layoutMode === 'list'
      ? 'grid grid-cols-1 gap-3'
      : layoutMode === 'compact'
      ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500">
          <Star className="w-6 h-6 fill-current" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Favorite Items
          </h1>
          <p className="text-xs text-slate-400">
            Quick access to your star-marked website shortcuts and secure notes
          </p>
        </div>
      </div>

      {/* Favorite Shortcuts */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-vault-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Favorite Shortcuts ({favShortcuts.length})
          </h2>
        </div>

        {favShortcuts.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-xs text-slate-400">
            No favorite shortcuts yet. Click the star icon on any shortcut to add it here.
          </div>
        ) : (
          <div className={gridClass}>
            {favShortcuts.map(sc => (
              <ShortcutCard key={sc.id} shortcut={sc} />
            ))}
          </div>
        )}
      </div>

      {/* Favorite Secure Notes */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-pink-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Favorite Secure Notes ({favNotes.length})
          </h2>
        </div>

        {favNotes.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-xs text-slate-400">
            No favorite secure notes.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {favNotes.map(n => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
