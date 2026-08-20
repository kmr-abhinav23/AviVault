import React from 'react';
import { Check } from 'lucide-react';

export const PRESET_COLORS = [
  '#0284c7', // Sky Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Purple / Violet
  '#ec4899', // Pink
  '#ef4444', // Rose
  '#f59e0b', // Amber / Gold
  '#10b981', // Emerald Green
  '#06b6d4', // Cyan
  '#3b82f6', // Bright Blue
  '#64748b', // Slate
];

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Accent Color
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {PRESET_COLORS.map(color => {
          const isSelected = value.toLowerCase() === color.toLowerCase();
          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 focus:outline-none ring-offset-2 ring-offset-white dark:ring-offset-slate-900"
              style={{ backgroundColor: color }}
            >
              {isSelected && <Check className="w-4 h-4 text-white drop-shadow-sm" />}
            </button>
          );
        })}
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-7 h-7 rounded-full cursor-pointer bg-transparent border-0 p-0"
          title="Custom Hex Color"
        />
      </div>
    </div>
  );
};
