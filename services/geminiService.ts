// FIX: Removed non-exported type 'LiveSession'.
import { GoogleGenAI, Type, Modality, Chat, GenerateContentResponse } from "@google/genai";
import type { ProcessedNoteData, Tone } from '../types';

// FIX: Simplified API Key handling to align with guidelines assuming it's available.
if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set. Please ensure it is configured in your environment.");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });


const noteResponseSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A concise and descriptive title for the note (max 10 words)." },
        summary: { type: Type.STRING, description: "A short summary of the note's content (2-3 sentences)." },
        keyPoints: { type: Type.ARRAY, items: { type: Type.STRING, description: "A single, important key point or takeaway from the text." }, description: "A list of the most important bullet points or takeaways." },
        tags: { type: Type.ARRAY, items: { type: Type.STRING, description: "A relevant keyword or tag." }, description: "A list of 1-5 relevant tags for categorization." },
        reminder: { type: Type.STRING, description: "An ISO 8601 formatted date-time string (e.g., '2025-11-01T10:00:00') if a specific date, time, or deadline is mentioned. Otherwise, this should be null.", nullable: true }
    },
    required: ["title", "summary", "keyPoints", "tags", "reminder"]
};

const getNoteSystemInstruction = (tone: Tone): string => {
    let toneDescription = "a neutral and friendly tone, as if you are the user's personal assistant helping them take notes for themselves.";
    if (tone === 'professional') toneDescription = "a formal and professional tone. The notes should be clear, concise, and ready for a business context.";
    if (tone === 'academic') toneDescription = "an academic and structured tone, suitable for research or study notes.";
    return `You are an intelligent note-taking assistant. Your task is to analyze raw text and transform it into a well-structured JSON object.
- **Perspective**: All generated content should be written from a first-person or direct command perspective (e.g., "Call John" or "I need to call John").
- **Schema**: Adhere strictly to the provided JSON schema.
- **Tone**: Maintain ${toneDescription}.
- **Clarity**: If the text is unclear, provide a helpful title and summary (e.g., Title: "Unclear thought", Summary: "This note seems incomplete. I should add more details later.").`;
};

export const processTextWithGemini = async (text: string, tone: Tone): Promise<ProcessedNoteData> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Please process the following text:\n\n---\n${text}\n---`,
            config: { systemInstruction: getNoteSystemInstruction(tone), responseMimeType: "application/json", responseSchema: noteResponseSchema, temperature: 0.5 }
        });
        const data = JSON.parse(response.text.trim());
        if (typeof data.title === 'string' && typeof data.summary === 'string' && Array.isArray(data.keyPoints) && Array.isArray(data.tags)) {
            return { title: data.title, summary: data.summary, keyPoints: data.keyPoints, tags: data.tags, reminder: typeof data.reminder === 'string' ? data.reminder : null };
        }
        throw new Error("AI response did not match the expected structure.");
    } catch (error) {
        console.error("Error processing with Gemini:", error);
        throw new Error("Failed to generate note from AI.");
    }
};

// --- Chat Service ---
// FIX: Updated model name according to guidelines.
export const createChat = (): Chat => ai.chats.create({ model: 'gemini-flash-lite-latest' });

// --- Grounded Search and Thinking Mode ---
export const generateGroundedResponse = async (prompt: string): Promise<GenerateContentResponse> => {
    return ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { tools: [{ googleSearch: {} }] },
    });
};

export const generateComplexResponse = async (prompt: string): Promise<GenerateContentResponse> => {
    return ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: prompt,
        config: { thinkingConfig: { thinkingBudget: 32768 } }
    });
};

// --- Vision Services ---
export const analyzeImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ inlineData: { mimeType, data: imageBase64 } }, { text: prompt }] }
    });
    return response.text;
};

export const generateImage = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: { numberOfImages: 1, aspectRatio: '1:1', outputMimeType: 'image/png' }
    });
    return response.generatedImages[0].image.imageBytes; // base64 encoded string
};

export const editImage = async (prompt: string, imageBase64: string, mimeType: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ inlineData: { data: imageBase64, mimeType } }, { text: prompt }] },
        config: { responseModalities: [Modality.IMAGE] }
    });
    const imagePart = response.candidates[0].content.parts.find(p => p.inlineData);
    if (imagePart?.inlineData) {
        return imagePart.inlineData.data;
    }
    throw new Error("No image was returned from the edit request.");
};

// --- Audio Services ---
export const transcribeAudio = async (audioBase64: string, mimeType: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ inlineData: { data: audioBase64, mimeType } }, { text: "Transcribe the following audio." }] }
    });
    return response.text;
};

// FIX: Changed return type from non-exported 'LiveSession' to 'any' for the promise.
export const connectLive = (callbacks: any): Promise<any> => {
    return ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks,
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
        }
    });
};