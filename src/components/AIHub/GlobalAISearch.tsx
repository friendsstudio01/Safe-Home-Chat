import React, { useState, useEffect } from "react";
import { 
  Search, Shield, MessageSquare, BookOpen, FileText, Globe2, Mic, Clock, CornerDownRight, ArrowRight
} from "lucide-react";
import { AIConversation, AIPrompt, AIDocumentRecord, AIVoiceSession } from "./types";

interface GlobalAISearchProps {
  onNavigateToChat: (chatId: string) => void;
  onNavigateToPrompt: (promptText: string) => void;
  onNavigateToDocument: () => void;
  onNavigateToTranslator: () => void;
  onNavigateToVoice: () => void;
}

export default function GlobalAISearch({ 
  onNavigateToChat, onNavigateToPrompt, onNavigateToDocument, onNavigateToTranslator, onNavigateToVoice 
}: GlobalAISearchProps) {
  const [query, setQuery] = useState("");
  
  // Datasets
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [documents, setDocuments] = useState<AIDocumentRecord[]>([]);
  const [translations, setTranslations] = useState<any[]>([]);
  const [voiceLogs, setVoiceLogs] = useState<AIVoiceSession[]>([]);

  useEffect(() => {
    // Load datasets
    const savedChats = localStorage.getItem("safehome_ai_conversations");
    if (savedChats) setConversations(JSON.parse(savedChats));

    const savedDocs = localStorage.getItem("safehome_ai_documents");
    if (savedDocs) setDocuments(JSON.parse(savedDocs));

    const savedTranslations = localStorage.getItem("safehome_ai_translation_history");
    if (savedTranslations) setTranslations(JSON.parse(savedTranslations));

    const savedVoice = localStorage.getItem("safehome_ai_voice_sessions");
    if (savedVoice) setVoiceLogs(JSON.parse(savedVoice));

    // Load static presets
    fetch("/api/ai/prompts")
      .then(res => res.ok ? res.json() : [])
      .then(data => setPrompts(data))
      .catch(() => {});
  }, []);

  // Filtered results
  const matchingChats = query ? conversations.filter(c => 
    c.title.toLowerCase().includes(query.toLowerCase())
  ) : [];

  const matchingPrompts = query ? prompts.filter(p => 
    p.title.toLowerCase().includes(query.toLowerCase()) || 
    p.prompt.toLowerCase().includes(query.toLowerCase()) || 
    p.description.toLowerCase().includes(query.toLowerCase())
  ) : [];

  const matchingDocs = query ? documents.filter(d => 
    d.name.toLowerCase().includes(query.toLowerCase()) || 
    d.summary.toLowerCase().includes(query.toLowerCase()) ||
    d.extractedText.toLowerCase().includes(query.toLowerCase())
  ) : [];

  const matchingTranslations = query ? translations.filter(t => 
    t.sourceText.toLowerCase().includes(query.toLowerCase()) || 
    t.translatedText.toLowerCase().includes(query.toLowerCase())
  ) : [];

  const matchingVoice = query ? voiceLogs.filter(v => 
    v.transcript.toLowerCase().includes(query.toLowerCase()) || 
    (v.commandExecuted && v.commandExecuted.toLowerCase().includes(query.toLowerCase()))
  ) : [];

  const totalResults = matchingChats.length + matchingPrompts.length + matchingDocs.length + matchingTranslations.length + matchingVoice.length;

  return (
    <div id="ai-global-search" className="flex-1 flex flex-col h-full overflow-hidden bg-cyber-black text-gray-200">
      
      {/* Header with Search Input */}
      <div className="px-6 py-5 bg-cyber-dark border-b border-white/5 shrink-0 space-y-4">
        <div>
          <h1 className="text-sm font-bold text-gray-100 flex items-center space-x-2">
            <Search className="w-5 h-5 text-cyber-blue animate-pulse" />
            <span>Global AI Search Index</span>
          </h1>
          <p className="text-[10px] font-mono text-gray-500 mt-0.5">
            Query across secure conversations, templates, document summaries, translation logs, and voice parameters
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search everything secure..."
            className="w-full bg-cyber-black text-xs border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-cyber-blue/40 font-mono"
            autoFocus
          />
        </div>
      </div>

      {/* Results Workspace */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
        {!query ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
              <Shield className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-gray-300">Unified Search Matrix</h4>
              <p className="text-[10px] text-gray-500 max-w-sm leading-relaxed font-mono">
                Input any query above. The system will inspect your sandbox logs to extract relevant matched records immediately.
              </p>
            </div>
          </div>
        ) : totalResults === 0 ? (
          <div className="text-center py-20 font-mono text-xs text-gray-500">
            No secure parameters matched your query: "{query}"
          </div>
        ) : (
          <div className="space-y-5">
            <span className="text-[10px] font-mono text-cyber-green tracking-widest uppercase pl-1">
              {totalResults} ENCRYPTED INDEX MATCHES LOCATED
            </span>

            {/* Render: Chats Match */}
            {matchingChats.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gray-500 flex items-center space-x-1.5 pl-1 uppercase">
                  <MessageSquare className="w-3.5 h-3.5 text-cyber-blue" />
                  <span>Secure Chats ({matchingChats.length})</span>
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matchingChats.map(c => (
                    <div
                      key={c.id}
                      onClick={() => onNavigateToChat(c.id)}
                      className="p-3.5 bg-cyber-dark/40 border border-white/5 hover:border-cyber-blue/30 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                    >
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-gray-200 group-hover:text-cyber-blue transition-colors truncate">
                          {c.title}
                        </h4>
                        <p className="text-[9px] font-mono text-gray-500 mt-1">
                          Model: {c.model} &bull; Updated: {new Date(c.updatedAt).toLocaleTimeString()}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Render: Prompts Match */}
            {matchingPrompts.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-mono text-gray-500 flex items-center space-x-1.5 pl-1 uppercase">
                  <BookOpen className="w-3.5 h-3.5 text-cyber-blue" />
                  <span>Prompt Templates ({matchingPrompts.length})</span>
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matchingPrompts.map(p => (
                    <div
                      key={p.id}
                      onClick={() => onNavigateToPrompt(p.prompt)}
                      className="p-3.5 bg-cyber-dark/40 border border-white/5 hover:border-cyber-blue/30 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                    >
                      <div className="min-w-0 pr-4">
                        <h4 className="text-xs font-bold text-gray-200 group-hover:text-cyber-blue transition-colors">
                          {p.title}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-1 leading-relaxed line-clamp-2">
                          {p.description}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Render: Documents Match */}
            {matchingDocs.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-mono text-gray-500 flex items-center space-x-1.5 pl-1 uppercase">
                  <FileText className="w-3.5 h-3.5 text-cyber-blue" />
                  <span>Document Audits ({matchingDocs.length})</span>
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matchingDocs.map(d => (
                    <div
                      key={d.id}
                      onClick={onNavigateToDocument}
                      className="p-3.5 bg-cyber-dark/40 border border-white/5 hover:border-cyber-blue/30 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                    >
                      <div className="min-w-0 pr-4">
                        <h4 className="text-xs font-bold text-gray-200 group-hover:text-cyber-blue transition-colors truncate">
                          {d.name}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-1 leading-relaxed line-clamp-2">
                          {d.summary}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Render: Translation Match */}
            {matchingTranslations.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-mono text-gray-500 flex items-center space-x-1.5 pl-1 uppercase">
                  <Globe2 className="w-3.5 h-3.5 text-cyber-blue" />
                  <span>Translation Logs ({matchingTranslations.length})</span>
                </span>

                <div className="space-y-2">
                  {matchingTranslations.map(t => (
                    <div
                      key={t.id}
                      onClick={onNavigateToTranslator}
                      className="p-3.5 bg-cyber-dark/40 border border-white/5 hover:border-cyber-blue/30 rounded-xl cursor-pointer transition-all space-y-1.5 group"
                    >
                      <span className="text-[8px] font-mono text-gray-500 uppercase">{t.sourceLang} &bull; {t.targetLang}</span>
                      <p className="text-xs text-gray-200 truncate">{t.sourceText}</p>
                      <div className="flex items-center space-x-1 text-[10px] font-mono text-cyber-green">
                        <CornerDownRight className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{t.translatedText}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Render: Voice Match */}
            {matchingVoice.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-mono text-gray-500 flex items-center space-x-1.5 pl-1 uppercase">
                  <Mic className="w-3.5 h-3.5 text-cyber-blue" />
                  <span>Voice Sessions ({matchingVoice.length})</span>
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {matchingVoice.map(v => (
                    <div
                      key={v.id}
                      onClick={onNavigateToVoice}
                      className="p-3.5 bg-cyber-dark/40 border border-white/5 hover:border-cyber-blue/30 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                    >
                      <div className="min-w-0 pr-4">
                        <h4 className="text-xs font-bold text-gray-200 group-hover:text-cyber-blue transition-colors">
                          Voice: "{v.transcript}"
                        </h4>
                        {v.commandExecuted && (
                          <p className="text-[10px] text-cyber-blue mt-1 font-mono">
                            Reply: {v.commandExecuted}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>

    </div>
  );
}
