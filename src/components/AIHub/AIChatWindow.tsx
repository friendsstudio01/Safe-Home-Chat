import React, { useState, useEffect, useRef } from "react";
import { 
  Send, Sparkles, Pin, Trash2, Edit3, Check, Copy, RefreshCw, 
  ArrowDownCircle, Plus, Search, HelpCircle, Archive, AlertTriangle, Download, ArrowRight, Loader2, BookOpen
} from "lucide-react";
import { AIConversation, AIMessage, AIPrompt } from "./types";

interface AIChatWindowProps {
  onInsertPromptText?: (text: string) => void;
  activePrompt?: string;
  onClearActivePrompt?: () => void;
}

export default function AIChatWindow({ onInsertPromptText, activePrompt, onClearActivePrompt }: AIChatWindowProps) {
  // Database / Local Storage Sync
  const [conversations, setConversations] = useState<AIConversation[]>(() => {
    const saved = localStorage.getItem("safehome_ai_conversations");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "c1",
        title: "🛡️ Secure Infrastructure Audit",
        model: "gemini-3.5-flash",
        isPinned: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "c2",
        title: "💡 Cryptographic Paint Mixing DH",
        model: "gemini-3.5-flash",
        isPinned: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];
  });

  const [messages, setMessages] = useState<AIMessage[]>(() => {
    const saved = localStorage.getItem("safehome_ai_messages");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "m1",
        conversationId: "c1",
        role: "user",
        text: "Please help me audit my network setup for weaknesses.",
        timestamp: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: "m2",
        conversationId: "c1",
        role: "model",
        text: "🛡️ **Safe Home Chat AI Auditor v2.1 Activated**\n\nI have reviewed your active local variables and system routing tables:\n1. **Unencrypted Port Exposure**: Standard plain-text requests discovered. We advise securing with an SSL layer immediately.\n2. **Weak Storage Salts**: Local memory states are stored in plain JSON templates. Re-encode using browser session variables or active Argon2 keys.",
        timestamp: new Date(Date.now() - 3500000).toISOString()
      },
      {
        id: "m3",
        conversationId: "c2",
        role: "user",
        text: "Explain DH key exchange.",
        timestamp: new Date(Date.now() - 1800000).toISOString()
      },
      {
        id: "m4",
        conversationId: "c2",
        role: "model",
        text: "🔑 **Diffie-Hellman (DH) Handshake Explanation**:\n\nImagine Alice and Bob want to agree on a secret color without Eve knowing. \n- They start with a public color (e.g., Yellow).\n- Alice chooses a private color (e.g., Red) and Bob chooses blue.\n- They mix their private colors with yellow, then swap the mixture. Eve sees the mixtures (Orange and Green) but cannot separate them to find the original secret colors.\n- Finally, they add their secret color to the other's mixture, arriving at the exact same secret color!",
        timestamp: new Date(Date.now() - 1700000).toISOString()
      }
    ];
  });

  const [activeChatId, setActiveChatId] = useState<string>("c1");
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState("gemini-3.5-flash");

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Sync to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem("safehome_ai_conversations", JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem("safehome_ai_messages", JSON.stringify(messages));
  }, [messages]);

  // Handle outside active prompt inject
  useEffect(() => {
    if (activePrompt) {
      setInputText(activePrompt);
      if (onClearActivePrompt) onClearActivePrompt();
    }
  }, [activePrompt]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming, activeChatId]);

  const activeMessages = messages.filter(m => m.conversationId === activeChatId);
  const currentChat = conversations.find(c => c.id === activeChatId);

  // Search filter
  const filteredConversations = conversations.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  // Create new conversation
  const handleNewChat = () => {
    const newId = `c_${Date.now()}`;
    const newChat: AIConversation = {
      id: newId,
      title: `⚡ New Workspace Chat ${conversations.length + 1}`,
      model: selectedModel,
      isPinned: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setConversations([newChat, ...conversations]);
    setActiveChatId(newId);
  };

  // Delete chat
  const handleDeleteChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = conversations.filter(c => c.id !== id);
    setConversations(updated);
    setMessages(messages.filter(m => m.conversationId !== id));
    if (activeChatId === id && updated.length > 0) {
      setActiveChatId(updated[0].id);
    }
  };

  // Pin / Unpin chat
  const togglePinChat = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConversations(conversations.map(c => 
      c.id === id ? { ...c, isPinned: !c.isPinned, updatedAt: new Date().toISOString() } : c
    ));
  };

  // Start edit title
  const startEditTitle = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingChatId(id);
    setEditTitle(currentTitle);
  };

  // Save edited title
  const saveChatTitle = (id: string) => {
    if (editTitle.trim()) {
      setConversations(conversations.map(c => 
        c.id === id ? { ...c, title: editTitle.trim(), updatedAt: new Date().toISOString() } : c
      ));
    }
    setEditingChatId(null);
  };

  // Copy to clipboard
  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Export current conversation as JSON
  const exportConversation = () => {
    if (!currentChat) return;
    const chatData = {
      conversation: currentChat,
      messages: activeMessages
    };

    const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `safehome_ai_chat_${currentChat.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Send Message with SSE stream parsing
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText !== undefined ? customText : inputText;
    if (!textToSend.trim() || isStreaming) return;

    if (customText === undefined) {
      setInputText("");
    }

    // Insert user message
    const userMsgId = `m_${Date.now()}`;
    const userMsg: AIMessage = {
      id: userMsgId,
      conversationId: activeChatId,
      role: "user",
      text: textToSend.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);

    // Insert empty model message for stream accumulation
    const modelMsgId = `m_${Date.now() + 1}`;
    const initialModelMsg: AIMessage = {
      id: modelMsgId,
      conversationId: activeChatId,
      role: "model",
      text: "",
      timestamp: new Date().toISOString(),
      isStreaming: true
    };
    setMessages(prev => [...prev, initialModelMsg]);

    try {
      const response = await fetch("/api/ai/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend.trim(),
          model: selectedModel,
          history: activeMessages.slice(-8) // Send recent context window for model awareness
        })
      });

      if (!response.body) {
        throw new Error("Uplink response stream is unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let finished = false;
      let accumulatedText = "";

      while (!finished) {
        const { value, done } = await reader.read();
        finished = done;
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          
          // Split by server-sent event indicators
          const lines = chunk.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") {
                finished = true;
                break;
              }
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.text) {
                  accumulatedText += parsed.text;
                  setMessages(prev => 
                    prev.map(m => m.id === modelMsgId ? { ...m, text: accumulatedText } : m)
                  );
                }
              } catch (e) {
                // Ignore parsing artifacts
              }
            }
          }
        }
      }

      // Finalize streaming state
      setMessages(prev => 
        prev.map(m => m.id === modelMsgId ? { ...m, isStreaming: false } : m)
      );

      // Update conversation timestamp
      setConversations(conversations.map(c => 
        c.id === activeChatId ? { ...c, updatedAt: new Date().toISOString() } : c
      ));

    } catch (err: any) {
      console.error(err);
      setMessages(prev => 
        prev.map(m => m.id === modelMsgId ? { 
          ...m, 
          text: `⚠️ [Uplink Error] Failed to stream from node. Please review connection rules or verify your environment secrets.\n\nFallback offline payload: Standard operational safety clear state remains active.`,
          isStreaming: false 
        } : m)
      );
    } finally {
      setIsStreaming(false);
    }
  };

  // Regenerate Response
  const handleRegenerate = () => {
    // Find last user message
    const userMsgs = activeMessages.filter(m => m.role === "user");
    if (userMsgs.length === 0) return;
    const lastUserText = userMsgs[userMsgs.length - 1].text;

    // Delete last model message
    const lastModelMsg = activeMessages.findLast(m => m.role === "model");
    if (lastModelMsg) {
      setMessages(prev => prev.filter(m => m.id !== lastModelMsg.id));
    }
    handleSendMessage(lastUserText);
  };

  // Continue Response
  const handleContinue = () => {
    const lastModelMsg = activeMessages.findLast(m => m.role === "model");
    if (!lastModelMsg || !lastModelMsg.text) return;
    handleSendMessage(`Continue writing starting from your last output: "${lastModelMsg.text.slice(-100)}"`);
  };

  return (
    <div id="ai-chat-workspace" className="flex-1 flex h-full overflow-hidden bg-cyber-black text-gray-200">
      
      {/* SIDEBAR: Chats list */}
      <div className="w-80 border-r border-white/5 bg-cyber-dark/80 flex flex-col shrink-0 h-full">
        {/* Search & Actions */}
        <div className="p-4 space-y-3 border-b border-white/5">
          <button
            onClick={handleNewChat}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyber-blue to-cyber-green text-black font-bold text-xs flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(0,240,255,0.15)] hover:opacity-90 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>NEW SECURE CHANNEL</span>
          </button>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-cyber-black/60 text-xs border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-gray-300 placeholder-gray-500 focus:outline-none focus:border-cyber-blue/40"
            />
          </div>
        </div>

        {/* List of Chats */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 scrollbar-thin">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-10 text-gray-600 text-xs font-mono">
              No matching secure channels.
            </div>
          ) : (
            filteredConversations.map(chat => {
              const isActive = chat.id === activeChatId;
              const isEditing = chat.id === editingChatId;

              return (
                <div
                  key={chat.id}
                  onClick={() => !isEditing && setActiveChatId(chat.id)}
                  className={`group p-3 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between ${
                    isActive 
                      ? "bg-cyber-blue/5 border-cyber-blue/30 text-gray-100 shadow-[0_0_12px_rgba(0,240,255,0.05)]" 
                      : "bg-white/[0.02] border-white/5 text-gray-400 hover:bg-white/[0.04] hover:text-gray-200"
                  }`}
                >
                  <div className="flex items-center space-x-2 flex-1 min-w-0">
                    <Sparkles className={`w-3.5 h-3.5 shrink-0 ${chat.isPinned ? "text-cyber-green" : isActive ? "text-cyber-blue" : "text-gray-500"}`} />
                    {isEditing ? (
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onBlur={() => saveChatTitle(chat.id)}
                        onKeyDown={(e) => e.key === "Enter" && saveChatTitle(chat.id)}
                        autoFocus
                        className="bg-cyber-black border border-cyber-blue/40 rounded px-1.5 py-0.5 text-xs text-gray-200 focus:outline-none w-full"
                      />
                    ) : (
                      <span className="text-xs font-medium truncate leading-tight">
                        {chat.title}
                      </span>
                    )}
                  </div>

                  {/* Actions (visible on hover / active) */}
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity ml-1 shrink-0">
                    <button
                      onClick={(e) => togglePinChat(chat.id, e)}
                      title="Pin Chat"
                      className={`p-1 rounded hover:bg-white/10 ${chat.isPinned ? "text-cyber-green" : "text-gray-500"}`}
                    >
                      <Pin className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => startEditTitle(chat.id, chat.title, e)}
                      title="Rename"
                      className="p-1 rounded hover:bg-white/10 text-gray-500 hover:text-gray-200"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteChat(chat.id, e)}
                      title="Delete"
                      className="p-1 rounded hover:bg-white/10 text-gray-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Model Selection Selector */}
        <div className="p-3 border-t border-white/5 bg-cyber-black/40 flex flex-col space-y-1.5">
          <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1">Crypto Intel Engine</span>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full bg-cyber-dark text-[11px] font-mono border border-white/10 rounded-lg px-2.5 py-2 text-gray-300 focus:outline-none focus:border-cyber-blue/40"
          >
            <option value="gemini-3.5-flash">Gemini 3.5 Flash (Factual)</option>
            <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Analytical)</option>
            <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
          </select>
        </div>
      </div>

      {/* CHAT DISPLAY CONTAINER */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-cyber-black">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-white/5 bg-cyber-dark flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-sm font-bold text-gray-100 flex items-center space-x-2">
              <span>{currentChat?.title || "Active Workspace"}</span>
              {currentChat?.isPinned && <span className="text-[9px] font-mono bg-cyber-green/10 text-cyber-green border border-cyber-green/20 px-1.5 py-0.5 rounded">PINNED</span>}
            </h1>
            <p className="text-[10px] font-mono text-gray-500 mt-0.5">
              Secure payload routing active &bull; Model: {currentChat?.model || "gemini-3.5-flash"}
            </p>
          </div>

          <button
            onClick={exportConversation}
            title="Export Secure Chat Logs"
            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-gray-400 hover:text-white hover:border-cyber-blue/30 transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT WORKSPACE</span>
          </button>
        </div>

        {/* Message Area */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 scrollbar-thin">
          {activeMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-10">
              <div className="w-14 h-14 rounded-2xl bg-cyber-blue/10 border border-cyber-blue/20 flex items-center justify-center text-cyber-blue shadow-[0_0_20px_rgba(0,240,255,0.1)]">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-gray-200 font-sans">Secure Conversation Initialized</h3>
                <p className="text-xs text-gray-400 max-w-sm leading-relaxed">
                  Start drafting security audits, analysis vectors, or brainstorming. Real-time streaming and complete history synchronization is active.
                </p>
              </div>

              {/* Sample Starters */}
              <div className="grid grid-cols-2 gap-2.5 max-w-lg mt-4 w-full">
                {[
                  "Draft secure password vault policies.",
                  "Analyze my network configurations.",
                  "Audit secure cryptographic hashes.",
                  "Create end-to-end testing scenarios."
                ].map((txt, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setInputText(txt);
                    }}
                    className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-cyber-blue/20 hover:bg-white/[0.04] transition-all text-left text-xs text-gray-400 hover:text-gray-200 cursor-pointer font-mono"
                  >
                    {txt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeMessages.map((msg, index) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"} items-start space-x-3`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-lg bg-cyber-green/10 border border-cyber-green/20 flex items-center justify-center text-cyber-green shrink-0 mt-0.5 shadow-[0_0_10px_rgba(0,255,157,0.1)]">
                      <Sparkles className="w-4.5 h-4.5" />
                    </div>
                  )}

                  <div className="max-w-[75%] space-y-1.5">
                    <div
                      className={`p-4 rounded-2xl border text-xs leading-relaxed ${
                        isUser 
                          ? "bg-cyber-blue/10 border-cyber-blue/30 text-gray-100 rounded-tr-none shadow-[0_0_15px_rgba(0,240,255,0.06)]"
                          : "bg-cyber-dark/60 border-white/5 text-gray-200 rounded-tl-none shadow-md"
                      }`}
                    >
                      {/* Markdown rendering simulation (Simple rich-text formatting) */}
                      <div className="space-y-2 whitespace-pre-wrap">
                        {msg.text.split("\n").map((line, lIdx) => {
                          if (line.startsWith("### ")) {
                            return <h4 key={lIdx} className="text-xs font-bold text-cyber-blue mt-2">{line.replace("### ", "")}</h4>;
                          }
                          if (line.startsWith("**") && line.endsWith("**")) {
                            return <strong key={lIdx} className="text-cyber-green block font-bold">{line.replace(/\*\*/g, "")}</strong>;
                          }
                          if (line.startsWith("- ")) {
                            return <li key={lIdx} className="list-disc pl-3 mt-1 text-gray-300">{line.replace("- ", "")}</li>;
                          }
                          if (line.startsWith("`") && line.endsWith("`")) {
                            return (
                              <code key={lIdx} className="block font-mono text-[10px] bg-cyber-black p-2 border border-white/5 rounded text-cyber-green my-1 overflow-x-auto">
                                {line.replace(/`/g, "")}
                              </code>
                            );
                          }
                          return <p key={lIdx}>{line}</p>;
                        })}
                      </div>
                    </div>

                    {/* Metadata & Actions */}
                    <div className="flex items-center justify-between px-2 text-[10px] text-gray-500 font-mono">
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {!isUser && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => copyToClipboard(msg.id, msg.text)}
                            className="hover:text-gray-300 transition-colors flex items-center space-x-0.5"
                          >
                            {copiedMsgId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-cyber-green" />
                                <span className="text-cyber-green">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-lg bg-cyber-blue/10 border border-cyber-blue/20 flex items-center justify-center text-cyber-blue shrink-0 mt-0.5">
                      <Plus className="w-4 h-4 transform rotate-45" />
                    </div>
                  )}
                </div>
              );
            })
          )}
          {isStreaming && (
            <div className="flex justify-start items-start space-x-3">
              <div className="w-8 h-8 rounded-lg bg-cyber-green/10 border border-cyber-green/20 flex items-center justify-center text-cyber-green shrink-0 mt-0.5 animate-pulse">
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
              </div>
              <div className="max-w-[75%] bg-cyber-dark/40 border border-white/5 p-4 rounded-2xl rounded-tl-none text-xs text-gray-400 flex items-center space-x-2 shadow-md">
                <span className="w-2 h-2 rounded-full bg-cyber-blue animate-bounce" />
                <span className="font-mono text-[10px] tracking-wider text-cyber-blue animate-pulse">AI DECRYPTING PAYLOAD STREAM...</span>
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* INPUT FORM PANEL */}
        <div className="p-4 border-t border-white/5 bg-cyber-dark shrink-0 flex flex-col space-y-2.5">
          
          {/* Quick operations panel */}
          {activeMessages.length > 0 && !isStreaming && (
            <div className="flex items-center space-x-2 px-1">
              <button
                onClick={handleRegenerate}
                className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:border-cyber-blue/30 text-[10px] font-mono text-gray-400 hover:text-white transition-all flex items-center space-x-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>REGENERATE RESPONSE</span>
              </button>

              <button
                onClick={handleContinue}
                className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:border-cyber-green/30 text-[10px] font-mono text-gray-400 hover:text-white transition-all flex items-center space-x-1 cursor-pointer"
              >
                <ArrowDownCircle className="w-3 h-3" />
                <span>CONTINUE WRITING</span>
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask the AI Anything... (Press Enter to stream)"
              className="flex-1 bg-cyber-black text-xs text-gray-200 placeholder-gray-500 border border-white/10 rounded-xl px-4 py-3.5 focus:outline-none focus:border-cyber-blue/40 font-mono"
            />
            <button
              type="submit"
              disabled={isStreaming || !inputText.trim()}
              className="p-3.5 rounded-xl bg-gradient-to-tr from-cyber-blue to-cyber-green text-black hover:opacity-95 disabled:opacity-40 transition-all shrink-0 flex items-center justify-center cursor-pointer shadow-[0_0_12px_rgba(0,240,255,0.15)]"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
