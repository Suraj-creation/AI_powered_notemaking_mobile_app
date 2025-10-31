import React from 'react';
import { NoteItem } from './NoteItem';
import type { Note } from '../types';

interface NoteListProps {
  notes: Note[];
  onDeleteNote: (id: string) => void;
}

export const NoteList: React.FC<NoteListProps> = ({ notes, onDeleteNote }) => {
  if (notes.length === 0) {
    return (
      <div className="text-center py-10 mt-6">
        <p className="text-slate-500 dark:text-slate-400">You don't have any notes yet. Create one above!</p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {notes.map(note => (
        <NoteItem key={note.id} note={note} onDelete={onDeleteNote} />
      ))}
    </div>
  );
};
