import React, { useState, useRef, useEffect } from 'react';
// FIX: Removed non-exported type 'LiveSession'.
import type { LiveServerMessage } from '@google/genai';
import { transcribeAudio, connectLive } from '../services/geminiService';
import { encode, decode, decodeAudioData } from '../utils/audio';

// Constants for Live API
const INPUT_SAMPLE_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;
const BUFFER_SIZE = 4096;

export const AudioPanel: React.FC = () => {
    const [activeTab, setActiveTab] = useState('transcribe');
    // Transcription state
    const [isRecording, setIsRecording] = useState(false);
    const [transcription, setTranscription] = useState('');
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    // Live conversation state
    const [isLive, setIsLive] = useState(false);
    const [liveStatus, setLiveStatus] = useState('Inactive');
    // FIX: Changed type from non-exported 'LiveSession' to 'any'.
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

    // --- Transcription Logic ---
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = event => {
                audioChunksRef.current.push(event.data);
            };
            mediaRecorderRef.current.onstop = handleTranscription;
            audioChunksRef.current = [];
            setTranscription('');
            mediaRecorderRef.current.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Error accessing microphone:", err);
            setTranscription("Error: Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleTranscription = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
            const base64Audio = (reader.result as string).split(',')[1];
            try {
                setTranscription("Transcribing...");
                const result = await transcribeAudio(base64Audio, audioBlob.type);
                setTranscription(result);
            } catch (error) {
                console.error("Transcription error:", error);
                setTranscription("Failed to transcribe audio.");
            }
        };
    };

    // --- Live Conversation Logic ---
    const startLiveConversation = async () => {
        if (isLive) return;
        setIsLive(true);
        setLiveStatus('Connecting...');

        // Initialize audio contexts
        // FIX: Added '(window as any)' to handle TypeScript error for 'webkitAudioContext'.
        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: INPUT_SAMPLE_RATE });
        // FIX: Added '(window as any)' to handle TypeScript error for 'webkitAudioContext'.
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: OUTPUT_SAMPLE_RATE });
        
        let nextStartTime = 0;
        const sources = new Set<AudioBufferSourceNode>();

        sessionPromiseRef.current = connectLive({
            onopen: async () => {
                setLiveStatus('Connected. Listening...');
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                mediaStreamSourceRef.current = source;

                const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(BUFFER_SIZE, 1, 1);
                scriptProcessorRef.current = scriptProcessor;

                scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                    const l = inputData.length;
                    const int16 = new Int16Array(l);
                    for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
                    const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: `audio/pcm;rate=${INPUT_SAMPLE_RATE}` };
                    
                    sessionPromiseRef.current?.then((session) => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };
                source.connect(scriptProcessor);
                scriptProcessor.connect(inputAudioContextRef.current!.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
                const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                if (base64Audio && outputAudioContextRef.current) {
                    nextStartTime = Math.max(nextStartTime, outputAudioContextRef.current.currentTime);
                    const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, OUTPUT_SAMPLE_RATE, 1);
                    const source = outputAudioContextRef.current.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputAudioContextRef.current.destination);
                    source.addEventListener('ended', () => sources.delete(source));
                    source.start(nextStartTime);
                    nextStartTime += audioBuffer.duration;
                    sources.add(source);
                }
            },
            onerror: (e: ErrorEvent) => {
                console.error('Live connection error:', e);
                setLiveStatus('Error. Please try again.');
                stopLiveConversation();
            },
            onclose: (e: CloseEvent) => {
                setLiveStatus('Connection closed.');
                setIsLive(false);
            },
        });
    };
    
    const stopLiveConversation = () => {
        sessionPromiseRef.current?.then((session) => session.close());
        scriptProcessorRef.current?.disconnect();
        mediaStreamSourceRef.current?.disconnect();
        inputAudioContextRef.current?.close();
        outputAudioContextRef.current?.close();

        sessionPromiseRef.current = null;
        setIsLive(false);
        setLiveStatus('Inactive');
    };
    
    useEffect(() => {
        // Cleanup on component unmount
        return () => {
            if (isLive) stopLiveConversation();
        }
    }, [isLive]);


    const renderTranscription = () => (
        <div className="text-center">
            <button onClick={isRecording ? stopRecording : startRecording} className={`px-6 py-3 font-bold text-white rounded-full transition-transform duration-200 ${isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-primary-600 hover:bg-primary-700'}`}>
                {isRecording ? 'Stop Recording' : 'Start Recording'}
            </button>
            <div className="mt-6 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg min-h-[100px] text-left whitespace-pre-wrap">
                {transcription || 'Your transcript will appear here...'}
            </div>
        </div>
    );

    const renderLive = () => (
         <div className="text-center">
            <button onClick={isLive ? stopLiveConversation : startLiveConversation} className={`px-6 py-3 font-bold text-white rounded-full transition-all duration-300 ${isLive ? 'bg-red-500' : 'bg-green-600'}`}>
                {isLive ? 'End Conversation' : 'Start Live Conversation'}
            </button>
            <div className={`mt-6 p-4 rounded-lg text-lg font-semibold transition-colors ${
                liveStatus.startsWith('Error') ? 'bg-red-100 text-red-800' : 
                liveStatus.startsWith('Connect') ? 'bg-amber-100 text-amber-800' : 
                'bg-slate-100 dark:bg-slate-800'
            }`}>
                Status: {liveStatus}
            </div>
        </div>
    );

    return (
        <div>
            <div className="mb-4 border-b border-slate-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-4">
                    {['transcribe', 'live'].map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} className={`${activeTab === tab ? 'border-primary-500 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>
                            {tab === 'transcribe' ? 'Transcription' : 'Live Conversation'}
                        </button>
                    ))}
                </nav>
            </div>
            {activeTab === 'transcribe' ? renderTranscription() : renderLive()}
        </div>
    );
};
