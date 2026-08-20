import React from 'react';
import { FileText, Plus, ShieldCheck } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { NoteCard } from '../components/notes/NoteCard';

export const NotesView: React.FC = () => {
  const { notes, openCreateNoteModal } = useAppData();

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-pink-500/10 text-pink-500">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Secure Notes
            </h1>
            <p className="text-xs text-slate-400">
              AES-256 encrypted notes for confidential text, secrets & recovery keys
            </p>
          </div>
        </div>

        <button
          onClick={openCreateNoteModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow-md shadow-pink-600/25 transition-transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Secure Note</span>
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl space-y-3">
          <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            No secure notes saved yet
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Store Wi-Fi credentials, recovery keys, server configurations, and sensitive text safely with AES-256-GCM encryption.
          </p>
          <button
            onClick={openCreateNoteModal}
            className="px-4 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-500 rounded-xl shadow-xs"
          >
            Create First Secure Note
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {notes.map(note => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
};
