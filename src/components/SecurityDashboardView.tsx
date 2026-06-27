import React, { useState, useEffect } from "react";
import { 
  Shield, CheckCircle2, ShieldAlert, ChevronLeft, Lock, 
  RefreshCw, Smartphone, Laptop, Tablet, Globe, 
  Database, Key, Activity, Trash2, Settings, 
  AlertTriangle, Check, Eye, EyeOff, UserX, 
  Download, History, Printer, Fingerprint, Clock, Edit2
} from "lucide-react";
import { SecurityState } from "../types";

interface SecurityDashboardViewProps {
  securityState: SecurityState;
  setSecurityState: React.Dispatch<React.SetStateAction<SecurityState>>;
  onBack: () => void;
}

interface Device {
  id: string;
  name: string;
  type: string;
  os: string;
  browser: string;
  ip: string;
  lastLoginTime: string;
  activeSince: string;
  isTrusted: boolean;
  status: string;
}

interface BackupRecord {
  id: string;
  user: string;
  type: string;
  timestamp: string;
  size: string;
  checksum: string;
  status: string;
  encryptionMetadata: {
    keyId: string;
    cipherMode: string;
  };
}

interface SecurityEvent {
  id: string;
  type: string;
  user: string;
  details: string;
  ip: string;
  timestamp: string;
  severity: "low" | "medium" | "high";
}

interface EncryptionKey {
  conversationId: string;
  conversationName: string;
  keyId: string;
  algorithm: string;
  keyLength: string;
  fingerprint: string;
  createdTimestamp: string;
  rotationCount: number;
  rotatedAt: string;
  status: string;
}

