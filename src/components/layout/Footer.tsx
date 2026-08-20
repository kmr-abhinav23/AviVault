import React from 'react';
import { Heart, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto py-6 px-6 border-t border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xs">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          AviVault — Your Personal Shortcut & Credential Vault
        </span>
        <span className="text-slate-400">|</span>
        <span className="italic">Organize. Access. Manage.</span>
      </div>

      <div className="flex items-center gap-1.5 font-medium">
        <span>made with</span>
        <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" />
        <span>by <strong className="text-slate-800 dark:text-slate-200 font-bold">AviNav</strong></span>
      </div>
    </footer>
  );
};
