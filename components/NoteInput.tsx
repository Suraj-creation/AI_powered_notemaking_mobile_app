import React, { useState } from 'react';
import { LoadingSpinner } from './common/LoadingSpinner';

interface NoteInputProps {
  onAddNote: (text: string) => void;
  isLoading: boolean;
}

export const NoteInput: React.FC<NoteInputProps> = ({ onAddNote, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim() && !isLoading) {
      onAddNote(text);
      setText('');
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Type or paste your thoughts here... (e.g., 'Remind me to call John tomorrow at 10am to discuss the project'). Press Enter to submit."
        className="w-full h-24 p-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none resize-none"
        disabled={isLoading}
      />
      <div className="flex justify-end mt-3">
        <button
          onClick={handleSubmit}
          disabled={isLoading || !text.trim()}
          className="w-32 flex items-center justify-center bg-primary-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 disabled:bg-primary-400 dark:disabled:bg-slate-600"
        >
          {isLoading ? <LoadingSpinner /> : 'Create Note'}
        </button>
      </div>
    </div>
  );
};
