import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { Search } from 'lucide-react';

export const POPULAR_ICONS = [
  'Globe', 'GraduationCap', 'Code', 'Landmark', 'Shield', 'Lock', 'FileText',
  'Server', 'Wifi', 'Cpu', 'Github', 'Mail', 'User', 'Key', 'Database',
  'Bookmark', 'Folder', 'Tag', 'School', 'BookOpen', 'Briefcase', 'CreditCard',
  'DollarSign', 'MessageSquare', 'Share2', 'Cloud', 'Layers', 'Terminal',
  'Settings', 'Zap', 'Activity', 'Award', 'Box', 'Compass', 'Feather'
];

export const EMOJI_PRESETS = [
  '🎓', '💻', '🏦', '💼', '🌐', '📚', '🛠️', '🏛️', '💰', '📧',
  '🚀', '🔑', '📝', '⚡', '🔒', '🛡️', '📦', '🎯', '⭐', '🔥'
];

interface IconPickerProps {
  value: string;
  onChange: (iconName: string) => void;
}

export const DynamicIcon: React.FC<{ name: string; className?: string; style?: React.CSSProperties }> = ({ name, className = 'w-5 h-5', style }) => {
  if (EMOJI_PRESETS.includes(name) || (name && name.length <= 4 && !Icons[name as keyof typeof Icons])) {
    return <span className={className} style={style}>{name}</span>;
  }
  const IconComponent = (Icons[name as keyof typeof Icons] as React.FC<{ className?: string; style?: React.CSSProperties }>) || Icons.Globe;
  return <IconComponent className={className} style={style} />;
};

export const IconPicker: React.FC<IconPickerProps> = ({ value, onChange }) => {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'lucide' | 'emoji'>('lucide');

  const filteredIcons = POPULAR_ICONS.filter(name => name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Icon Selector
        </label>
        <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setTab('lucide')}
            className={`px-2.5 py-1 rounded-md transition-colors ${tab === 'lucide' ? 'bg-white dark:bg-slate-700 font-semibold shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
          >
            Icons
          </button>
          <button
            type="button"
            onClick={() => setTab('emoji')}
            className={`px-2.5 py-1 rounded-md transition-colors ${tab === 'emoji' ? 'bg-white dark:bg-slate-700 font-semibold shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'}`}
          >
            Emojis
          </button>
        </div>
      </div>

      {tab === 'lucide' && (
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search icons..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-200"
          />
        </div>
      )}

      <div className="max-h-40 overflow-y-auto p-1.5 grid grid-cols-7 gap-1.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800">
        {tab === 'lucide' ? (
          filteredIcons.map(iconName => {
            const IconComp = (Icons[iconName as keyof typeof Icons] as any) || Icons.Globe;
            const isSelected = value === iconName;
            return (
              <button
                key={iconName}
                type="button"
                onClick={() => onChange(iconName)}
                className={`p-2 flex items-center justify-center rounded-lg transition-all ${
                  isSelected
                    ? 'bg-vault-500 text-white shadow-md scale-105'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
                title={iconName}
              >
                <IconComp className="w-4 h-4" />
              </button>
            );
          })
        ) : (
          EMOJI_PRESETS.map(emoji => (
            <button
              key={emoji}
              type="button"
              onClick={() => onChange(emoji)}
              className={`p-2 text-lg flex items-center justify-center rounded-lg transition-all ${
                value === emoji
                  ? 'bg-vault-500 text-white shadow-md scale-105'
                  : 'hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {emoji}
            </button>
          ))
        )}
      </div>
    </div>
  );
};
