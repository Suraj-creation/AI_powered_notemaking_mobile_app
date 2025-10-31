import React, { useState } from 'react';
import { SettingsPanel } from './components/SettingsPanel';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Tone } from './types';
import { Tabs } from './components/Tabs';
import { NotePanel } from './components/NotePanel';
import { ChatPanel } from './components/ChatPanel';
import { VisionPanel } from './components/VisionPanel';
import { AudioPanel } from './components/AudioPanel';

const App: React.FC = () => {
  const [tone, setTone] = useLocalStorage<Tone>('ai-tone', 'personal');
  const [activeTab, setActiveTab] = useState('notes');

  const renderContent = () => {
    switch (activeTab) {
      case 'notes':
        return <NotePanel tone={tone} />;
      case 'chat':
        return <ChatPanel />;
      case 'vision':
        return <VisionPanel />;
      case 'audio':
        return <AudioPanel />;
      default:
        return <NotePanel tone={tone} />;
    }
  };

  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <div className="container mx-auto p-4 md:p-6 lg:p-8">
        <header className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-primary-500">
                <path d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.528c0 .31.182.585.451.713A9.735 9.735 0 0 0 6 21a9.707 9.707 0 0 0 5.25-1.533.75.75 0 0 0 0-1.322v-3.41c0-.31-.182-.585-.451-.713A9.735 9.735 0 0 1 6 13.5a9.707 9.707 0 0 1 5.25 1.533.75.75 0 0 0 0-1.322v-3.41a.75.75 0 0 0 0-1.322A9.707 9.707 0 0 1 6 7.5a9.735 9.735 0 0 1 4.8-1.467.75.75 0 0 0 .451-.7Z" />
                <path d="M18.75 4.533A9.707 9.707 0 0 0 13.5 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.528c0 .31.182.585.451.713A9.735 9.735 0 0 0 13.5 21a9.707 9.707 0 0 0 5.25-1.533.75.75 0 0 0 0-1.322v-3.41c0-.31-.182-.585-.451-.713A9.735 9.735 0 0 1 13.5 13.5a9.707 9.707 0 0 1 5.25 1.533.75.75 0 0 0 0-1.322v-3.41a.75.75 0 0 0 0-1.322A9.707 9.707 0 0 1 13.5 7.5a9.735 9.735 0 0 1 4.8-1.467.75.75 0 0 0 .451-.7Z" />
            </svg>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Stitch <span className="text-primary-500">AI Suite</span></h1>
          </div>
          <SettingsPanel tone={tone} setTone={setTone} />
        </header>

        <main>
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="mt-6">
                {renderContent()}
            </div>
        </main>
      </div>
    </div>
  );
};

export default App;