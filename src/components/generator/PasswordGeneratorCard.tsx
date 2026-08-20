import React, { useState, useEffect, useCallback } from 'react';
import { Key, Copy, RefreshCw, Check } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

export const PasswordGeneratorCard: React.FC<{ onUsePassword?: (pw: string) => void }> = ({ onUsePassword }) => {
  const { showSuccess } = useNotification();
  const [length, setLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNums, setUseNums] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generatePassword = useCallback(() => {
    let chars = '';
    if (useUpper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useLower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (useNums) chars += '0123456789';
    if (useSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (!chars) {
      setPassword('');
      return;
    }

    let res = '';
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      res += chars[array[i] % chars.length];
    }
    setPassword(res);
    setCopied(false);
  }, [length, useUpper, useLower, useNums, useSymbols]);

  useEffect(() => {
    generatePassword();
  }, [generatePassword]);

  const handleCopy = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setCopied(true);
    showSuccess('Password copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  // Calculate password strength
  let strengthScore = 0;
  if (length >= 12) strengthScore += 1;
  if (length >= 16) strengthScore += 1;
  if (useUpper && useLower) strengthScore += 1;
  if (useNums) strengthScore += 1;
  if (useSymbols) strengthScore += 1;

  let strengthText = 'Weak';
  let strengthColor = 'bg-rose-500';
  if (strengthScore >= 4) {
    strengthText = 'Very Strong';
    strengthColor = 'bg-emerald-500';
  } else if (strengthScore >= 3) {
    strengthText = 'Strong';
    strengthColor = 'bg-sky-500';
  } else if (strengthScore >= 2) {
    strengthText = 'Medium';
    strengthColor = 'bg-amber-500';
  }

  return (
    <div className="p-6 rounded-3xl clay-card-light dark:clay-card-dark space-y-6 max-w-xl mx-auto">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="p-2.5 rounded-2xl bg-vault-500/10 text-vault-500">
          <Key className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Secure Password Generator
          </h2>
          <p className="text-xs text-slate-400">
            Generate cryptographically strong local passwords
          </p>
        </div>
      </div>

      {/* Generated Password Output Box */}
      <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between shadow-inner">
        <span className="font-mono text-lg font-bold tracking-wider truncate select-all">
          {password || 'Select options below'}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={generatePassword}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
            title="Regenerate Password"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vault-600 hover:bg-vault-500 text-white font-bold text-xs shadow-sm transition-transform active:scale-95"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Strength Indicator Meter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-500">Password Strength:</span>
          <span className="text-slate-800 dark:text-slate-200">{strengthText}</span>
        </div>
        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${strengthColor}`}
            style={{ width: `${(strengthScore / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Slider & Checkboxes */}
      <div className="space-y-4 pt-2">
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            <span>Password Length</span>
            <span className="font-mono bg-vault-500/10 text-vault-500 px-2 py-0.5 rounded-md">
              {length} characters
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={64}
            value={length}
            onChange={e => setLength(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-vault-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 cursor-pointer">
            <input
              type="checkbox"
              checked={useUpper}
              onChange={e => setUseUpper(e.target.checked)}
              className="rounded text-vault-600 focus:ring-vault-500"
            />
            <span>Uppercase (A-Z)</span>
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 cursor-pointer">
            <input
              type="checkbox"
              checked={useLower}
              onChange={e => setUseLower(e.target.checked)}
              className="rounded text-vault-600 focus:ring-vault-500"
            />
            <span>Lowercase (a-z)</span>
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 cursor-pointer">
            <input
              type="checkbox"
              checked={useNums}
              onChange={e => setUseNums(e.target.checked)}
              className="rounded text-vault-600 focus:ring-vault-500"
            />
            <span>Numbers (0-9)</span>
          </label>
          <label className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 cursor-pointer">
            <input
              type="checkbox"
              checked={useSymbols}
              onChange={e => setUseSymbols(e.target.checked)}
              className="rounded text-vault-600 focus:ring-vault-500"
            />
            <span>Symbols (!@#$)</span>
          </label>
        </div>
      </div>

      {onUsePassword && (
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => onUsePassword(password)}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/25 transition-transform active:scale-95"
          >
            Use This Password
          </button>
        </div>
      )}
    </div>
  );
};
