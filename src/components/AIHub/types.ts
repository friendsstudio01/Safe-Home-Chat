export interface AIConversation {
  id: string;
  title: string;
  model: string;
  isPinned: boolean;
  category?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIMessage {
  id: string;
  conversationId: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  isStreaming?: boolean;
}

export interface AIPrompt {
  id: string;
  title: string;
  prompt: string;
  category: "Writing" | "Education" | "Coding" | "Business" | "Marketing" | "Legal Drafts" | "Resume" | "Social Media" | "Translation" | "Productivity";
  isFavorite: boolean;
  description: string;
}

export interface AIDocumentRecord {
  id: string;
  name: string;
  type: string;
  size: string;
  extractedText: string;
  summary: string;
  translatedText?: string;
  createdAt: string;
}

export interface AIVoiceSession {
  id: string;
  transcript: string;
  audioDurationSeconds: number;
  commandExecuted?: string;
  createdAt: string;
}

export interface AISettings {
  theme: "neon" | "dark" | "light";
  language: string;
  keepHistory: boolean;
  autoSave: boolean;
  provider: "gemini" | "openai" | "offline";
  apiToken: string;
}

export interface AINote {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}
