import React, { useState, useEffect, useRef } from 'react';
import type { Chat } from '@google/genai';
import { createChat, generateGroundedResponse, generateComplexResponse } from '../services/geminiService';
import type { ChatMessage } from '../types';
import { LoadingSpinner } from './common/LoadingSpinner';
import { MarkdownContent } from './common/MarkdownContent';

const MessageBox: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isModel = message.role === 'model';
    const isSystem = message.role === 'system';
    
    if (isSystem) {
        return (
             <div className="flex justify-center my-4">
                <div className="p-2 text-xs text-red-700 bg-red-100 dark:bg-red-900/50 dark:text-red-300 rounded-md">
                    {message.parts[0].text}
                </div>
            </div>
        )
    }

    return (
        <div className={`flex ${isModel ? 'justify-start' : 'justify-end'} mb-4`}>
            <div className={`max-w-xl p-3 rounded-lg ${isModel ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200' : 'bg-primary-500 text-white'}`}>
                {message.parts.map((part, index) => (
                    <div key={index}>
                      <MarkdownContent content={part.text} />
                      {part.grounding && part.grounding.length > 0 && (
                        <div className="mt-3 border-t border-slate-300 dark:border-slate-600 pt-2">
                            <h4 className="text-xs font-bold mb-1 opacity-80">Sources:</h4>
                            <ul className="list-disc list-inside text-xs space-y-1">
                                {part.grounding.map((source, i) => (
                                    <li key={i}>
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="hover:underline opacity-90 break-all">
                                            {source.title || source.uri}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                      )}
                    </div>
                ))}
                {message.isLoading && <div className="flex justify-center items-center p-2"><div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div></div>}
            </div>
        </div>
    );
};

export const ChatPanel: React.FC = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [useGrounding, setUseGrounding] = useState(false);
    const [useThinkingMode, setUseThinkingMode] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setChat(createChat());
        setMessages([{ role: 'model', parts: [{text: "Hello! I'm your AI assistant. You can ask me anything."}] }]);
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;
        const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const loadingMessage: ChatMessage = { role: 'model', parts: [{ text: '' }], isLoading: true };
        setMessages(prev => [...prev, loadingMessage]);

        try {
            let responseText = '';
            let groundingChunks: { title: string, uri: string }[] = [];

            if (useGrounding) {
                const response = await generateGroundedResponse(input);
                responseText = response.text;
                groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((c: any) => c.web).filter(Boolean) || [];
            } else if (useThinkingMode) {
                const response = await generateComplexResponse(input);
                responseText = response.text;
            } else if (chat) {
                const result = await chat.sendMessage({ message: input });
                responseText = result.text;
            }

            const modelMessage: ChatMessage = { role: 'model', parts: [{ text: responseText, grounding: groundingChunks }] };
            setMessages(prev => prev.slice(0, -1).concat(modelMessage));
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage: ChatMessage = { role: 'system', parts: [{ text: 'Sorry, something went wrong. Please try again.' }] };
            setMessages(prev => prev.slice(0, -1).concat(errorMessage));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[70vh] bg-white dark:bg-slate-800 rounded-lg shadow-lg">
            <div className="flex-1 p-4 overflow-y-auto">
                {messages.map((msg, index) => <MessageBox key={index} message={msg} />)}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center">
                        <input type="checkbox" id="grounding" checked={useGrounding} onChange={(e) => { setUseGrounding(e.target.checked); if (e.target.checked) setUseThinkingMode(false); }} className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500" />
                        <label htmlFor="grounding" className="ml-2 text-sm font-medium text-slate-700 dark:text-slate-300">Search Grounding</label>
                    </div>
                    <div className="flex items-center">
                        <input type="checkbox" id="thinking" checked={useThinkingMode} onChange={(e) => { setUseThinkingMode(e.target.checked); if (e.target.checked) setUseGrounding(false); }} className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500" />
                        <label htmlFor="thinking" className="ml-2 text-sm font-medium text-slate-700 dark:text-slate-300">Thinking Mode</label>
                    </div>
                </div>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Type your message..."
                        className="flex-1 p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none"
                        disabled={isLoading}
                    />
                    <button onClick={sendMessage} disabled={isLoading || !input.trim()} className="w-28 flex items-center justify-center bg-primary-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 disabled:bg-primary-400 dark:disabled:bg-slate-600">
                        {isLoading ? <LoadingSpinner /> : 'Send'}
                    </button>
                </div>
            </div>
        </div>
    );
};