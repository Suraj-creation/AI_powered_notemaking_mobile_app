export type Tone = 'personal' | 'professional' | 'academic';

export interface ProcessedNoteData {
  title: string;
  summary: string;
  keyPoints: string[];
  tags: string[];
  reminder: string | null;
}

export interface Note extends ProcessedNoteData {
  id: string;
  rawText: string;
  createdAt: string;
}

export interface ChatMessagePart {
    text: string;
    grounding?: {
        title: string;
        uri: string;
    }[];
}

export interface ChatMessage {
    role: 'user' | 'model' | 'system';
    parts: ChatMessagePart[];
    isLoading?: boolean;
}
