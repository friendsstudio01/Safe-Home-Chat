import React, { useState } from "react";
import { 
  Sparkles, BrainCircuit, PenTool, Code, Globe2, FileText, Mic, Settings, Search, BookOpen, LayoutDashboard, Compass
} from "lucide-react";
import AIChatWindow from "./AIHub/AIChatWindow";
import PromptLibrary from "./AIHub/PromptLibrary";
import SmartTranslator from "./AIHub/SmartTranslator";
import DocumentTools from "./AIHub/DocumentTools";
import VoiceAI from "./AIHub/VoiceAI";
import AISettingsView from "./AIHub/AISettingsView";
import GlobalAISearch from "./AIHub/GlobalAISearch";

type AIHubTab = "chat" | "prompts" | "translator" | "docs" | "voice" | "settings" | "search";

export default function AIHubView() {
  const [activeTab, setActiveTab] = useState<AIHubTab>("chat");
  const [selectedPromptText, setSelectedPromptText] = useState<string>("");

  const handleUsePromptFromLibrary = (promptText: string) => {
    setSelectedPromptText(promptText);
    setActiveTab("chat");
  };

  const handleClearPromptText = () => {
    setSelectedPromptText("");
  };

  const menuItems = [
    { id: "chat", label: "AI Secure Chat", icon: BrainCircuit, color: "text-cyber-blue" },
    { id: "prompts", label: "Prompt Library", icon: BookOpen, color: "text-purple-400" },
    { id: "translator", label: "Smart Translator", icon: Globe2, color: "text-cyber-green" },
    { id: "docs", label: "Document Tools", icon: FileText, color: "text-amber-400" },
    { id: "voice", label: "Voice AI Command", icon: Mic, color: "text-rose-400" },
    { id: "search", label: "Global AI Search", icon: Search, color: "text-teal-400" },
    { id: "settings", label: "AI Preferences", icon: Settings, color: "text-gray-400" }
  ];

  return (
    <div className="flex h-full bg-cyber-black text-gray-200 overflow-hidden">
      
      {/* SIDE CONTROL RAIL */}
      <div className="w-64 border-r border-white/5 bg-cyber-dark flex flex-col justify-between shrink-0 h-full">
        <div className="flex flex-col h-full overflow-hidden">
          {/* Brand header */}
          <div className="px-5 py-4 border-b border-white/5 bg-cyber-black/30 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-cyber-blue animate-pulse" />
              <div>
                <span className="text-xs font-black tracking-wider text-gray-100 font-sans uppercase">SAFE HUB CORES</span>
                <p className="text-[8px] font-mono text-cyber-blue tracking-widest uppercase">PREMIUM ASSISTANT</p>
              </div>
            </div>
          </div>

          {/* Navigation rail items */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-2 block mb-2">INTELLIGENCE SERVICES</span>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as AIHubTab);
                  }}
                  className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl transition-all text-xs font-sans text-left cursor-pointer border ${
                    isActive 
                      ? "bg-cyber-blue/10 border-cyber-blue/20 text-gray-100 font-bold shadow-[0_0_12px_rgba(0,240,255,0.06)]" 
                      : "bg-transparent border-transparent text-gray-400 hover:bg-white/[0.03] hover:text-gray-200"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Console stats foot */}
        <div className="p-4 border-t border-white/5 bg-cyber-black/20 text-[9px] font-mono text-gray-500 space-y-1 shrink-0">
          <div className="flex items-center justify-between">
            <span>SECURE SYSTEM:</span>
            <span className="text-cyber-green">ONLINE</span>
          </div>
          <div className="flex items-center justify-between">
            <span>CRYPTO BUFFERS:</span>
            <span className="text-cyber-blue">ACTIVE</span>
          </div>
        </div>
      </div>

      {/* COMPONENT VIEW MOUNT */}
      <div className="flex-1 h-full overflow-hidden flex flex-col bg-cyber-black">
        {activeTab === "chat" && (
          <AIChatWindow 
            activePrompt={selectedPromptText} 
            onClearActivePrompt={handleClearPromptText} 
          />
        )}
        
        {activeTab === "prompts" && (
          <PromptLibrary onUsePrompt={handleUsePromptFromLibrary} />
        )}

        {activeTab === "translator" && (
          <SmartTranslator />
        )}

        {activeTab === "docs" && (
          <DocumentTools />
        )}

        {activeTab === "voice" && (
          <VoiceAI />
        )}

        {activeTab === "search" && (
          <GlobalAISearch 
            onNavigateToChat={(chatId) => setActiveTab("chat")}
            onNavigateToPrompt={handleUsePromptFromLibrary}
            onNavigateToDocument={() => setActiveTab("docs")}
            onNavigateToTranslator={() => setActiveTab("translator")}
            onNavigateToVoice={() => setActiveTab("voice")}
          />
        )}

        {activeTab === "settings" && (
          <AISettingsView />
        )}
      </div>

    </div>
  );
}
