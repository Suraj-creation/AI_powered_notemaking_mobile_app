import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import type { Tone } from '../types';

interface SettingsPanelProps {
  tone: Tone;
  setTone: (tone: Tone) => void;
}

const ToneOption: React.FC<{currentTone: Tone, tone: Tone, setTone: (tone: Tone) => void, children: React.ReactNode}> = ({ currentTone, tone, setTone, children }) => {
    const isSelected = currentTone === tone;
    return (
        <button
            onClick={() => setTone(tone)}
            className={`w-full text-left px-3 py-2 text-sm rounded-md ${isSelected ? 'bg-primary-500 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-700'}`}
        >
            {children}
        </button>
    )
};


export const SettingsPanel: React.FC<SettingsPanelProps> = ({ tone, setTone }) => {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        aria-label="Open settings"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-lg shadow-xl z-10 p-4">
          <h4 className="font-semibold text-sm mb-2 text-slate-600 dark:text-slate-300">Settings</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Theme</label>
              <button onClick={toggleTheme} className="w-full flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded-md">
                <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
                {theme === 'dark' ? '🌙' : '☀️'}
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">AI Tone</label>
              <div className="space-y-1">
                <ToneOption currentTone={tone} tone="personal" setTone={setTone}>Personal</ToneOption>
                <ToneOption currentTone={tone} tone="professional" setTone={setTone}>Professional</ToneOption>
                <ToneOption currentTone={tone} tone="academic" setTone={setTone}>Academic</ToneOption>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};