import React, { useState, useEffect } from "react";
import { 
  Settings, Shield, Database, Trash2, Download, Check, AlertTriangle, Globe, Save
} from "lucide-react";
import { AISettings } from "./types";

export default function AISettingsView() {
  const [settings, setSettings] = useState<AISettings>(() => {
    const saved = localStorage.getItem("safehome_ai_settings");
    if (saved) return JSON.parse(saved);
    return {
      theme: "dark",
      language: "en",
      keepHistory: true,
      autoSave: true,
      provider: "gemini",
      apiToken: ""
    };
  });

  const [saving, setSaving] = useState(false);
  const [savedTick, setSavedTick] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    localStorage.setItem("safehome_ai_settings", JSON.stringify(settings));
  }, [settings]);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSavedTick(true);
      setTimeout(() => setSavedTick(false), 2000);
    }, 800);
  };

  const handleExportAllHistory = () => {
    const chats = localStorage.getItem("safehome_ai_conversations");
    const messages = localStorage.getItem("safehome_ai_messages");
    const documents = localStorage.getItem("safehome_ai_documents");
    const translations = localStorage.getItem("safehome_ai_translation_history");
    const voice = localStorage.getItem("safehome_ai_voice_sessions");

    const consolidatedBackup = {
      backupTimestamp: new Date().toISOString(),
      ownerEmail: "arhamcreates881@gmail.com",
      chats: chats ? JSON.parse(chats) : [],
      messages: messages ? JSON.parse(messages) : [],
      documents: documents ? JSON.parse(documents) : [],
      translations: translations ? JSON.parse(translations) : [],
      voiceSessions: voice ? JSON.parse(voice) : [],
      settings
    };

    const blob = new Blob([JSON.stringify(consolidatedBackup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `safehome_ai_comprehensive_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearEverything = () => {
    // Clear everything
    localStorage.removeItem("safehome_ai_conversations");
    localStorage.removeItem("safehome_ai_messages");
    localStorage.removeItem("safehome_ai_documents");
    localStorage.removeItem("safehome_ai_translation_history");
    localStorage.removeItem("safehome_ai_voice_sessions");
    
    setConfirmClear(false);
    alert("All localized AI conversation, document, translation, and voice history logs have been permanently purged.");
    window.location.reload();
  };

  return (
    <div id="ai-hub-settings" className="flex-1 overflow-y-auto bg-cyber-black text-gray-200 p-6 space-y-6 scrollbar-thin">
      
      {/* Header */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-sm font-bold text-gray-100 flex items-center space-x-2">
          <Settings className="w-5 h-5 text-cyber-blue animate-pulse" />
          <span>System AI Preferences</span>
        </h1>
        <p className="text-[10px] font-mono text-gray-500 mt-0.5">
          Configure secure models, dynamic UI options, and history backups
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        
        {/* Box: Theme & Language */}
        <div className="p-5 bg-cyber-dark/40 border border-white/5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-gray-200 flex items-center space-x-2">
            <Globe className="w-4 h-4 text-cyber-blue" />
            <span>UI Settings & Localization</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-gray-500 uppercase">Aesthetic Theme</span>
              <select
                value={settings.theme}
                onChange={(e) => setSettings({ ...settings, theme: e.target.value as any })}
                className="w-full bg-cyber-dark text-xs border border-white/10 rounded-xl px-3 py-2.5 text-gray-200 focus:outline-none"
              >
                <option value="dark">Cyber Slate (Dark)</option>
                <option value="neon">Cosmic Neon</option>
                <option value="light">Classic Light (High Contrast)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-gray-500 uppercase">System Language</span>
              <select
                value={settings.language}
                onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                className="w-full bg-cyber-dark text-xs border border-white/10 rounded-xl px-3 py-2.5 text-gray-200 focus:outline-none"
              >
                <option value="en">English (US)</option>
                <option value="es">Español (ES)</option>
                <option value="fr">Français (FR)</option>
                <option value="de">Deutsch (DE)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Box: Local Database Sync */}
        <div className="p-5 bg-cyber-dark/40 border border-white/5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-gray-200 flex items-center space-x-2">
            <Database className="w-4 h-4 text-cyber-green" />
            <span>Local Memory & Autosaver</span>
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-medium text-gray-200">Retain Local Workspace History</span>
                <p className="text-[10px] text-gray-500 font-mono">Store chat logs, documents, and translated items offline.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.keepHistory}
                onChange={(e) => setSettings({ ...settings, keepHistory: e.target.checked })}
                className="w-4 h-4 text-cyber-blue bg-cyber-dark border-white/10 rounded focus:ring-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between border-t border-white/5 pt-3">
              <div className="space-y-0.5">
                <span className="text-xs font-medium text-gray-200">Auto Save Settings</span>
                <p className="text-[10px] text-gray-500 font-mono">Automatically save and recover sandbox configurations.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={(e) => setSettings({ ...settings, autoSave: e.target.checked })}
                className="w-4 h-4 text-cyber-blue bg-cyber-dark border-white/10 rounded focus:ring-0 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Box: Backup & Purging */}
        <div className="p-5 bg-cyber-dark/40 border border-white/5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-gray-200 flex items-center space-x-2">
            <Shield className="w-4 h-4 text-rose-400" />
            <span>Auditing, Purging & Backups</span>
          </h3>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleExportAllHistory}
              className="flex-1 py-2.5 px-4 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-gray-300 hover:text-white hover:border-cyber-blue/40 transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>EXPORT COMPREHENSIVE BACKUP</span>
            </button>

            {confirmClear ? (
              <div className="flex-1 flex items-center space-x-2">
                <button
                  onClick={handleClearEverything}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-rose-500 text-black text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  CONFIRM WIPEOUT
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-2.5 rounded-xl bg-white/5 text-xs text-gray-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-bold text-rose-400 hover:bg-rose-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>WIPE ALL HISTORIES</span>
              </button>
            )}
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center space-x-3 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="py-3 px-6 rounded-xl bg-gradient-to-r from-cyber-blue to-cyber-green text-black font-bold text-xs flex items-center space-x-2 shadow-lg cursor-pointer"
          >
            {saving ? (
              <>
                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>SAVING PROTOCOLS...</span>
              </>
            ) : savedTick ? (
              <>
                <Check className="w-4 h-4" />
                <span>SAVED SUCCESSFULLY</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>COMMIT CONFIGURATION OVERRIDES</span>
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
}
