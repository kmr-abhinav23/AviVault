import React from 'react';
import { Plus, Trash2, Shield, Lock } from 'lucide-react';
import type { CustomField } from '../../services/types';

interface CustomFieldsEditorProps {
  fields: CustomField[];
  onChange: (fields: CustomField[]) => void;
}

export const CustomFieldsEditor: React.FC<CustomFieldsEditorProps> = ({ fields, onChange }) => {
  const addField = () => {
    onChange([
      ...fields,
      { field_name: '', field_value: '', is_secret: false },
    ]);
  };

  const updateField = (index: number, key: keyof CustomField, value: any) => {
    const updated = [...fields];
    updated[index] = { ...updated[index], [key]: value };
    onChange(updated);
  };

  const removeField = (index: number) => {
    onChange(fields.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-vault-500" />
          <span>Custom Fields ({fields.length})</span>
        </label>
        <button
          type="button"
          onClick={addField}
          className="flex items-center gap-1 text-xs font-semibold text-vault-600 dark:text-vault-400 hover:text-vault-500"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Custom Field</span>
        </button>
      </div>

      <div className="space-y-2">
        {fields.map((cf, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80"
          >
            <input
              type="text"
              placeholder="Field Name (e.g. Student ID)"
              value={cf.field_name}
              onChange={e => updateField(idx, 'field_name', e.target.value)}
              className="w-1/3 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-200"
            />

            <input
              type={cf.is_secret ? 'password' : 'text'}
              placeholder="Field Value"
              value={cf.field_value}
              onChange={e => updateField(idx, 'field_value', e.target.value)}
              className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-vault-500 text-slate-800 dark:text-slate-200"
            />

            <button
              type="button"
              onClick={() => updateField(idx, 'is_secret', !cf.is_secret)}
              className={`p-1.5 rounded-lg transition-colors ${
                cf.is_secret
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
              title={cf.is_secret ? 'Encrypted Field' : 'Normal Field (Click to encrypt)'}
            >
              <Lock className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => removeField(idx)}
              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
              title="Remove Field"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
