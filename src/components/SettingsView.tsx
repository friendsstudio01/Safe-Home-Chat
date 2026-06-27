import React, { useState, useEffect } from "react";
import { 
  User, ShieldAlert, Key, Lock, MessageSquare, Bell, HardDrive, 
  HelpCircle, Info, QrCode, ChevronRight, Check, AlertTriangle, 
  Database, Eye, EyeOff, Volume2, Globe, Sparkles, RefreshCw,
  Sliders, Download, Trash2, Cloud, ChevronDown, Camera, Phone, 
  UserX, UserPlus, Heart, Link, CheckCheck, Play, ArrowRight, 
  Shield, Minimize, Maximize, AlertCircle, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SettingsViewProps {
  onNavigateToPrivacy: () => void;
  onNavigateToSecurity: () => void;
  onNavigateToSOS: () => void;
  onNavigateToSandbox: () => void;
  onNavigateToAdmin: () => void;
}

interface SavedBackup {
  id: string;
  filename: string;
  size: string;
  timestamp: string;
  status: "verified" | "corrupt";
}

interface SimulatedContact {
  id: string;
  name: string;
  phone: string;
  isFavorite: boolean;
  isBlocked: boolean;
}

export default function SettingsView({
  onNavigateToPrivacy,
  onNavigateToSecurity,
  onNavigateToSOS,
  onNavigateToSandbox,
  onNavigateToAdmin,
}: SettingsViewProps) {
  const isApiKeyConfigured = !!process.env.GEMINI_API_KEY;

  // Active accordions
  const [activeAccordion, setActiveAccordion] = useState<string | null>(null);

  // Profile Edit State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profile, setProfile] = useState({
    username: "ali_khan_secure",
    displayName: "Ali Khan",
    about: "🔒 Security engineer. Keep it encrypted.",
    phone: "+971 50 123 4567",
    email: "alikhan@safehome.io",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    cover: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80"
  });

  // Theme & Language State
  const [selectedTheme, setSelectedTheme] = useState<"neon" | "matrix" | "royal" | "obsidian">("neon");
  const [selectedLang, setSelectedLang] = useState<string>("English");

  // Notifications State
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [vibroAlert, setVibroAlert] = useState(true);
  const [showPreviews, setShowPreviews] = useState(true);
  const [flashLed, setFlashLed] = useState(false);

  // Chat Settings State
  const [wallpaper, setWallpaper] = useState<"default" | "cyber" | "mesh" | "void">("cyber");
  const [fontSize, setFontSize] = useState<number>(12);
  const [enterToSend, setEnterToSend] = useState<boolean>(true);

  // Call Settings State
  const [voiceCodec, setVoiceCodec] = useState<"ECC-384" | "AES-256" | "OPUS">("ECC-384");
  const [noiseCancellation, setNoiseCancellation] = useState<boolean>(true);
  const [customRingtone, setCustomRingtone] = useState<string>("Cyber_Pulse.ogg");

  // Storage Manager State
  const [photoSize, setPhotoSize] = useState<string>("12.4 MB");
  const [videoSize, setVideoSize] = useState<string>("24.1 MB");
  const [docSize, setDocSize] = useState<string>("8.2 MB");
  const [cachePurged, setCachePurged] = useState<boolean>(false);

  // Backup & Restore State
  const [backupInterval, setBackupInterval] = useState<"daily" | "weekly" | "monthly">("daily");
  const [backupProgress, setBackupProgress] = useState<number | null>(null);
  const [backupHistory, setBackupHistory] = useState<SavedBackup[]>([
    { id: "b1", filename: "SafeHome_Back_2026-06-25.zip", size: "24.5 MB", timestamp: "Yesterday 23:45", status: "verified" },
    { id: "b2", filename: "SafeHome_Back_2026-06-18.zip", size: "18.2 MB", timestamp: "8 days ago", status: "verified" }
  ]);
  const [decryptionKeyInput, setDecryptionKeyInput] = useState<string>("");
  const [showRestoreModal, setShowRestoreModal] = useState<boolean>(false);

  // Contact Management State
  const [showContactsModal, setShowContactsModal] = useState(false);
  const [contactsSearch, setContactsSearch] = useState("");
  const [contactList, setContactList] = useState<SimulatedContact[]>([
    { id: "c1", name: "Sara Khan", phone: "+971 50 765 4321", isFavorite: true, isBlocked: false },
    { id: "c2", name: "Amelia Security", phone: "+1 800 929 1100", isFavorite: false, isBlocked: false },
    { id: "c3", name: "John Knox (Recon)", phone: "+44 7911 123456", isFavorite: false, isBlocked: false },
    { id: "c4", name: "Nasty Spammer", phone: "+7 900 111 2233", isFavorite: false, isBlocked: true }
  ]);

  // QR Code scan & share simulator
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [qrScanResult, setQrScanResult] = useState<string | null>(null);

  // Accessibility State
  const [colorBlindMode, setColorBlindMode] = useState<"none" | "deuteranopia" | "protanopia" | "tritanopia">("none");
  const [screenReaderPitch, setScreenReaderPitch] = useState<number>(1.0);

  // System notification banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleAccordion = (id: string) => {
    setActiveAccordion(prev => prev === id ? null : id);
  };

  // Run simulated manual cloud backup
  const handleStartBackup = () => {
    if (backupProgress !== null) return;
    setBackupProgress(0);
    triggerToast("🛰️ Commencing military-grade cloud backup upload...");
  };

  useEffect(() => {
    if (backupProgress === null) return;
    if (backupProgress < 100) {
      const timer = setTimeout(() => {
        setBackupProgress(prev => (prev !== null ? prev + 10 : null));
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setBackupProgress(null);
      const newBackup: SavedBackup = {
        id: `b_${Date.now()}`,
        filename: `SafeHome_Back_${new Date().toISOString().split("T")[0]}.zip`,
        size: "28.1 MB",
        timestamp: "Just Now",
        status: "verified"
      };
      setBackupHistory(prev => [newBackup, ...prev]);
      triggerToast("✓ Verified E2E Encrypted backup file uploaded successfully!");
    }
  }, [backupProgress]);

  // Restore simulated backup file
  const handleRestoreBackup = (backup: SavedBackup) => {
    setShowRestoreModal(true);
  };

  const confirmRestore = () => {
    if (!decryptionKeyInput.trim()) {
      triggerToast("❌ Decryption Key cannot be blank.");
      return;
    }
    triggerToast(`✓ Verified key checksum. Restoring ${backupHistory[0]?.size || "24.5 MB"} messages database!`);
    setShowRestoreModal(false);
    setDecryptionKeyInput("");
  };

  // Contacts management toggles
  const toggleFavorite = (id: string) => {
    setContactList(prev =>
      prev.map(c => (c.id === id ? { ...c, isFavorite: !c.isFavorite } : c))
    );
    triggerToast("Updated Favorites Circle.");
  };

  const toggleBlock = (id: string) => {
    setContactList(prev =>
      prev.map(c => (c.id === id ? { ...c, isBlocked: !c.isBlocked } : c))
    );
    triggerToast("Updated Blocked Registry.");
  };

  const handleInviteFriend = () => {
    triggerToast("✓ Secure invite signature copied to clipboard.");
  };

  // Purge specific cache sizes
  const handlePurgeCache = (category: "photos" | "videos" | "docs") => {
    if (category === "photos") setPhotoSize("0 MB");
    if (category === "videos") setVideoSize("0 MB");
    if (category === "docs") setDocSize("0 MB");
    triggerToast(`Purged cached ${category} successfully.`);
  };

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200 font-sans relative">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-4 left-4 right-4 z-50 p-3 bg-cyber-dark border border-cyber-green rounded-xl flex items-center space-x-2.5 shadow-[0_0_15px_rgba(0,255,157,0.25)]"
          >
            <Shield className="w-5 h-5 text-cyber-green shrink-0 animate-pulse" />
            <span className="text-[10px] font-mono text-gray-200">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 bg-cyber-dark flex items-center justify-between select-none">
        <h1 className="text-xl font-bold text-white flex items-center space-x-2">
          <span>Settings Workspace</span>
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5 scrollbar-thin">
        
        {/* User Account Profile Card */}
        <div 
          onClick={() => setShowProfileModal(true)}
          className="flex items-center justify-between p-4 rounded-3xl bg-white/5 border border-white/10 shadow-md cursor-pointer hover:border-cyber-blue/40 hover:bg-white/10 transition-all select-none"
        >
          <div className="flex items-center space-x-3.5">
            <div className="relative">
              <img
                src={profile.avatar}
                alt="Profile Avatar"
                className="w-12 h-12 rounded-full object-cover border border-cyber-blue/30"
              />
              <div className="absolute -bottom-1 -right-1 p-1 bg-cyber-blue rounded-full text-black">
                <Camera className="w-3 h-3" />
              </div>
            </div>
            <div className="text-left">
              <h3 className="text-sm font-bold text-gray-100 leading-tight">{profile.displayName}</h3>
              <p className="text-[10px] font-mono text-gray-500 mt-1 leading-none">{profile.username}</p>
            </div>
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setShowQRScanner(true);
            }}
            className="p-2.5 rounded-xl bg-cyber-black border border-white/10 text-cyber-blue hover:text-cyber-blue/80 transition-colors cursor-pointer"
            title="Scan or View QR Code"
          >
            <QrCode className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Credentials Check Banner */}
        <div className="p-4 rounded-2xl bg-cyber-dark border border-white/5 space-y-2 select-none text-left">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-gray-500 tracking-wider uppercase font-semibold">AI Assistant Uplink</span>
            <div className="flex items-center space-x-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isApiKeyConfigured ? "bg-cyber-green animate-pulse" : "bg-yellow-500"}`} />
              <span className={`text-[8px] font-mono font-bold ${isApiKeyConfigured ? "text-cyber-green" : "text-yellow-400"}`}>
                {isApiKeyConfigured ? "SECURE UPLINK ACTIVE" : "LOCAL COGNITION"}
              </span>
            </div>
          </div>
          
          <div className="flex items-start space-x-2.5">
            {isApiKeyConfigured ? (
              <Check className="w-4.5 h-4.5 text-cyber-green shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4.5 h-4.5 text-yellow-400 shrink-0 mt-0.5 animate-bounce" />
            )}
            <p className="text-[10px] leading-relaxed text-gray-400">
              {isApiKeyConfigured ? (
                <span>E2E secure Gemini AI capabilities are verified and running natively server-side.</span>
              ) : (
                <span>No backend secret loaded. Deep cognitive search assistants running offline mock fallback.</span>
              )}
            </p>
          </div>
        </div>

        {/* Core Navigation Links */}
        <div className="space-y-1.5">
          <h2 className="text-xs font-mono text-gray-400 tracking-widest uppercase pl-1 select-none text-left">Security Centers</h2>
          <div className="space-y-1 rounded-3xl bg-white/5 border border-white/10 p-2 overflow-hidden">
            
            <button
              onClick={onNavigateToPrivacy}
              className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 text-gray-200 hover:text-white transition-all text-left cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <Lock className="w-4.5 h-4.5 text-cyber-green" />
                <span className="text-xs font-semibold text-cyber-green font-sans">Privacy Center</span>
              </div>
              <ChevronRight className="w-4 h-4 text-cyber-green/55" />
            </button>

            <button
              onClick={onNavigateToSecurity}
              className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 text-gray-200 hover:text-white transition-all text-left cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <Key className="w-4.5 h-4.5 text-cyber-blue" />
                <span className="text-xs font-semibold text-cyber-blue font-sans">Security Dashboard</span>
              </div>
              <ChevronRight className="w-4 h-4 text-cyber-blue/55" />
            </button>

            <button
              onClick={onNavigateToSOS}
              className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 text-gray-200 hover:text-white transition-all text-left cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <ShieldAlert className="w-4.5 h-4.5 text-cyber-red" />
                <span className="text-xs font-semibold text-cyber-red font-sans">Emergency SOS Center</span>
              </div>
              <ChevronRight className="w-4 h-4 text-cyber-red/55" />
            </button>

            <button
              onClick={() => setShowContactsModal(true)}
              className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 text-gray-200 hover:text-white transition-all text-left cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <UserPlus className="w-4.5 h-4.5 text-teal-400" />
                <span className="text-xs font-semibold text-teal-400 font-sans">Contact Management</span>
              </div>
              <ChevronRight className="w-4 h-4 text-teal-400/55" />
            </button>

            <button
              onClick={onNavigateToSandbox}
              className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 text-gray-200 hover:text-white transition-all text-left cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <Database className="w-4.5 h-4.5 text-purple-400 animate-pulse" />
                <span className="text-xs font-semibold text-purple-400 font-sans">Data Schema & API Sandbox</span>
              </div>
              <ChevronRight className="w-4 h-4 text-purple-400/55" />
            </button>

            <button
              onClick={onNavigateToAdmin}
              className="w-full flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 text-gray-200 hover:text-white transition-all text-left cursor-pointer border-t border-white/5 pt-3"
            >
              <div className="flex items-center space-x-3">
                <Shield className="w-4.5 h-4.5 text-red-400 animate-pulse" />
                <span className="text-xs font-semibold text-red-400 font-sans">Admin Dashboard Gateway</span>
              </div>
              <ChevronRight className="w-4 h-4 text-red-400/55" />
            </button>
          </div>
        </div>

        {/* Detailed Preferences Accordion block list */}
        <div className="space-y-1.5 text-left">
          <h2 className="text-xs font-mono text-gray-400 tracking-widest uppercase pl-1 select-none">Preference Nodes</h2>
          <div className="space-y-2">
            
            {/* 1. Chat Settings */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => toggleAccordion("chats")}
                className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center space-x-3">
                  <MessageSquare className="w-4.5 h-4.5 text-cyber-blue" />
                  <div>
                    <span className="text-xs font-semibold block text-gray-100">Chat & Wallpaper Preferences</span>
                    <span className="text-[10px] text-gray-500 font-mono">Theme: {wallpaper} • Font: {fontSize}px</span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeAccordion === "chats" ? "rotate-180" : ""}`} />
              </button>

              {activeAccordion === "chats" && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-white/5 bg-cyber-dark/40 text-xs">
                  {/* Wallpaper selectors */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Chat Screen Backdrop</span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {["default", "cyber", "mesh", "void"].map((wall) => (
                        <button
                          key={wall}
                          onClick={() => { setWallpaper(wall as any); triggerToast(`Set wallpaper backdrop to ${wall}.`); }}
                          className={`p-1.5 rounded-lg border text-[10px] text-center capitalize transition-all cursor-pointer ${
                            wallpaper === wall
                              ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue font-bold"
                              : "bg-white/5 border-white/10 text-gray-400"
                          }`}
                        >
                          {wall}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Size slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[9px] font-mono text-gray-500 uppercase">
                      <span>Message Font Size</span>
                      <span className="text-white font-bold">{fontSize}px</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px]">A</span>
                      <input
                        type="range"
                        min="10"
                        max="18"
                        value={fontSize}
                        onChange={(e) => setFontSize(parseInt(e.target.value))}
                        className="flex-1 accent-cyber-blue h-1 rounded"
                      />
                      <span className="text-sm">A</span>
                    </div>
                  </div>

                  {/* Enter to send */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold block text-gray-200">Enter to Send Message</span>
                      <span className="text-[9px] text-gray-500">Press return key on virtual keyboard to send</span>
                    </div>
                    <button
                      onClick={() => setEnterToSend(!enterToSend)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${enterToSend ? "bg-cyber-blue" : "bg-white/10"}`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black transition-transform ${enterToSend ? "translate-x-4.5" : "translate-x-0"}`} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Call Settings */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => toggleAccordion("calls")}
                className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center space-x-3">
                  <Phone className="w-4.5 h-4.5 text-cyber-green" />
                  <div>
                    <span className="text-xs font-semibold block text-gray-100">Secure Call Settings</span>
                    <span className="text-[10px] text-gray-500 font-mono">Encoding: {voiceCodec} • Noise Cancelling</span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeAccordion === "calls" ? "rotate-180" : ""}`} />
              </button>

              {activeAccordion === "calls" && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-white/5 bg-cyber-dark/40 text-xs">
                  {/* Codec */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Voice Encryption Codec</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {["ECC-384", "AES-256", "OPUS"].map((codec) => (
                        <button
                          key={codec}
                          onClick={() => { setVoiceCodec(codec as any); triggerToast(`Voice encryption set to ${codec}`); }}
                          className={`p-2 rounded-lg border text-[10px] text-center transition-all cursor-pointer ${
                            voiceCodec === codec
                              ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue font-bold"
                              : "bg-white/5 border-white/10 text-gray-400"
                          }`}
                        >
                          {codec}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Noise cancellation */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold block text-gray-200">AI Echo & Noise Cancelling</span>
                      <span className="text-[9px] text-gray-500">Filter background hums via local AI chip</span>
                    </div>
                    <button
                      onClick={() => setNoiseCancellation(!noiseCancellation)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${noiseCancellation ? "bg-cyber-blue" : "bg-white/10"}`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black transition-transform ${noiseCancellation ? "translate-x-4.5" : "translate-x-0"}`} />
                    </button>
                  </div>

                  {/* Ringtone selection */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-gray-500 uppercase block">Secure Acoustic Ringtone</span>
                    <select
                      value={customRingtone}
                      onChange={(e) => { setCustomRingtone(e.target.value); triggerToast(`Set ringtone to ${e.target.value}`); }}
                      className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    >
                      <option value="Cyber_Pulse.ogg">Cyber_Pulse.ogg (Default)</option>
                      <option value="Stealth_Echo.mp3">Stealth_Echo.mp3</option>
                      <option value="Frequency_Alert.wav">Frequency_Alert.wav</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Notification Signals */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => toggleAccordion("notifications")}
                className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center space-x-3">
                  <Bell className="w-4.5 h-4.5 text-cyber-green" />
                  <div>
                    <span className="text-xs font-semibold block text-gray-100">Notification Signals</span>
                    <span className="text-[10px] text-gray-500 font-mono">Sound & LED buzzers</span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeAccordion === "notifications" ? "rotate-180" : ""}`} />
              </button>

              {activeAccordion === "notifications" && (
                <div className="px-4 pb-4 pt-1 space-y-3.5 border-t border-white/5 bg-cyber-dark/40 text-xs">
                  
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="font-semibold block text-gray-200">Sound Alerts</span>
                      <span className="text-[9px] text-gray-500">Play real-time acoustic key tones</span>
                    </div>
                    <button
                      onClick={() => setSoundAlerts(!soundAlerts)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${soundAlerts ? "bg-cyber-blue" : "bg-white/10"}`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black transition-transform ${soundAlerts ? "translate-x-4.5" : "translate-x-0"}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold block text-gray-200">Vibro-alert Haptic</span>
                      <span className="text-[9px] text-gray-500">Enable tactile haptic triggers</span>
                    </div>
                    <button
                      onClick={() => setVibroAlert(!vibroAlert)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${vibroAlert ? "bg-cyber-blue" : "bg-white/10"}`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black transition-transform ${vibroAlert ? "translate-x-4.5" : "translate-x-0"}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold block text-gray-200">Flash Screen LED Alert</span>
                      <span className="text-[9px] text-gray-500">Flash device screen corner when quiet</span>
                    </div>
                    <button
                      onClick={() => setFlashLed(!flashLed)}
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${flashLed ? "bg-cyber-blue" : "bg-white/10"}`}
                    >
                      <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black transition-transform ${flashLed ? "translate-x-4.5" : "translate-x-0"}`} />
                    </button>
                  </div>

                </div>
              )}
            </div>

            {/* 4. Appearance & Language */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => toggleAccordion("appearance")}
                className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center space-x-3">
                  <Sliders className="w-4.5 h-4.5 text-cyber-blue" />
                  <div>
                    <span className="text-xs font-semibold block text-gray-100">Appearance & Language</span>
                    <span className="text-[10px] text-gray-500 font-mono">Preset: {selectedTheme} • Lang: {selectedLang}</span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeAccordion === "appearance" ? "rotate-180" : ""}`} />
              </button>

              {activeAccordion === "appearance" && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-white/5 bg-cyber-dark/40 text-xs">
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Visual presets</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setSelectedTheme("neon")}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedTheme === "neon" 
                            ? "bg-cyber-blue/10 border-cyber-blue text-cyber-blue font-bold shadow-[0_0_12px_rgba(0,240,255,0.15)]" 
                            : "bg-white/5 border-white/10 text-gray-400"
                        }`}
                      >
                        Neon Cyber
                      </button>
                      <button
                        onClick={() => setSelectedTheme("matrix")}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                          selectedTheme === "matrix" 
                            ? "bg-cyber-green/10 border-cyber-green text-cyber-green font-bold shadow-[0_0_12px_rgba(0,255,157,0.15)]" 
                            : "bg-white/5 border-white/10 text-gray-400"
                        }`}
                      >
                        Matrix Green
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Interface Language</span>
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {["English", "العربية", "Español", "Français"].map((lang) => (
                        <button
                          key={lang}
                          onClick={() => setSelectedLang(lang)}
                          className={`px-3 py-1.5 rounded-lg border text-[10px] shrink-0 font-mono transition-all cursor-pointer ${
                            selectedLang === lang
                              ? "bg-cyber-blue/10 border-cyber-blue text-cyber-blue font-bold"
                              : "bg-white/5 border-white/10 text-gray-400"
                          }`}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Storage Manager */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => toggleAccordion("storage")}
                className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center space-x-3">
                  <HardDrive className="w-4.5 h-4.5 text-orange-400" />
                  <div>
                    <span className="text-xs font-semibold block text-gray-100">Data Usage & Storage Manager</span>
                    <span className="text-[10px] text-gray-500 font-mono">Detailed media and cache values</span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeAccordion === "storage" ? "rotate-180" : ""}`} />
              </button>

              {activeAccordion === "storage" && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-white/5 bg-cyber-dark/40 text-xs">
                  <div className="space-y-3.5 pt-2">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase">DISK STORAGE ANALYSIS</span>
                    
                    <div className="space-y-3">
                      {/* Photos Cache */}
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-semibold block text-gray-200">Photos & Images Cache</span>
                          <span className="text-[9px] text-gray-500">{photoSize} used</span>
                        </div>
                        <button
                          onClick={() => handlePurgeCache("photos")}
                          className="px-2 py-1 bg-cyber-red/10 border border-cyber-red/20 text-cyber-red text-[9px] rounded font-mono"
                        >
                          CLEAR
                        </button>
                      </div>

                      {/* Video Cache */}
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-semibold block text-gray-200">Video Clips Cache</span>
                          <span className="text-[9px] text-gray-500">{videoSize} used</span>
                        </div>
                        <button
                          onClick={() => handlePurgeCache("videos")}
                          className="px-2 py-1 bg-cyber-red/10 border border-cyber-red/20 text-cyber-red text-[9px] rounded font-mono"
                        >
                          CLEAR
                        </button>
                      </div>

                      {/* Documents Cache */}
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-semibold block text-gray-200">Secured Documents (PDFs)</span>
                          <span className="text-[9px] text-gray-500">{docSize} used</span>
                        </div>
                        <button
                          onClick={() => handlePurgeCache("docs")}
                          className="px-2 py-1 bg-cyber-red/10 border border-cyber-red/20 text-cyber-red text-[9px] rounded font-mono"
                        >
                          CLEAR
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setPhotoSize("0 MB");
                        setVideoSize("0 MB");
                        setDocSize("0 MB");
                        triggerToast("Wiped all offline decrypted logs & cache completely.");
                      }}
                      className="w-full py-2 bg-cyber-red/20 border border-cyber-red/30 text-cyber-red font-bold font-mono text-[10px] rounded-xl hover:bg-cyber-red hover:text-black transition-colors"
                    >
                      WIPE ALL ENCRYPTED FILE CACHE
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 6. Backup & Restore */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => toggleAccordion("backup")}
                className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center space-x-3">
                  <Cloud className="w-4.5 h-4.5 text-purple-400" />
                  <div>
                    <span className="text-xs font-semibold block text-gray-100">Secure Backup & Restore Keys</span>
                    <span className="text-[10px] text-gray-500 font-mono">Backup intervals: {backupInterval}</span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeAccordion === "backup" ? "rotate-180" : ""}`} />
              </button>

              {activeAccordion === "backup" && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-white/5 bg-cyber-dark/40 text-xs">
                  {/* Backup selector */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase">Auto Backup Frequency</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {["daily", "weekly", "monthly"].map((val) => (
                        <button
                          key={val}
                          onClick={() => setBackupInterval(val as any)}
                          className={`p-1.5 rounded-lg border text-[10px] capitalize transition-colors cursor-pointer ${
                            backupInterval === val
                              ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue font-bold"
                              : "bg-white/5 text-gray-400 border-transparent"
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Backup actions */}
                  <div className="space-y-2 border-t border-white/5 pt-3">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase">Cloud Backup Protocol</span>
                    
                    {backupProgress !== null ? (
                      <div className="space-y-1.5">
                        <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                          <div className="h-full bg-cyber-blue rounded-full transition-all duration-300" style={{ width: `${backupProgress}%` }} />
                        </div>
                        <span className="text-[9px] font-mono text-cyber-blue block text-right">{backupProgress}% UPLOADING...</span>
                      </div>
                    ) : (
                      <button
                        onClick={handleStartBackup}
                        className="w-full py-2 bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue font-bold font-mono text-[10px] rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>TRIGGER MANUAL SECURITY BACKUP</span>
                      </button>
                    )}
                  </div>

                  {/* Backup History */}
                  <div className="space-y-2 border-t border-white/5 pt-3">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase">Archived Backups history</span>
                    <div className="space-y-1.5">
                      {backupHistory.map((b) => (
                        <div key={b.id} className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                          <div className="text-left min-w-0">
                            <span className="text-[10px] font-bold text-gray-200 block truncate">{b.filename}</span>
                            <span className="text-[8px] font-mono text-gray-500 block uppercase mt-0.5">{b.size} • {b.timestamp}</span>
                          </div>
                          <button
                            onClick={() => handleRestoreBackup(b)}
                            className="p-1 px-2.5 rounded bg-cyber-green/10 border border-cyber-green/20 text-cyber-green text-[9px] font-mono font-bold"
                          >
                            RESTORE
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 7. Accessibility */}
            <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
              <button
                onClick={() => toggleAccordion("accessibility")}
                className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-white/5"
              >
                <div className="flex items-center space-x-3">
                  <Sliders className="w-4.5 h-4.5 text-teal-400" />
                  <div>
                    <span className="text-xs font-semibold block text-gray-100">Accessibility Preferences</span>
                    <span className="text-[10px] text-gray-500 font-mono">Contrast & text-to-speech tools</span>
                  </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${activeAccordion === "accessibility" ? "rotate-180" : ""}`} />
              </button>

              {activeAccordion === "accessibility" && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-white/5 bg-cyber-dark/40 text-xs">
                  {/* Color Blind Mode */}
                  <div className="space-y-1 pt-2">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase">Color Adjustment Profile</span>
                    <select
                      value={colorBlindMode}
                      onChange={(e) => { setColorBlindMode(e.target.value as any); triggerToast(`Applied accessibility color filter.`); }}
                      className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-2 text-white text-xs"
                    >
                      <option value="none">Normal (No filter)</option>
                      <option value="deuteranopia">Deuteranopia (Red-Green Weakness)</option>
                      <option value="protanopia">Protanopia (Red Weakness)</option>
                      <option value="tritanopia">Tritanopia (Blue-Yellow Weakness)</option>
                    </select>
                  </div>

                  {/* Text to Speech Voice pitch */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[9px] font-mono text-gray-500 uppercase">
                      <span>Tactical Screen Reader Pitch</span>
                      <span className="text-white font-bold">{screenReaderPitch}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={screenReaderPitch}
                      onChange={(e) => setScreenReaderPitch(parseFloat(e.target.value))}
                      className="w-full accent-cyber-blue h-1 rounded"
                    />
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Profile Setup Modal Editor Sheet */}
      <AnimatePresence>
        {showProfileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-cyber-dark border border-white/10 rounded-[32px] w-full max-w-sm overflow-hidden shadow-2xl relative"
            >
              {/* Cover Photo */}
              <div className="h-24 w-full relative bg-gray-800">
                <img src={profile.cover} className="w-full h-full object-cover opacity-60" />
                <button 
                  onClick={() => triggerToast("Loading custom Cover file stream...")}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 border border-white/10 text-white hover:bg-black"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Avatar position */}
              <div className="px-5 -mt-8 relative flex items-end justify-between">
                <div className="relative">
                  <img src={profile.avatar} className="w-16 h-16 rounded-full border-4 border-cyber-dark object-cover" />
                  <button 
                    onClick={() => triggerToast("Loading custom avatar photo...")}
                    className="absolute bottom-0 right-0 p-1.5 bg-cyber-blue rounded-full text-black"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                </div>
                <button 
                  onClick={() => setShowProfileModal(false)}
                  className="p-1 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 mb-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Editable Fields */}
              <div className="p-5 space-y-4 text-xs text-left">
                <div>
                  <label className="text-[9px] font-mono text-gray-500 block uppercase mb-1">Display Name</label>
                  <input
                    type="text"
                    value={profile.displayName}
                    onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono text-gray-500 block uppercase mb-1">Username Signature</label>
                  <input
                    type="text"
                    value={profile.username}
                    onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono text-gray-500 block uppercase mb-1">About Info</label>
                  <input
                    type="text"
                    value={profile.about}
                    onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-mono text-gray-500 block uppercase mb-1">Phone</label>
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      className="w-full bg-cyber-black border border-white/10 rounded-xl px-2.5 py-1.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-mono text-gray-500 block uppercase mb-1">E-mail</label>
                    <input
                      type="text"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="w-full bg-cyber-black border border-white/10 rounded-xl px-2.5 py-1.5 text-white font-mono"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    triggerToast("✓ Securing profile signature parameters successfully saved.");
                  }}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-tr from-cyber-blue to-cyber-green text-black font-bold text-center text-xs"
                >
                  SAVE PROFILE CHANGES
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contacts Management Modal */}
      <AnimatePresence>
        {showContactsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-cyber-dark border border-white/10 rounded-[32px] w-full max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[500px]"
            >
              {/* Header */}
              <div className="p-4 border-b border-white/5 flex items-center justify-between bg-cyber-black">
                <span className="text-xs font-bold text-white flex items-center space-x-2">
                  <UserPlus className="w-4 h-4 text-cyber-blue" />
                  <span>Contact registry list</span>
                </span>
                <button onClick={() => setShowContactsModal(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search */}
              <div className="p-3 border-b border-white/5 bg-cyber-dark">
                <input
                  type="text"
                  placeholder="Search device contacts list..."
                  value={contactsSearch}
                  onChange={(e) => setContactsSearch(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                />
              </div>

              {/* Contacts list */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
                {contactList
                  .filter(c => c.name.toLowerCase().includes(contactsSearch.toLowerCase()))
                  .map((c) => (
                    <div key={c.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between hover:border-white/10">
                      <div className="text-left min-w-0 mr-2">
                        <span className="font-bold text-gray-200 block truncate">{c.name}</span>
                        <span className="text-[9px] font-mono text-gray-500 block mt-0.5">{c.phone}</span>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        {/* Favorite */}
                        <button
                          onClick={() => toggleFavorite(c.id)}
                          className={`p-1.5 rounded-lg border ${
                            c.isFavorite 
                              ? "bg-yellow-500/15 border-yellow-500/30 text-yellow-500" 
                              : "bg-white/5 border-transparent text-gray-500 hover:text-gray-200"
                          }`}
                          title="Favorite Contact Toggle"
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                        </button>

                        {/* Block */}
                        <button
                          onClick={() => toggleBlock(c.id)}
                          className={`p-1.5 rounded-lg border ${
                            c.isBlocked 
                              ? "bg-red-500/15 border-red-500/30 text-red-500" 
                              : "bg-white/5 border-transparent text-gray-500 hover:text-red-400"
                          }`}
                          title="Block Contact Toggle"
                        >
                          <UserX className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>

              {/* Bottom Invite */}
              <div className="p-3 border-t border-white/5 bg-cyber-black flex space-x-2">
                <button
                  onClick={handleInviteFriend}
                  className="flex-1 py-2.5 rounded-xl bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue text-xs font-bold"
                >
                  INVITE FRIENDS
                </button>
                <button
                  onClick={() => { setShowContactsModal(false); setShowQRScanner(true); }}
                  className="px-4 py-2.5 rounded-xl bg-cyber-green/10 border border-cyber-green/20 text-cyber-green text-xs font-bold"
                >
                  SCAN QR
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Code Viewer & Scanner simulator modal */}
      <AnimatePresence>
        {showQRScanner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-cyber-dark border border-white/10 rounded-[32px] w-full max-w-sm p-6 shadow-2xl relative text-center"
            >
              <button 
                onClick={() => { setShowQRScanner(false); setQrScanResult(null); }}
                className="absolute top-4 right-4 p-1 rounded-full hover:bg-white/5 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-extrabold text-white mb-1.5 uppercase tracking-wide">Secure QR Scanner</h3>
              <p className="text-[10px] text-gray-400 mb-5 leading-normal">
                Scan friends' E2E public key QR codes or share your E2E secure hash payload code.
              </p>

              {/* QR Code card */}
              <div className="p-4 bg-white rounded-3xl w-44 h-44 mx-auto flex items-center justify-center border border-white/10 shadow-lg relative overflow-hidden mb-6">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,240,255,0.06)_0%,transparent_70%)]" />
                {/* Visual mock QR matrix */}
                <div className="w-36 h-36 border-4 border-black p-2 flex flex-col justify-between">
                  <div className="flex justify-between">
                    <div className="w-10 h-10 border-4 border-black bg-black" />
                    <div className="w-10 h-10 border-4 border-black bg-black" />
                  </div>
                  <div className="flex justify-center flex-wrap gap-0.5 px-3 py-1 font-mono text-[6px] text-black">
                    <span>E2E_KEYPAIR_0x992BFF221C</span>
                  </div>
                  <div className="flex justify-between">
                    <div className="w-10 h-10 border-4 border-black bg-black" />
                    <div className="w-10 h-10 bg-black flex items-center justify-center text-[10px] text-white">✓</div>
                  </div>
                </div>
              </div>

              {/* simulated result input */}
              {qrScanResult ? (
                <div className="p-3 bg-cyber-black border border-cyber-green/20 rounded-xl mb-4 text-left">
                  <span className="text-[8px] font-mono text-cyber-green uppercase tracking-wider block">SCANNED PUBLIC KEY CHECKSUM</span>
                  <span className="text-xs font-mono font-bold text-gray-200 mt-0.5 block truncate">{qrScanResult}</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    const mockKeys = [
                      "E2E_KEY_USER_0xAA11BB99CCEE88DD_VERIFIED",
                      "E2E_KEY_USER_0xBB22CC33FFEE44BB_VERIFIED",
                      "E2E_KEY_USER_0xDD44FF55CCEE11AA_VERIFIED"
                    ];
                    const randomKey = mockKeys[Math.floor(Math.random() * mockKeys.length)];
                    setQrScanResult(randomKey);
                    triggerToast("✓ E2E handshake checksum decrypted successfully!");
                  }}
                  className="w-full py-2.5 bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue text-xs font-bold font-mono rounded-xl mb-4 cursor-pointer"
                >
                  SIMULATE CAMERA DECODE HANDSHAKE
                </button>
              )}

              <p className="text-[9px] text-gray-500 font-mono">
                Your E2E Cryptographic Public Hash:<br />
                {profile.displayName.toLowerCase().replace(" ", "_")}-pk-922ff11a-2026
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Restore Backup Decryption key prompt modal */}
      <AnimatePresence>
        {showRestoreModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-cyber-dark border border-white/10 rounded-[32px] p-5 w-full max-w-xs space-y-4 shadow-2xl text-center"
            >
              <h3 className="text-sm font-bold text-cyber-blue uppercase tracking-wide">Decrypt Database Backup</h3>
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Please input your 16-character escrow decryption key generated inside settings to recover local message databases.
              </p>

              <input
                type="text"
                placeholder="XXXX-XXXX-XXXX-XXXX"
                value={decryptionKeyInput}
                onChange={(e) => setDecryptionKeyInput(e.target.value.toUpperCase())}
                className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-2 text-center text-sm font-bold text-cyber-green font-mono tracking-widest uppercase focus:outline-none focus:border-cyber-blue"
              />

              <div className="flex space-x-2">
                <button
                  onClick={() => setShowRestoreModal(false)}
                  className="flex-1 py-2 text-xs bg-white/5 hover:bg-white/10 text-gray-400 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRestore}
                  className="flex-1 py-2 text-xs bg-gradient-to-tr from-cyber-blue to-cyber-green text-black font-bold rounded-xl"
                >
                  RESTORE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
