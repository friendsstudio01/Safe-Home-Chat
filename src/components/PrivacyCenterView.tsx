import React, { useState } from "react";
import { ShieldCheck, EyeOff, ShieldX, Lock, Key, ChevronLeft, ArrowRight, Eye, Camera, Shield } from "lucide-react";

interface PrivacyCenterViewProps {
  onBack: () => void;
  secretMode: boolean;
  setSecretMode: (val: boolean) => void;
}

export default function PrivacyCenterView({
  onBack,
  secretMode,
  setSecretMode,
}: PrivacyCenterViewProps) {
  const [lastSeen, setLastSeen] = useState<boolean>(true);
  const [onlineStatus, setOnlineStatus] = useState<boolean>(true);
  const [profilePhoto, setProfilePhoto] = useState<boolean>(true);
  const [hideAbout, setHideAbout] = useState<boolean>(false);
  const [readReceipts, setReadReceipts] = useState<boolean>(true);
  const [disableScreenshots, setDisableScreenshots] = useState<boolean>(true);
  const [lockedChats, setLockedChats] = useState<number>(12);

  const toggleSecretMode = () => {
    setSecretMode(!secretMode);
  };

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200">
      {/* Header */}
      <div className="flex items-center px-4 py-4 border-b border-white/5 bg-cyber-dark">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold ml-2">Privacy Center</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
        
        {/* Secret Mode Feature Card */}
        <div className={`p-5 rounded-3xl border transition-all duration-300 relative overflow-hidden ${
          secretMode 
            ? "bg-cyber-dark border-cyber-green/40 shadow-[0_0_20px_rgba(0,255,157,0.15)]" 
            : "bg-white/5 border border-white/10"
        }`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-green/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className={`w-2 h-2 rounded-full ${secretMode ? "bg-cyber-green animate-ping" : "bg-gray-600"}`} />
                <h3 className={`text-sm font-bold tracking-wide ${secretMode ? "text-cyber-green" : "text-gray-200"}`}>
                  SECRET PRIVACY SHELL
                </h3>
              </div>
              <p className="text-xs text-gray-400 max-w-[240px] leading-relaxed">
                Encrypts application UI elements, disables cached push previews, and auto-destructs memory logs on exit.
              </p>
            </div>

            <button
              onClick={toggleSecretMode}
              className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 cursor-pointer ${
                secretMode ? "bg-cyber-green" : "bg-white/10"
              }`}
            >
              <div className={`w-6 h-6 rounded-full bg-cyber-black border border-white/10 shadow-md transform transition-transform duration-300 ${
                secretMode ? "translate-x-6" : "translate-x-0"
              }`} />
            </button>
          </div>

          {secretMode && (
            <div className="mt-3.5 p-2.5 rounded-xl bg-cyber-green/5 border border-cyber-green/25 font-mono text-[9px] text-cyber-green flex items-center justify-center">
              🔒 STEALTH AGENT MESH PROTOCOL ACTIVE
            </div>
          )}
        </div>

        {/* Privacy Parameters List */}
        <div className="space-y-3">
          <h2 className="text-xs font-mono text-gray-400 tracking-widest uppercase pl-1">Anonymity & Metadata</h2>
          
          <div className="space-y-2 rounded-3xl bg-white/5 border border-white/10 p-2 overflow-hidden">
            
            {/* Toggle 1: Hide Last Seen */}
            <div className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-2xl transition-all">
              <div className="flex items-center space-x-3 text-gray-200">
                <EyeOff className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold">Hide Last Seen</span>
              </div>
              <button
                onClick={() => setLastSeen(!lastSeen)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${lastSeen ? "bg-cyber-blue" : "bg-white/10"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-cyber-black border border-white/10 shadow-md transform transition-transform duration-200 ${lastSeen ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

            {/* Toggle 2: Hide Online Status */}
            <div className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-2xl transition-all">
              <div className="flex items-center space-x-3 text-gray-200">
                <Eye className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold">Hide Online Status</span>
              </div>
              <button
                onClick={() => setOnlineStatus(!onlineStatus)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${onlineStatus ? "bg-cyber-blue" : "bg-white/10"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-cyber-black border border-white/10 shadow-md transform transition-transform duration-200 ${onlineStatus ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

            {/* Toggle 3: Hide Profile Photo */}
            <div className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-2xl transition-all">
              <div className="flex items-center space-x-3 text-gray-200">
                <Camera className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold">Hide Profile Photo</span>
              </div>
              <button
                onClick={() => setProfilePhoto(!profilePhoto)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${profilePhoto ? "bg-cyber-blue" : "bg-white/10"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-cyber-black border border-white/10 shadow-md transform transition-transform duration-200 ${profilePhoto ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

            {/* Toggle 4: Hide About */}
            <div className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-2xl transition-all">
              <div className="flex items-center space-x-3 text-gray-200">
                <ShieldCheck className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold">Hide About Info</span>
              </div>
              <button
                onClick={() => setHideAbout(!hideAbout)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${hideAbout ? "bg-cyber-blue" : "bg-white/10"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-cyber-black border border-white/10 shadow-md transform transition-transform duration-200 ${hideAbout ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

            {/* Toggle 5: Read Receipts */}
            <div className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-2xl transition-all">
              <div className="flex items-center space-x-3 text-gray-200">
                <Shield className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold">Read Receipts</span>
              </div>
              <button
                onClick={() => setReadReceipts(!readReceipts)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${readReceipts ? "bg-cyber-blue" : "bg-white/10"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-cyber-black border border-white/10 shadow-md transform transition-transform duration-200 ${readReceipts ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

            {/* Toggle 6: Disable Screenshots */}
            <div className="flex items-center justify-between p-3.5 hover:bg-white/5 rounded-2xl transition-all">
              <div className="flex items-center space-x-3 text-gray-200">
                <ShieldX className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold">Disable Screenshots</span>
              </div>
              <button
                onClick={() => setDisableScreenshots(!disableScreenshots)}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${disableScreenshots ? "bg-cyber-blue" : "bg-white/10"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-cyber-black border border-white/10 shadow-md transform transition-transform duration-200 ${disableScreenshots ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>

          </div>
        </div>

        {/* Locked Chats block */}
        <button className="w-full flex items-center justify-between p-4.5 rounded-3xl bg-white/5 border border-white/10 hover:border-cyber-blue/30 transition-all text-left cursor-pointer">
          <div className="flex items-center space-x-3 text-gray-200">
            <div className="p-2 rounded-xl bg-cyber-blue/10 text-cyber-blue">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Biometric Locked Chats</h3>
              <p className="text-[10px] text-gray-500 font-mono">Secured behind Fingerprint & PIN</p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5 text-gray-400">
            <span className="text-xs font-mono font-bold bg-white/10 px-2.5 py-0.5 rounded-full">{lockedChats}</span>
            <ArrowRight className="w-4 h-4 text-gray-500" />
          </div>
        </button>

        {/* Dynamic Privacy Shield Footer Card */}
        <div className="p-4 rounded-2xl bg-cyber-blue/5 border border-cyber-blue/20 flex items-start space-x-3.5 text-cyber-blue">
          <div className="p-2 rounded-xl bg-cyber-black border border-white/5">
            <Lock className="w-5 h-5 text-cyber-green" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-200">Your privacy is our priority</h3>
            <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
              Every communication, transaction, metadata header, and local data packet inside Safe Home Chat is fully encrypted end-to-end.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
