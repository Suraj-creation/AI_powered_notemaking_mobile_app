import React from 'react';
import type { Note } from '../types';

interface NoteItemProps {
  note: Note;
  onDelete: (id: string) => void;
}

export const NoteItem: React.FC<NoteItemProps> = ({ note, onDelete }) => {
  const reminderDate = note.reminder ? new Date(note.reminder) : null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-5 flex flex-col justify-between transition-shadow hover:shadow-lg">
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{note.title}</h3>
          <button onClick={() => onDelete(note.id)} className="text-slate-400 hover:text-red-500 transition-colors" aria-label="Delete note">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{note.summary}</p>
        
        <h4 className="font-semibold text-sm mb-2 text-slate-700 dark:text-slate-200">Key Points:</h4>
        <ul className="list-disc list-inside space-y-1 text-sm text-slate-600 dark:text-slate-300 mb-4 pl-2">
          {note.keyPoints.map((point, index) => (
            <li key={index}>{point}</li>
          ))}
        </ul>
        
        {reminderDate && (
          <div className="text-xs text-primary-600 dark:text-primary-400 font-medium mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 9.586V6z" clipRule="evenodd" />
            </svg>
            <span>Reminder: {reminderDate.toLocaleString()}</span>
          </div>
        )}
      </div>

      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-slate-200 dark:border-slate-700">
          {note.tags.map(tag => (
            <span key={tag} className="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded-full dark:bg-primary-900 dark:text-primary-300">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
