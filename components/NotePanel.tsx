import React, { useState } from 'react';
import { NoteInput } from './NoteInput';
import { NoteList } from './NoteList';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useNotifier } from '../hooks/useNotifier';
import { processTextWithGemini } from '../services/geminiService';
import type { Note, Tone } from '../types';
import { NotificationToast } from './NotificationToast';

interface NotePanelProps {
  tone: Tone;
}

export const NotePanel: React.FC<NotePanelProps> = ({ tone }) => {
  const [notes, setNotes] = useLocalStorage<Note[]>('notes', []);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { notification, dismissNotification } = useNotifier(notes);

  const handleAddNote = async (text: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const processedData = await processTextWithGemini(text, tone);
      const newNote: Note = {
        ...processedData,
        id: new Date().toISOString(),
        rawText: text,
        createdAt: new Date().toISOString(),
      };
      setNotes(prevNotes => [newNote, ...prevNotes]);
    } catch (e) {
      setError('Failed to process note. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNote = (id: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
  };

  return (
    <div>
      <NoteInput onAddNote={handleAddNote} isLoading={isLoading} />
      {error && <p className="text-red-500 text-center my-4">{error}</p>}
      <NoteList notes={notes} onDeleteNote={handleDeleteNote} />
      {notification && (
        <NotificationToast note={notification} onDismiss={dismissNotification} />
      )}
    </div>
  );
};
