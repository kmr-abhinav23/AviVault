import React from 'react';
import { Plus, Trash2, Globe, Star } from 'lucide-react';
import type { ShortcutURL } from '../../services/types';

interface MultiUrlEditorProps {
  urls: ShortcutURL[];
  onChange: (urls: ShortcutURL[]) => void;
}

export const MultiUrlEditor: React.FC<MultiUrlEditorProps> = ({ urls, onChange }) => {
  const addUrl = () => {
    onChange([
      ...urls,
      { title: `Portal ${urls.length + 1}`, url: 'https://', is_primary: urls.length === 0 },
    ]);
  };

  const updateUrl = (index: number, field: keyof ShortcutURL, value: any) => {
    const updated = [...urls];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'is_primary' && value === true) {
      updated.forEach((u, i) => {
        if (i !== index) u.is_primary = false;
      });
    }
    onChange(updated);
  };

  const removeUrl = (index: number) => {
    const updated = urls.filter((_, i) => i !== index);
    if (updated.length > 0 && !updated.some(u => u.is_primary)) {
      updated[0].is_primary = true;
    }
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Globe className="w-4 h-4 text-vault-500" />
          <span>Website URLs ({urls.length})</span>
        </label>
        <button
          type="button"
          onClick={addUrl}
          className="flex items-center gap-1 text-xs font-semibold text-vault-600 dark:text-vault-400 hover:text-vault-500"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add URL</span>
        </button>
      </div>

      <div className="space-y-2">
        {urls.map((u, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80"
          >
            <button
              type="button"
              onClick={() => updateUrl(idx, 'is_primary', true)}
              className={`p-1.5 rounded-lg transition-colors ${
                u.is_primary
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-400 hover:text-amber-500'
              }`}
              title={u.is_primary ? 'Primary URL' : 'Set as Primary URL'}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
            </button>

            <input
              type="text"
              placeholder="Title (e.g. Student Portal)"
              value={u.title}
              onChange={e => updateUrl(idx, 'title', e.target.value)}
              className="w-1/3 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-200"
            />

            <input
              type="url"
              placeholder="https://example.com"
              value={u.url}
              onChange={e => updateUrl(idx, 'url', e.target.value)}
              className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-200 font-mono"
            />

            {urls.length > 1 && (
              <button
                type="button"
                onClick={() => removeUrl(idx)}
                className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                title="Remove URL"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
