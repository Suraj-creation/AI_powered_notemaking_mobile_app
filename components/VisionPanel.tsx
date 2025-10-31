import React, { useState } from 'react';
import { analyzeImage, generateImage, editImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/image';
import { LoadingSpinner } from './common/LoadingSpinner';

export const VisionPanel: React.FC = () => {
    const [activeTab, setActiveTab] = useState('analyze');
    const [prompt, setPrompt] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [result, setResult] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImageUrl(URL.createObjectURL(file));
            setResult(null); // Clear previous results
            setError(null);
        }
    };

    const handleAction = async () => {
        if (!prompt && activeTab === 'generate' || !prompt && activeTab === 'edit') {
            setError('Please enter a prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            if (activeTab === 'generate') {
                const base64Image = await generateImage(prompt);
                const dataUrl = `data:image/png;base64,${base64Image}`;
                setResult(dataUrl);
                setImageUrl(dataUrl);
            } else if (imageFile) {
                const base64Image = await fileToBase64(imageFile);
                if (activeTab === 'analyze') {
                    const analysis = await analyzeImage(prompt || "Describe this image in detail.", base64Image, imageFile.type);
                    setResult(analysis);
                } else if (activeTab === 'edit') {
                    const editedBase64 = await editImage(prompt, base64Image, imageFile.type);
                    const dataUrl = `data:image/png;base64,${editedBase64}`;
                    setResult(dataUrl);
                    setImageUrl(dataUrl);
                } else if (activeTab === 'ocr') {
                    const ocrPrompt = "Extract all text from this image. If there is no text, respond with 'No text found.'";
                    const extractedText = await analyzeImage(ocrPrompt, base64Image, imageFile.type);
                    setResult(extractedText);
                }
            } else {
                 setError('Please upload an image.');
            }
        } catch (e) {
            console.error(e);
            setError('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const buttonLabels: { [key: string]: string } = {
        analyze: '🚀 Analyze',
        generate: '✨ Generate',
        edit: '🎨 Edit',
        ocr: '📄 Extract Text'
    };

    const renderContent = () => (
        <div className="space-y-4">
            {(['analyze', 'edit', 'ocr'].includes(activeTab)) && (
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                        Upload Image
                    </label>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
                </div>
            )}
             {activeTab !== 'ocr' && (
                <div>
                    <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                        {activeTab === 'analyze' ? 'Question (optional)' : 'Prompt'}
                    </label>
                    <textarea
                        id="prompt"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={
                            activeTab === 'generate' ? 'e.g., A futuristic cityscape at sunset' : 
                            activeTab === 'edit' ? 'e.g., Add a top hat to the cat' : 
                            'e.g., What is in this image?'
                        }
                        className="w-full h-24 p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:outline-none"
                        disabled={isLoading}
                    />
                </div>
             )}
            <button 
                onClick={handleAction} 
                disabled={isLoading || (['analyze', 'edit', 'ocr'].includes(activeTab) && !imageFile)} 
                className="w-full flex items-center justify-center bg-primary-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-700 disabled:bg-primary-400 dark:disabled:bg-slate-600 transition-colors"
            >
                {isLoading ? <><LoadingSpinner /> Processing...</> : buttonLabels[activeTab]}
            </button>
        </div>
    );
    
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
                <div className="mb-4 border-b border-slate-200 dark:border-slate-700">
                    <nav className="-mb-px flex space-x-4">
                        {['analyze', 'generate', 'edit', 'ocr'].map(tab => (
                            <button key={tab} onClick={() => setActiveTab(tab)} className={`${activeTab === tab ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </nav>
                </div>
                {renderContent()}
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 flex flex-col items-center justify-center min-h-[300px]">
                {error && <p className="text-red-500">{error}</p>}
                {isLoading && !result && <div className="text-center"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>Loading...</div>}
                
                {result && (activeTab === 'analyze' || activeTab === 'ocr') && <div className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap w-full">{result}</div>}
                {(result && (activeTab === 'generate' || activeTab === 'edit')) && <img src={result} alt="Generated result" className="max-w-full max-h-full rounded-lg" />}
                
                {imageUrl && !result && activeTab !== 'generate' && <img src={imageUrl} alt="Preview" className="max-w-full max-h-full rounded-lg" />}
                
                {!isLoading && !result && !imageUrl && (
                    <div className="text-center text-slate-500">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mx-auto mb-2"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z" /></svg>
                        Your image analysis or generation will appear here.
                    </div>
                )}
            </div>
        </div>
    );
};