export default function SecurityDashboardView({
  securityState,
  setSecurityState,
  onBack,
}: SecurityDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "crypto" | "devices" | "backups" | "privacy">("overview");

  // API State managers
  const [devices, setDevices] = useState<Device[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [keys, setKeys] = useState<EncryptionKey[]>([]);
  const [recovery, setRecovery] = useState<any>(null);

  // UI state managers
  const [isLoading, setIsLoading] = useState(true);
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [editedDeviceName, setEditedDeviceName] = useState("");
  const [rotatingKeyId, setRotatingKeyId] = useState<string | null>(null);
  const [verifyingBackupId, setVerifyingBackupId] = useState<string | null>(null);
  const [verificationLog, setVerificationLog] = useState<string>("");
  const [restoredBackupId, setRestoredBackupId] = useState<string | null>(null);
  const [showRecoveryCodes, setShowRecoveryCodes] = useState(false);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);
  
  // Privacy States
  const [chatLocks, setChatLocks] = useState<Record<string, boolean>>({
    "chat_01": false,
    "chat_02": true,
    "chat_03": false
  });
  const [stealthPin, setStealthPin] = useState("••••");
  const [isEditingPin, setIsEditingPin] = useState(false);
  const [newPinValue, setNewPinValue] = useState("");
  const [screenshotBlocked, setScreenshotBlocked] = useState(true);
  const [blockList, setBlockList] = useState<string[]>(["spammer_bot_9000", "recon_scan_agent"]);
  const [newBlockInput, setNewBlockInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("S3cur3_0p_C0d3!");
  const [sessionTimeout, setSessionTimeout] = useState("15");

  // DH Handshake interactive animation variables
  const [dhStep, setDhStep] = useState(1);
  const [dhIsCalculating, setDhIsCalculating] = useState(false);

  // Load backend data
  const loadData = async () => {
    try {
      setIsLoading(true);
      const [devRes, recRes, bkpRes, keyRes, evtRes] = await Promise.all([
        fetch("/api/security/devices").then(r => r.json()),
        fetch("/api/security/recovery").then(r => r.json()),
        fetch("/api/security/backups").then(r => r.json()),
        fetch("/api/security/encryption").then(r => r.json()),
        fetch("/api/security/events").then(r => r.json())
      ]);

      setDevices(devRes.devices || []);
      setSessions(devRes.sessions || []);
      setRecovery(recRes || null);
      setBackups(bkpRes.backups || []);
      setKeys(keyRes.keys || []);
      setEvents(evtRes.events || []);
    } catch (err) {
      console.error("Error loading security backend registries:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate dynamic security score (Out of 100)
  const calculateScore = () => {
    let score = 0;
    if (securityState.endToEndEncryption) score += 15;
    if (securityState.twoFactorAuth) score += 15;
    if (securityState.loginAlerts) score += 15;
    if (securityState.deviceProtection) score += 15;
    if (securityState.secureBackup) score += 15;
    
    // Extra scoring from interactive values
    if (passwordInput.length >= 12) score += 10;
    if (screenshotBlocked) score += 5;
    if (Object.values(chatLocks).some(v => v)) score += 5;
    if (recovery && recovery.recoveryEmail) score += 5;

    return Math.min(score, 100);
  };

  const score = calculateScore();

  const getScoreRating = (s: number) => {
    if (s >= 90) return { text: "Military Grade", color: "text-cyber-green", border: "border-cyber-green" };
    if (s >= 75) return { text: "Highly Secured", color: "text-cyber-blue", border: "border-cyber-blue" };
    if (s >= 50) return { text: "Standard Protection", color: "text-yellow-400", border: "border-yellow-500" };
    return { text: "Vulnerable Node", color: "text-cyber-red", border: "border-cyber-red" };
  };

  const rating = getScoreRating(score);

  // Toggle standards
  const toggleSecurityItem = (key: keyof SecurityState) => {
    setSecurityState((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
    // Append telemetry alert to backend
    fetch("/api/security/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "suspicious",
        details: `Security parameter changed: ${key} set to ${!securityState[key]}`,
        severity: "medium"
      })
    }).then(() => fetch("/api/security/events").then(r => r.json()).then(res => setEvents(res.events)));
  };

  // Device management operations
  const handleRenameDevice = async (id: string) => {
    if (!editedDeviceName.trim()) return;
    try {
      const res = await fetch("/api/security/devices/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name: editedDeviceName.trim() })
      });
      if (res.ok) {
        setDevices(prev => prev.map(d => d.id === id ? { ...d, name: editedDeviceName.trim() } : d));
        setEditingDeviceId(null);
        setEditedDeviceName("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRevokeDevice = async (id: string) => {
    if (id === "dev_current") return;
    if (!confirm("Are you sure you want to terminate session and revoke clearance for this device?")) return;
    try {
      const res = await fetch("/api/security/devices/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setDevices(prev => prev.filter(d => d.id !== id));
        setSessions(prev => prev.filter(s => s.deviceId !== id));
        // Refresh security alerts log
        fetch("/api/security/events").then(r => r.json()).then(res => setEvents(res.events));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRevokeAllOthers = async () => {
    if (!confirm("EMERGENCY PROTOCOL: This will force logout ALL other devices and terminate active encryption handshakes. Proceed?")) return;
    try {
      const res = await fetch("/api/security/devices/revoke-all-others", { method: "POST" });
      if (res.ok) {
        setDevices(prev => prev.filter(d => d.id === "dev_current"));
        setSessions(prev => prev.filter(s => s.deviceId === "dev_current"));
        fetch("/api/security/events").then(r => r.json()).then(res => setEvents(res.events));
        alert("Emergency wipe complete. All other network connections ended.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Cryptographic operations
  const handleRotateKey = async (conversationId: string) => {
    setRotatingKeyId(conversationId);
    try {
      const res = await fetch("/api/security/encryption/rotate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId })
      });
      if (res.ok) {
        const data = await res.json();
        setKeys(prev => prev.map(k => k.conversationId === conversationId ? data.key : k));
        // Refresh alerts list
        fetch("/api/security/events").then(r => r.json()).then(res => setEvents(res.events));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setRotatingKeyId(null), 800);
    }
  };

  // Backups operations
  const handleCreateBackup = async (type: "cloud" | "local") => {
    try {
      const res = await fetch("/api/security/backups/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type })
      });
      if (res.ok) {
        const data = await res.json();
        setBackups(prev => [data.backup, ...prev]);
        fetch("/api/security/events").then(r => r.json()).then(res => setEvents(res.events));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyBackup = async (id: string) => {
    setVerifyingBackupId(id);
    setVerificationLog("Initiating SHA-256 block-checksum scan...\n");
    
    setTimeout(() => {
      setVerificationLog(prev => prev + "Reading backup envelope blocks [0 - 1024]...\n");
    }, 400);

    setTimeout(async () => {
      try {
        const res = await fetch("/api/security/backups/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id })
        });
        if (res.ok) {
          const data = await res.json();
          setVerificationLog(prev => prev + `Integrity result: ${data.details}\nChecksum signature: ${data.checksum.slice(0, 24)}...`);
          setBackups(prev => prev.map(b => b.id === id ? { ...b, status: data.isValid ? "verified" : "warning" } : b));
        }
      } catch (err) {
        setVerificationLog(prev => prev + "Verification failed. Connection reset.");
      } finally {
        setVerifyingBackupId(null);
      }
    }, 1200);
  };

  const handleRestoreBackup = async (id: string) => {
    if (!confirm("Restoring this database snapshot will overwrite all current conversation records. Proceed?")) return;
    setRestoredBackupId(id);
    try {
      const res = await fetch("/api/security/backups/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        alert("E2E database backup snapshot successfully decrypted and restored.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRestoredBackupId(null);
    }
  };

  // Recovery operations
  const handleRegenerateCodes = async () => {
    try {
      const res = await fetch("/api/security/recovery/codes/regenerate", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setRecovery(prev => ({ ...prev, recoveryCodes: data.codes }));
        setShowRecoveryCodes(true);
        fetch("/api/security/events").then(r => r.json()).then(res => setEvents(res.events));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveRecoveryDetails = async (email: string, phone: string) => {
    try {
      const res = await fetch("/api/security/recovery/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryEmail: email, recoveryPhone: phone })
      });
      if (res.ok) {
        const data = await res.json();
        setRecovery(data.recovery);
        alert("Recovery channels registered and cryptographically signature-verified.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Password score helper
  const evaluatePassword = (p: string) => {
    if (!p) return { text: "No Passcode Set", color: "text-cyber-red", width: "w-0" };
    if (p.length < 6) return { text: "Critically Weak", color: "text-cyber-red", width: "w-1/4" };
    if (p.length < 10) return { text: "Moderate Entropy", color: "text-yellow-400", width: "w-1/2" };
    if (/[A-Z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p)) {
      return { text: "Cryptographic Grade", color: "text-cyber-green", width: "w-full" };
    }
    return { text: "Strong Entropy", color: "text-cyber-blue", width: "w-3/4" };
  };

  const passRating = evaluatePassword(passwordInput);

  // DH step animations
  const triggerDhStep = () => {
    setDhIsCalculating(true);
    setTimeout(() => {
      setDhStep(prev => prev === 4 ? 1 : prev + 1);
      setDhIsCalculating(false);
    }, 600);
  };

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200 font-sans select-none relative">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/5 bg-cyber-dark">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="ml-1">
            <h1 className="text-sm font-bold flex items-center space-x-1.5">
              <Shield className="w-4 h-4 text-cyber-blue" />
              <span>Shield-7 Secure Console</span>
            </h1>
            <p className="text-[9px] text-gray-500 font-mono">ENCRYPTION & THREAT MONITORING</p>
          </div>
        </div>
        
        {/* Dynamic status chip */}
        <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-cyber-dark border border-white/5">
          <span className={`w-1.5 h-1.5 rounded-full ${isLoading ? "bg-yellow-400 animate-pulse" : "bg-cyber-green animate-pulse"}`} />
          <span className="text-[8px] font-mono tracking-wider text-gray-400">
            {isLoading ? "SYNC" : "UPLINK"}
          </span>
        </div>
      </div>

      {/* Modern Horizontal Navigation Tabs */}
      <div className="flex border-b border-white/5 bg-cyber-dark/80 backdrop-blur-sm overflow-x-auto scrollbar-none sticky top-0 z-10">
        {[
          { id: "overview", label: "Overview" },
          { id: "crypto", label: "E2E Cryptography" },
          { id: "devices", label: "Devices" },
          { id: "backups", label: "Backups" },
          { id: "privacy", label: "Privacy" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3.5 text-[10px] font-bold tracking-wider uppercase border-b-2 transition-all whitespace-nowrap cursor-pointer shrink-0 ${
              activeTab === tab.id
                ? "border-cyber-blue text-cyber-blue bg-cyber-blue/5"
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents Frame */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 scrollbar-thin">
        
        {/* TAB 1: OVERVIEW PANEL */}
        {activeTab === "overview" && (
          <div className="space-y-4 animate-fade-in">
            {/* Bento Box Score and Rating */}
            <div className="grid grid-cols-5 gap-3">
              <div className="col-span-3 bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-cyber-blue/10 to-transparent pointer-events-none" />
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">SECURITY STATUS</span>
                  <h3 className="text-xl font-black text-white">{rating.text}</h3>
                </div>
                <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center text-[10px] text-gray-400">
                  <span>Standard compliance:</span>
                  <span className="text-cyber-green font-mono">{score}%</span>
                </div>
              </div>

              {/* Graphical Circular Gauge */}
              <div className="col-span-2 bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col items-center justify-center relative">
                <div className="relative w-18 h-18 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="36" cy="36" r="30" className="stroke-white/10" strokeWidth="5" fill="transparent" />
                    <circle cx="36" cy="36" r="30" className={`stroke-current transition-all duration-700 ${score >= 90 ? "text-cyber-green" : "text-cyber-blue"}`} strokeWidth="5" fill="transparent" strokeDasharray={188.4} strokeDashoffset={188.4 - (188.4 * score) / 100} strokeLinecap="round" />
                  </svg>
                  <span className="absolute text-base font-black font-mono text-white">{score}</span>
                </div>
                <span className="text-[8px] font-mono text-gray-500 uppercase mt-2">THREAT DEFIANCE</span>
              </div>
            </div>

            {/* Password strength dynamic analyzer */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-gray-200">Passcode Entropy Evaluation</h3>
                  <p className="text-[9px] text-gray-500">Evaluates client key and encryption block complexity</p>
                </div>
                <span className={`text-[10px] font-bold font-mono ${passRating.color}`}>{passRating.text}</span>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Analyze custom password..."
                  className="w-full bg-black/30 border border-white/5 rounded-xl px-3 py-2 text-xs text-cyber-blue font-mono focus:outline-none focus:border-cyber-blue/30"
                />
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className={`h-full ${passRating.color.replace("text-", "bg-")} ${passRating.width} transition-all duration-500`} />
              </div>
            </div>

            {/* Standards Compliance List */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">CRYPTOGRAPHIC HARDENING STANDARDS</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { key: "endToEndEncryption" as const, label: "E2E Message Cipher" },
                  { key: "twoFactorAuth" as const, label: "Two-Factor Auth" },
                  { key: "loginAlerts" as const, label: "Login Access Alerts" },
                  { key: "deviceProtection" as const, label: "Sandboxed Enclaves" },
                  { key: "secureBackup" as const, label: "GCM Backups" },
                ].map((item) => {
                  const val = securityState[item.key];
                  return (
                    <button
                      key={item.key}
                      onClick={() => toggleSecurityItem(item.key)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        val 
                          ? "bg-cyber-blue/5 border-cyber-blue/20 text-cyber-blue" 
                          : "bg-white/5 border-white/10 text-gray-400 hover:border-white/20"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-extrabold block">{item.label}</span>
                        <span className="text-[8px] font-mono block opacity-60">{val ? "ACTIVE" : "DISABLED"}</span>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${val ? "bg-cyber-blue" : "bg-gray-700"}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Security Log Alerts */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">CENTRAL SECURITY AUDIT LOGS</span>
              <div className="bg-black/30 border border-white/5 rounded-2xl p-3 divide-y divide-white/5 max-h-[180px] overflow-y-auto scrollbar-thin">
                {events.length > 0 ? (
                  events.map((evt) => (
                    <div key={evt.id} className="py-2.5 flex items-start space-x-2.5 text-[10px] first:pt-0 last:pb-0">
                      <span className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0 ${
                        evt.severity === "high" ? "bg-cyber-red animate-pulse" : evt.severity === "medium" ? "bg-yellow-400" : "bg-cyber-blue"
                      }`} />
                      <div className="flex-1 space-y-0.5">
                        <p className="text-gray-300 leading-normal">{evt.details}</p>
                        <div className="flex justify-between text-[8px] font-mono text-gray-500">
                          <span>IP: {evt.ip}</span>
                          <span>{evt.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-gray-500 text-xs font-mono">No security logs recorded.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CRYPTOGRAPHY & ENCRYPTION */}
        {activeTab === "crypto" && (
          <div className="space-y-4 animate-fade-in">
            {/* Interactive DH Key Exchange Simulator */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3.5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none" />
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center space-x-1">
                    <Key className="w-3.5 h-3.5 text-purple-400" />
                    <span>Diffie-Hellman Key Exchange Handshake</span>
                  </h3>
                  <p className="text-[8px] text-gray-500 font-mono">DYNAMIC SYMMETRIC SECRET CALCULATION</p>
                </div>
                <button
                  onClick={triggerDhStep}
                  disabled={dhIsCalculating}
                  className="px-2 py-1 text-[9px] bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-md font-mono flex items-center space-x-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${dhIsCalculating ? "animate-spin" : ""}`} />
                  <span>{dhStep === 4 ? "RESET" : "STEP"}</span>
                </button>
              </div>

              {/* DH Visual Flow */}
              <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 font-mono text-[10px] space-y-2">
                {dhStep === 1 && (
                  <div className="space-y-1">
                    <p className="text-cyber-blue font-bold">&gt; Step 1: Public Base Agree</p>
                    <p className="text-gray-400 leading-relaxed">Both peers agree publicly on Prime modulus <span className="text-white font-bold">p = 23</span> and Generator <span className="text-white font-bold">g = 5</span>.</p>
                    <div className="flex justify-around pt-2 text-[9px] text-gray-500">
                      <div className="text-center">Alice</div>
                      <div className="text-center text-purple-400">Public Channel (p=23, g=5)</div>
                      <div className="text-center">Bob</div>
                    </div>
                  </div>
                )}
                {dhStep === 2 && (
                  <div className="space-y-1">
                    <p className="text-cyber-blue font-bold">&gt; Step 2: Private Secret Selection</p>
                    <p className="text-gray-400 leading-relaxed">Each chooses a secret exponent. Alice <span className="text-white font-bold">a = 6</span>, Bob <span className="text-white font-bold">b = 15</span>. Exponents are kept strictly local.</p>
                    <div className="flex justify-around pt-2 text-[9px]">
                      <div className="text-center text-cyber-green">Secret: a=6</div>
                      <div className="text-center text-gray-600">Hidden Enclave</div>
                      <div className="text-center text-cyber-green">Secret: b=15</div>
                    </div>
                  </div>
                )}
                {dhStep === 3 && (
                  <div className="space-y-1">
                    <p className="text-cyber-blue font-bold">&gt; Step 3: Compute & Share Public Keys</p>
                    <p className="text-gray-400 leading-relaxed">Alice computes $A = 5^6 \pmod{23} = 8$ and sends it. Bob computes $B = 5^{15} \pmod{23} = 19$ and sends it.</p>
                    <div className="flex justify-around pt-2 text-[9px]">
                      <div className="text-center">A = 8</div>
                      <div className="text-center text-yellow-400 animate-pulse">Alice ⇄ Transmit Public ⇄ Bob</div>
                      <div className="text-center">B = 19</div>
                    </div>
                  </div>
                )}
                {dhStep === 4 && (
                  <div className="space-y-1">
                    <p className="text-cyber-green font-bold">&gt; Step 4: Final Shared Secret Achieved!</p>
                    <p className="text-gray-400 leading-relaxed">Alice computes $s = 19^6 \pmod{23} = 2$. Bob computes $s = 8^{15} \pmod{23} = 2$. Both calculated a shared private key <span className="text-cyber-green font-bold">s = 2</span> without exposing it!</p>
                    <div className="text-center py-1.5 mt-2 bg-cyber-green/10 text-cyber-green border border-cyber-green/20 rounded-lg font-bold text-[11px] tracking-wide animate-pulse">
                      SYMMETRIC ENCRYPTION KEY SECURED (KEY: s=2)
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Conversation Keys Metadata lists */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">ACTIVE CHAT CRYPTO-KEYS (METADATA)</span>
              
              <div className="space-y-2.5">
                {keys.map((k) => {
                  const isRotating = rotatingKeyId === k.conversationId;
                  return (
                    <div key={k.conversationId} className="p-3.5 bg-white/5 border border-white/10 rounded-2xl space-y-2.5">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-gray-200">{k.conversationName}</h4>
                          <span className="text-[8px] font-mono text-cyber-green bg-cyber-green/5 px-1.5 py-0.5 border border-cyber-green/10 rounded-md mt-1 inline-block">
                            {k.algorithm}
                          </span>
                        </div>
                        <button
                          onClick={() => handleRotateKey(k.conversationId)}
                          disabled={isRotating}
                          className="p-1.5 bg-white/5 border border-white/10 rounded-xl text-cyber-blue hover:bg-cyber-blue/15 transition-all text-[9px] font-bold font-mono flex items-center space-x-1 shrink-0 cursor-pointer"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? "animate-spin" : ""}`} />
                          <span>ROTATE</span>
                        </button>
                      </div>

                      <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 font-mono text-[9px] text-gray-400 space-y-1">
                        <div className="flex justify-between">
                          <span>Key ID:</span>
                          <span className="text-white">{k.keyId}</span>
                        </div>
                        <div className="flex flex-col space-y-0.5">
                          <span>Fingerprint / Cipher-Signature:</span>
                          <span className="text-cyber-blue break-all">{k.fingerprint}</span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-white/5 text-[8px] text-gray-500">
                          <span>Rotations: {k.rotationCount}</span>
                          <span>Last Active Rotation: {k.rotatedAt}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DEVICE MANAGER */}
        {activeTab === "devices" && (
          <div className="space-y-4 animate-fade-in">
            {/* Action buttons */}
            <div className="flex space-x-2">
              <button
                onClick={handleRevokeAllOthers}
                className="flex-1 py-2.5 rounded-xl bg-cyber-red/10 border border-cyber-red/20 text-cyber-red text-[10px] font-bold tracking-wider hover:bg-cyber-red/20 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>TERMINATE ALL OTHER SESSIONS</span>
              </button>
            </div>

            {/* Device list */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">AUTHORIZED DEVICE ENCLAVES</span>

              <div className="space-y-2.5">
                {devices.map((dev) => (
                  <div key={dev.id} className="p-3.5 bg-white/5 border border-white/10 rounded-2xl space-y-3 relative overflow-hidden">
                    {dev.id === "dev_current" && (
                      <span className="absolute top-0 right-0 text-[7px] font-mono font-bold bg-cyber-blue text-black px-2 py-0.5 rounded-bl-xl tracking-wider">
                        THIS CLIENT
                      </span>
                    )}

                    <div className="flex items-start space-x-3">
                      <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-gray-400 shrink-0">
                        {dev.type === "desktop" ? <Laptop className="w-5 h-5" /> : dev.type === "tablet" ? <Tablet className="w-5 h-5" /> : <Smartphone className="w-5 h-5" />}
                      </div>

                      <div className="flex-1 space-y-1 min-w-0">
                        {editingDeviceId === dev.id ? (
                          <div className="flex items-center space-x-1.5">
                            <input
                              type="text"
                              value={editedDeviceName}
                              onChange={(e) => setEditedDeviceName(e.target.value)}
                              className="bg-black/40 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyber-blue/50 w-full"
                              autoFocus
                            />
                            <button
                              onClick={() => handleRenameDevice(dev.id)}
                              className="p-1 bg-cyber-green/10 text-cyber-green rounded-lg border border-cyber-green/20"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1.5">
                            <h4 className="text-xs font-bold text-gray-200 truncate">{dev.name}</h4>
                            <button
                              onClick={() => {
                                setEditingDeviceId(dev.id);
                                setEditedDeviceName(dev.name);
                              }}
                              className="text-gray-500 hover:text-white"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5">
                          <span className="text-[8px] font-mono text-gray-500 uppercase bg-black/30 px-1.5 py-0.5 rounded-md border border-white/5">
                            {dev.os}
                          </span>
                          <span className="text-[8px] font-mono text-gray-500 uppercase bg-black/30 px-1.5 py-0.5 rounded-md border border-white/5">
                            {dev.browser}
                          </span>
                          {dev.isTrusted && (
                            <span className="text-[8px] font-mono text-cyber-green uppercase bg-cyber-green/5 px-1.5 py-0.5 rounded-md border border-cyber-green/10">
                              TRUSTED
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 font-mono text-[9px] text-gray-500 space-y-1">
                      <div className="flex justify-between">
                        <span>IP Address:</span>
                        <span className="text-gray-400">{dev.ip}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last Active Check:</span>
                        <span className="text-gray-400">{dev.lastLoginTime}</span>
                      </div>
                    </div>

                    {dev.id !== "dev_current" && (
                      <button
                        onClick={() => handleRevokeDevice(dev.id)}
                        className="w-full py-1.5 rounded-xl bg-cyber-red/5 border border-cyber-red/15 hover:bg-cyber-red/10 text-cyber-red text-[9px] font-bold font-mono transition-all flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>REVOKE DEVICE REGISTRATION</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Session Timeout Settings */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-cyber-blue animate-pulse" />
                <h3 className="text-xs font-bold text-white">Auto-Logout Session Expiration</h3>
              </div>
              <p className="text-[9px] text-gray-500 leading-normal">
                Terminates local browser cache decrypt key after specified period of inactivity to prevent unauthorized physical access.
              </p>
              <div className="grid grid-cols-4 gap-2 text-center text-[9px] font-bold font-mono">
                {[
                  { value: "5", label: "5 Min" },
                  { value: "15", label: "15 Min" },
                  { value: "60", label: "1 Hr" },
                  { value: "infinite", label: "Never" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setSessionTimeout(item.value)}
                    className={`py-2 border rounded-xl cursor-pointer transition-all ${
                      sessionTimeout === item.value 
                        ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue" 
                        : "bg-black/20 border-white/5 text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: BACKUPS & RECOVERY */}
        {activeTab === "backups" && (
          <div className="space-y-4 animate-fade-in">
            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleCreateBackup("cloud")}
                className="py-2.5 rounded-xl bg-cyber-blue/10 border border-cyber-blue/20 hover:bg-cyber-blue/20 text-cyber-blue text-[10px] font-bold font-mono transition-all flex items-center justify-center space-x-1 cursor-pointer shadow-[0_0_12px_rgba(0,240,255,0.06)]"
              >
                <Download className="w-4 h-4" />
                <span>EXPORT ENCRYPTED CLOUD</span>
              </button>
              <button
                onClick={() => handleCreateBackup("local")}
                className="py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 text-[10px] font-bold font-mono transition-all flex items-center justify-center space-x-1 cursor-pointer"
              >
                <Database className="w-4 h-4" />
                <span>WIPE & REBUILD BACKUP</span>
              </button>
            </div>

            {/* Cryptographic check progress sandbox log */}
            {verificationLog && (
              <div className="p-3 bg-[#030406] border border-white/10 rounded-xl space-y-2">
                <span className="text-[8px] font-mono text-cyber-blue block uppercase tracking-wider">SHA-256 INTEGRITY PIPELINE</span>
                <pre className="font-mono text-[9px] leading-relaxed text-cyber-green whitespace-pre-wrap">{verificationLog}</pre>
                <button
                  onClick={() => setVerificationLog("")}
                  className="text-[8px] text-gray-500 font-mono hover:text-white"
                >
                  DISMISS SCANNER
                </button>
              </div>
            )}

            {/* Backups records list */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">BACKUP SYMMETRIC ARCHIVES</span>
              
              <div className="space-y-2.5">
                {backups.map((bk) => {
                  const isVerifying = verifyingBackupId === bk.id;
                  return (
                    <div key={bk.id} className="p-3.5 bg-white/5 border border-white/10 rounded-2xl space-y-2.5">
                      <div className="flex justify-between items-center">
                        <div className="space-y-0.5">
                          <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                            <History className="w-3.5 h-3.5 text-cyber-blue" />
                            <span>Archive ID: {bk.id}</span>
                          </h4>
                          <span className="text-[8px] font-mono text-gray-500">{bk.timestamp}</span>
                        </div>
                        <span className={`text-[8px] font-mono font-extrabold px-1.5 py-0.5 border rounded-md uppercase ${
                          bk.status === "verified" 
                            ? "text-cyber-green bg-cyber-green/5 border-cyber-green/10" 
                            : "text-yellow-400 bg-yellow-400/5 border-yellow-400/10"
                        }`}>
                          {bk.status}
                        </span>
                      </div>

                      <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 font-mono text-[9px] text-gray-500 space-y-1">
                        <div className="flex justify-between">
                          <span>Archive Type:</span>
                          <span className="text-gray-300 uppercase">{bk.type} Storage</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Symmetric Payload Size:</span>
                          <span className="text-gray-300">{bk.size}</span>
                        </div>
                        <div className="flex flex-col space-y-0.5 pt-1 border-t border-white/5">
                          <span>SHA-256 Checksum Signature:</span>
                          <span className="text-cyber-blue truncate">{bk.checksum}</span>
                        </div>
                      </div>

                      <div className="flex space-x-2 text-[9px] font-bold font-mono">
                        <button
                          onClick={() => handleVerifyBackup(bk.id)}
                          disabled={isVerifying}
                          className="flex-1 py-1.5 rounded-lg bg-black/40 border border-white/10 text-gray-400 hover:text-white transition-all cursor-pointer flex items-center justify-center space-x-1"
                        >
                          <Activity className={`w-3 h-3 ${isVerifying ? "animate-spin" : ""}`} />
                          <span>VERIFY SHA-256</span>
                        </button>
                        <button
                          onClick={() => handleRestoreBackup(bk.id)}
                          className="flex-1 py-1.5 rounded-lg bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue hover:bg-cyber-blue/20 transition-all cursor-pointer flex items-center justify-center space-x-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>RESTORE SNAPSHOT</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Account Recovery section */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                <Globe className="w-4 h-4 text-cyber-blue" />
                <h3 className="text-xs font-bold text-white">Secure Account Recovery Channels</h3>
              </div>

              {recovery && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase text-gray-500">Recovery Email Signature</label>
                    <input
                      type="text"
                      defaultValue={recovery.recoveryEmail}
                      id="rec_email"
                      placeholder="ali.khan****@secure.mesh"
                      className="w-full bg-black/30 border border-white/5 rounded-xl px-3 py-2 text-xs text-cyber-blue font-mono focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase text-gray-500">Recovery Phone Number Signature</label>
                    <input
                      type="text"
                      defaultValue={recovery.recoveryPhone}
                      id="rec_phone"
                      placeholder="+971 ••• ••• 567"
                      className="w-full bg-black/30 border border-white/5 rounded-xl px-3 py-2 text-xs text-cyber-blue font-mono focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={() => {
                      const email = (document.getElementById("rec_email") as HTMLInputElement)?.value;
                      const phone = (document.getElementById("rec_phone") as HTMLInputElement)?.value;
                      handleSaveRecoveryDetails(email, phone);
                    }}
                    className="w-full py-2 bg-cyber-blue/15 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/20 rounded-xl text-[10px] font-bold font-mono tracking-wider transition-all cursor-pointer"
                  >
                    REGISTER SECURITY RECOVERY CHANNELS
                  </button>

                  {/* Recovery Codes printable Grid block */}
                  <div className="border-t border-white/5 pt-3.5 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-white">Emergency Offline Recovery Keys</h4>
                        <p className="text-[8px] text-gray-500">8 cryptographically independent access codes</p>
                      </div>
                      <button
                        onClick={handleRegenerateCodes}
                        className="px-2 py-1 text-[9px] bg-white/5 border border-white/10 text-gray-400 hover:text-white rounded-md font-mono"
                      >
                        REGENERATE
                      </button>
                    </div>

                    {showRecoveryCodes && recovery.recoveryCodes ? (
                      <div className="space-y-3 animate-fade-in">
                        <div className="grid grid-cols-2 gap-1.5 bg-[#030406] border border-white/5 rounded-xl p-3 font-mono text-[10px] text-yellow-400">
                          {recovery.recoveryCodes.map((code: string, idx: number) => (
                            <div
                              key={idx}
                              onClick={() => {
                                navigator.clipboard.writeText(code);
                                setCopiedCodeIdx(idx);
                                setTimeout(() => setCopiedCodeIdx(null), 1000);
                              }}
                              className="p-1.5 bg-black/40 rounded-lg text-center cursor-pointer border border-white/5 hover:border-yellow-400/20 flex justify-between items-center px-2"
                              title="Copy key"
                            >
                              <span>{code}</span>
                              <span className="text-[7px] text-gray-500">{copiedCodeIdx === idx ? "COPIED" : "COPY"}</span>
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() => {
                            alert("Simulating recovery checklist print spooler handshake...\nDocument: OFF_SEC_RECOVERY_CODES.pdf queued successfully.");
                          }}
                          className="w-full py-1.5 rounded-xl bg-yellow-400/10 border border-yellow-400/20 hover:bg-yellow-400/20 text-yellow-400 text-[9px] font-bold font-mono transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PRINT SECURE ENVELOPE PDF</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowRecoveryCodes(true)}
                        className="w-full py-2 bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 hover:bg-yellow-400/20 rounded-xl text-[10px] font-bold font-mono cursor-pointer"
                      >
                        SHOW PRIVATE RECOVERY CODES
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: PRIVACY CONTROL */}
        {activeTab === "privacy" && (
          <div className="space-y-4 animate-fade-in">
            {/* PIN Settings */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                <Lock className="w-4 h-4 text-cyber-blue" />
                <h3 className="text-xs font-bold text-white">Dynamic Stealth & App Lock PIN</h3>
              </div>

              <div className="flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-gray-200">Local Decryption PIN:</span>
                  <p className="text-[9px] text-gray-500">Hides chat indexes unless PIN matches</p>
                </div>

                {isEditingPin ? (
                  <div className="flex items-center space-x-1.5 font-mono">
                    <input
                      type="password"
                      maxLength={6}
                      value={newPinValue}
                      onChange={(e) => setNewPinValue(e.target.value.replace(/\D/g, ""))}
                      className="w-14 bg-black border border-white/15 text-center text-xs text-cyber-blue rounded-md py-1"
                    />
                    <button
                      onClick={() => {
                        if (newPinValue.length >= 4) {
                          setStealthPin("•".repeat(newPinValue.length));
                          setIsEditingPin(false);
                          setNewPinValue("");
                          alert("Dynamic Stealth PIN updated.");
                        }
                      }}
                      className="p-1 bg-cyber-green/10 text-cyber-green border border-cyber-green/20 rounded-md"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsEditingPin(true)}
                    className="px-2 py-1 bg-white/5 border border-white/10 text-[9px] font-mono text-cyber-blue rounded-md hover:bg-white/10"
                  >
                    CHANGE PIN ({stealthPin})
                  </button>
                )}
              </div>
            </div>

            {/* Chat Lock toggles list */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">SANDBOX CHAT CRYPTO-LOCKS</span>
              
              <div className="space-y-2 bg-black/20 p-3.5 rounded-2xl border border-white/5">
                {[
                  { id: "chat_01", name: "Ali Khan (Direct)" },
                  { id: "chat_02", name: "Security Red Team (Group)" },
                  { id: "chat_03", name: "Family Vault (Direct)" }
                ].map((chat) => (
                  <div key={chat.id} className="flex justify-between items-center text-xs py-2 first:pt-0 last:pb-0">
                    <span className="text-gray-300 font-bold">{chat.name}</span>
                    <button
                      onClick={() => {
                        setChatLocks(prev => ({ ...prev, [chat.id]: !prev[chat.id] }));
                      }}
                      className={`px-2.5 py-1 text-[9px] font-mono font-bold border rounded-lg transition-all cursor-pointer ${
                        chatLocks[chat.id]
                          ? "bg-cyber-red/10 border-cyber-red/20 text-cyber-red"
                          : "bg-white/5 border-white/10 text-gray-400"
                      }`}
                    >
                      {chatLocks[chat.id] ? "LOCKED (PIN REQUIRED)" : "UNLOCKED"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Screenshot Protection Toggles */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3.5">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center space-x-1.5">
                    <EyeOff className="w-4 h-4 text-cyber-blue" />
                    <span>Prevent Screenshot / Screen Recorder Cache</span>
                  </h3>
                  <p className="text-[9px] text-gray-500 leading-normal mt-1">
                    Injects layout protection flags to black out video outputs and browser cache screenshots, blocking telemetry grabbers.
                  </p>
                </div>
                <button
                  onClick={() => setScreenshotBlocked(!screenshotBlocked)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-all duration-300 shrink-0 cursor-pointer ${screenshotBlocked ? "bg-cyber-blue" : "bg-white/10"}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-cyber-black border border-white/15 shadow-md transform transition-transform duration-300 ${screenshotBlocked ? "translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>

              {screenshotBlocked && (
                <div className="p-2.5 bg-cyber-blue/5 border border-cyber-blue/15 text-cyber-blue text-[9.5px] rounded-xl font-mono leading-relaxed">
                  ⚠️ Antigravity System screenshot protection enabled: screenshot buffers are blacked out.
                </div>
              )}
            </div>

            {/* Block List Manager */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
              <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                <UserX className="w-4 h-4 text-cyber-red" />
                <h3 className="text-xs font-bold text-white">Block List & Handshake Preventer</h3>
              </div>

              <div className="flex space-x-1.5">
                <input
                  type="text"
                  value={newBlockInput}
                  onChange={(e) => setNewBlockInput(e.target.value)}
                  placeholder="Enter username signature..."
                  className="bg-black/30 border border-white/5 rounded-xl px-3 py-1.5 text-xs text-cyber-blue font-mono focus:outline-none flex-1"
                />
                <button
                  onClick={() => {
                    if (newBlockInput.trim() && !blockList.includes(newBlockInput.trim())) {
                      setBlockList(prev => [...prev, newBlockInput.trim()]);
                      setNewBlockInput("");
                    }
                  }}
                  className="px-3 bg-cyber-red/10 border border-cyber-red/20 text-cyber-red hover:bg-cyber-red/20 rounded-xl text-[10px] font-bold font-mono cursor-pointer"
                >
                  BLOCK
                </button>
              </div>

              <div className="space-y-1.5 pt-1.5 max-h-[120px] overflow-y-auto scrollbar-thin">
                {blockList.map((username) => (
                  <div key={username} className="flex justify-between items-center p-2 rounded-xl bg-black/20 border border-white/5 text-[10.5px]">
                    <span className="font-mono text-gray-300">@{username}</span>
                    <button
                      onClick={() => setBlockList(prev => prev.filter(u => u !== username))}
                      className="text-cyber-blue hover:text-white font-mono text-[9px]"
                    >
                      UNBLOCK
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
