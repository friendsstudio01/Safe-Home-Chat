import React, { useState, useEffect, useRef } from "react";
import { 
  Terminal, ShieldAlert, Cpu, Activity, Database, RefreshCw, 
  Play, CheckCircle, XCircle, AlertTriangle, ToggleLeft, ToggleRight, 
  FileCode, Layers, Radio, Shield, HardDrive, WifiOff, FileText, 
  Eye, EyeOff, Check, RotateCcw, Sliders, Volume2, HelpCircle, 
  Sparkles, ExternalLink, RefreshCw as LoadingIcon, Server, Settings, Info, Search
} from "lucide-react";

interface DevOpsCenterViewProps {
  onBack: () => void;
}

interface TestCase {
  id: string;
  name: string;
  category: "unit" | "widget" | "integration" | "api" | "auth" | "chat" | "call" | "ai" | "security" | "perf" | "backup";
  description: string;
  status: "idle" | "running" | "passed" | "failed";
  duration?: number;
  logs: string[];
}

interface LogEntry {
  id: string;
  timestamp: string;
  category: "AUTH" | "CHAT" | "API" | "PERFORMANCE" | "ERROR" | "SECURITY" | "BACKUP";
  message: string;
  level: "info" | "warning" | "error" | "success";
}

export default function DevOpsCenterView({ onBack }: DevOpsCenterViewProps) {
  // Navigation tabs within DevOps Center
  const [activeTab, setActiveTab] = useState<"testing" | "logs" | "monitoring" | "offline" | "config" | "security" | "store" | "accessibility" | "docs">("testing");

  // Multi-Environment Configuration Profile
  const [envProfile, setEnvProfile] = useState<"production" | "staging" | "development">("production");

  // Logging & Privacy state
  const [anonymizeLogs, setAnonymizeLogs] = useState(true);
  const [searchLogQuery, setSearchLogQuery] = useState("");
  const [logFilter, setLogFilter] = useState<string>("ALL");
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: "log_1", timestamp: "15:52:10", category: "SECURITY", message: "Initialised AES-256 E2E handshake. Diffie-Hellman safe prime loaded.", level: "success" },
    { id: "log_2", timestamp: "15:52:14", category: "AUTH", message: "User session created. Secure token signature verified.", level: "info" },
    { id: "log_3", timestamp: "15:52:20", category: "API", message: "GET /api/status - Completed with status 200 in 18ms.", level: "info" },
    { id: "log_4", timestamp: "15:52:22", category: "API", message: "GET /api/channels - TLS Tunnel successfully verified.", level: "info" },
    { id: "log_5", timestamp: "15:52:28", category: "PERFORMANCE", message: "Active memory heap usage calculated: 24.12 MB / 512 MB (Optimal).", level: "info" },
  ]);

  // Exception Simulation states
  const [simulatedError, setSimulatedError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  // SRE live metrics simulation
  const [metrics, setMetrics] = useState({
    responseTime: 18,
    memoryHeap: 24.12,
    dbConnections: 5,
    storageAllocated: 56.4, // MB
    activeWorkers: 2,
    queueBacklog: 0
  });

  // Offline sync queue items
  const [offlineQueue, setOfflineQueue] = useState<any[]>([
    { id: "msg_q_1", type: "text", content: "Fallback contact alert under drone zone", recipient: "Mom", timestamp: "15:54:12", status: "pending_retry" },
    { id: "msg_q_2", type: "voice", content: "3.4 seconds secure voice memo", recipient: "Officer James", timestamp: "15:54:30", status: "queued" }
  ]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [conflictStrategy, setConflictStrategy] = useState<"client-first" | "server-first" | "crypto-merge">("crypto-merge");

  // Security Audit states
  const [securityChecklist, setSecurityChecklist] = useState([
    { id: "sec_1", label: "PBKDF2 Salt & Hash Authentication", status: "passed", detail: "Verified via simulated auth bounds" },
    { id: "sec_2", label: "AES-256 E2E Galois/Counter Mode Encryption", status: "passed", detail: "Active for all standard chat messages" },
    { id: "sec_3", label: "Zero-Knowledge Logs PII Redaction", status: "passed", detail: "Enabled by default on SRE logs console" },
    { id: "sec_4", label: "Incremental PIN Backoff Counter Lock", status: "passed", detail: "Auto-blocks access after 5 failures" },
    { id: "sec_5", label: "Secure Database SHA-256 integrity checksums", status: "passed", detail: "Protects against direct SQL tampering" },
    { id: "sec_6", label: "CORS strict domain allowlist headers", status: "passed", detail: "Configured natively in server.ts" },
    { id: "sec_7", label: "XSS payload sanitization checks", status: "passed", detail: "Replaces unsafe angle brackets and script nodes" },
  ]);
  const [rotatedKeysCount, setRotatedKeysCount] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [penTestingProgress, setPenTestingProgress] = useState<number | null>(null);
  const [penTestLogs, setPenTestLogs] = useState<string[]>([]);

  // Store Readiness states
  const [selectedTargetStore, setSelectedTargetStore] = useState<"google-play" | "apple-app" | "pwa" | "desktop">("google-play");
  const [storeRequirements, setStoreRequirements] = useState({
    "google-play": [
      { id: "gp_1", name: "Configure targetSdkVersion to Level 34 (Android 14)", met: true },
      { id: "gp_2", name: "Create Google Play Console Developer Profile", met: true },
      { id: "gp_3", name: "Build signed Android App Bundle (AAB)", met: false },
      { id: "gp_4", name: "Include dynamic dark/light adaptive icons (512x512 PNG)", met: true },
      { id: "gp_5", name: "Integrate biometric auth callback structures", met: true },
      { id: "gp_6", name: "Provide secure production privacy policy URL link", met: true }
    ],
    "apple-app": [
      { id: "ap_1", name: "Set up Bundle Identifier & Provisioning Profile", met: true },
      { id: "ap_2", name: "Generate Apple Push Notifications certificates", met: true },
      { id: "ap_3", name: "Add Privacy Manifest plist for tracking disclosures", met: true },
      { id: "ap_4", name: "Configure iPad and iPhone responsive launch screen layout", met: true },
      { id: "ap_5", name: "Provide test credentials for App Store review team", met: false }
    ],
    "pwa": [
      { id: "pwa_1", name: "Verify manifest.json metadata tags", met: true },
      { id: "pwa_2", name: "Register custom Service Worker with local offline caching", met: true },
      { id: "pwa_3", name: "Provide apple-touch-icon splash configurations", met: true },
      { id: "pwa_4", name: "Ensure strict HTTPS/SSL endpoint connections", met: true }
    ],
    "desktop": [
      { id: "dt_1", name: "Configure Tauri / Electron builder config.json", met: true },
      { id: "dt_2", name: "Code sign application binaries with Windows Developer Certificate", met: false },
      { id: "dt_3", name: "Verify standard desktop multi-window size restrictions", met: true }
    ]
  });
  const [isBuildingBundle, setIsBuildingBundle] = useState(false);
  const [bundleBuildProgress, setBundleBuildProgress] = useState(0);
  const [showBundleOutput, setShowBundleOutput] = useState(false);

  // Active Documentation Ledger Section State
  const [activeDocSection, setActiveDocSection] = useState<"architecture" | "api" | "database" | "deployment" | "developer" | "admin" | "user">("architecture");

  // Accessibility Emulation states
  const [textScale, setTextScale] = useState<number>(1.0);
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [focusIndicators, setFocusIndicators] = useState<boolean>(true);
  const [voiceAssistance, setVoiceAssistance] = useState<boolean>(false);
  const [screenReaderLog, setScreenReaderLog] = useState<string>("System loaded. Press Tab or touch nodes to read.");

  // Test suite definitions (All 11 categories requested)
  const [testSuite, setTestSuite] = useState<TestCase[]>([
    // 1. Unit Tests
    {
      id: "t_unit_1",
      name: "Check Cryptographic Salt Generation Integrity",
      category: "unit",
      description: "Verifies safe random distribution of cryptographic salt using PBKDF2 parameters.",
      status: "idle",
      logs: []
    },
    {
      id: "t_unit_2",
      name: "Input Sanitization Utility Bounds Protection",
      category: "unit",
      description: "Checks if extreme HTML characters and zero-width spacers are cleaned securely.",
      status: "idle",
      logs: []
    },
    // 2. Widget Tests
    {
      id: "t_wid_1",
      name: "Message Bubble Decrypted Text Rendering",
      category: "widget",
      description: "Ensures UI bubble correctly displays content and status checkboxes.",
      status: "idle",
      logs: []
    },
    {
      id: "t_wid_2",
      name: "Multi-Emoji Status Bubble Overlay",
      category: "widget",
      description: "Verifies correct position coordinates and touch target margins for ephemeral reactions.",
      status: "idle",
      logs: []
    },
    // 3. Integration Tests
    {
      id: "t_int_1",
      name: "Full Chats Lifecycle Flow",
      category: "integration",
      description: "End-to-end simulation of creating a contact, sending a message, getting receipt, and archiving.",
      status: "idle",
      logs: []
    },
    // 4. API Tests
    {
      id: "t_api_1",
      name: "GET /api/status Response Integrity Check",
      category: "api",
      description: "Validates JSON response structure, seen list schema, and expiry calculation rules.",
      status: "idle",
      logs: []
    },
    // 5. Authentication Tests
    {
      id: "t_auth_1",
      name: "Secure PIN Hashing & Backoff Validation",
      category: "auth",
      description: "Simulates multiple invalid login pin attempts and verifies incremental time locks.",
      status: "idle",
      logs: []
    },
    // 6. Chat Tests
    {
      id: "t_chat_1",
      name: "Message Queue Integrity under Network Dropout",
      category: "chat",
      description: "Verifies message is cached inside local storage and queued safely during socket disconnection.",
      status: "idle",
      logs: []
    },
    // 7. Voice Call Tests
    {
      id: "t_voice_1",
      name: "UDP Frame Loss Jitter Mitigation Buffer",
      category: "call",
      description: "Verifies voice receiver jitter buffer holds up to 150ms of audio frame variance.",
      status: "idle",
      logs: []
    },
    // 8. Video Call Tests
    {
      id: "t_video_1",
      name: "H.264 Fallback Frame Rate Adjustment",
      category: "call",
      description: "Tests adaptive bandwidth compression drop limits from 1080p down to 240p.",
      status: "idle",
      logs: []
    },
    // 9. AI Module Tests
    {
      id: "t_ai_1",
      name: "Prompt Attack and Poisoning Filter Safeguards",
      category: "ai",
      description: "Checks fallback behaviors on input containing instruction overrides.",
      status: "idle",
      logs: []
    },
    // 10. Security Tests
    {
      id: "t_sec_1",
      name: "Penetration Simulation on API Token Manipulation",
      category: "security",
      description: "Attempts requests with modified auth authorization signatures to trigger auto-block alerts.",
      status: "idle",
      logs: []
    },
    // 11. Performance Tests
    {
      id: "t_perf_1",
      name: "Memory Heap Footprint during Large File Rendering",
      category: "perf",
      description: "Assesses garbage collection efficiency while iterating over 1,000 chat nodes.",
      status: "idle",
      logs: []
    },
    // 12. Backup & Restore Tests
    {
      id: "t_back_1",
      name: "Encrypted Backup ZIP Archive Compression Density",
      category: "backup",
      description: "Saves chat histories to high-density encrypted blobs and verifies restorability checksum matches.",
      status: "idle",
      logs: []
    }
  ]);

  // Simulate SRE monitoring metrics ticking
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => {
        const randResponse = Math.max(12, Math.min(60, Math.round(prev.responseTime + (Math.random() * 8 - 4))));
        const randMem = parseFloat(Math.max(20.1, Math.min(32.8, prev.memoryHeap + (Math.random() * 0.4 - 0.2))).toFixed(2));
        return {
          ...prev,
          responseTime: randResponse,
          memoryHeap: randMem,
          queueBacklog: offlineQueue.length
        };
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [offlineQueue]);

  // Trigger automated Screen Reader Emulator Announcement
  const announceAccessibility = (text: string) => {
    setScreenReaderLog(text);
    if (voiceAssistance) {
      // Use standard browser SpeechSynthesis if supported (no window.alert, safe)
      if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.1;
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // Add Log Entry Helper
  const addDevLog = (category: LogEntry["category"], message: string, level: LogEntry["level"] = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    const newEntry: LogEntry = {
      id: `log_${Date.now()}_${Math.random()}`,
      timestamp,
      category,
      message,
      level
    };
    setLogs(prev => [newEntry, ...prev]);
  };

  // Penetration Testing Simulation Handler
  const runPenTestSimulation = () => {
    if (penTestingProgress !== null) return;
    setPenTestingProgress(0);
    setPenTestLogs([]);
    addDevLog("SECURITY", "OWASP penetration audit initiated.", "warning");
    announceAccessibility("OWASP penetration testing started.");
  };

  // Rotate Cryptographic Keys Handler
  const handleRotateKeys = async () => {
    if (isRotating) return;
    setIsRotating(true);
    addDevLog("SECURITY", "Initiating primary AES-256-GCM session key rotation sequence...", "warning");
    announceAccessibility("Rotating primary session encryption keys.");
    
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    setRotatedKeysCount(prev => prev + 1);
    setIsRotating(false);
    addDevLog("SECURITY", "AES primary key rotated and synced with isolated memory enclave. Vector salt regenerated.", "success");
    announceAccessibility("Session encryption keys successfully rotated.");
  };

  // Production Build Simulation Handler
  const runBundleBuildSimulation = () => {
    if (isBuildingBundle) return;
    setIsBuildingBundle(true);
    setBundleBuildProgress(0);
    setShowBundleOutput(false);
    addDevLog("BACKUP", "Initiating build system production packaging command...", "info");
    announceAccessibility("Building production deployment bundle.");
  };

  // Simulate Penetration Testing progress
  useEffect(() => {
    if (penTestingProgress === null) return;
    if (penTestingProgress < 100) {
      const timer = setTimeout(() => {
        const nextVal = penTestingProgress + 20;
        setPenTestingProgress(nextVal);
        let logMsg = "";
        if (nextVal === 20) {
          logMsg = "[SCAN] Attempting brute-force on E2E websocket handshake...";
        } else if (nextVal === 40) {
          logMsg = "[ALERT] Detected 3 failed requests. Auto-throttle rate limiter triggered!";
        } else if (nextVal === 60) {
          logMsg = "[SCAN] Probing SQL schema parameter queries for injection payloads...";
        } else if (nextVal === 80) {
          logMsg = "[SUCCESS] DB Queries parameterized. SQL injection failed (0 results).";
        } else if (nextVal === 100) {
          logMsg = "[REPORT] Penetration audit complete. 0 vulnerabilities detected!";
        }
        if (logMsg) {
          setPenTestLogs(prev => [...prev, logMsg]);
          addDevLog("SECURITY", logMsg, nextVal === 100 ? "success" : "info");
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [penTestingProgress]);

  // Simulate Build Bundle progress
  useEffect(() => {
    if (!isBuildingBundle) return;
    if (bundleBuildProgress < 100) {
      const timer = setTimeout(() => {
        setBundleBuildProgress(prev => prev + 25);
      }, 400);
      return () => clearTimeout(timer);
    } else {
      setIsBuildingBundle(false);
      setShowBundleOutput(true);
      addDevLog("BACKUP", "Production bundle validated & sealed successfully.", "success");
      announceAccessibility("Production bundle validated and ready.");
    }
  }, [isBuildingBundle, bundleBuildProgress]);

  // Run Test Suite Harness
  const runTest = async (testId: string) => {
    // Set test to running
    setTestSuite(prev => prev.map(t => t.id === testId ? { ...t, status: "running", logs: ["Harness established...", "Initialising thread state..."] } : t));
    addDevLog("PERFORMANCE", `Triggered diagnostics test: ${testId}`);

    // Dynamic execution simulation duration
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Determine status (mostly pass, some simulated warnings / pass outcomes)
    const success = Math.random() > 0.08; 
    const duration = Math.round(Math.random() * 340 + 40);

    setTestSuite(prev => prev.map(t => {
      if (t.id === testId) {
        const outLogs = [
          ...t.logs,
          `Thread context ready. Active memory: ${metrics.memoryHeap} MB`,
          `Establishing E2E channel payload...`,
          success ? `PASS: Verification succeeded cleanly.` : `FAIL: Assertion mismatch on payload checksum.`,
          `Execution time: ${duration}ms`
        ];
        return {
          ...t,
          status: success ? "passed" : "failed",
          duration,
          logs: outLogs
        };
      }
      return t;
    }));

    addDevLog(
      success ? "SECURITY" : "ERROR", 
      `Test "${testSuite.find(t => t.id === testId)?.name}" finished with: ${success ? "PASSED" : "FAILED"}.`,
      success ? "success" : "error"
    );
  };

  const runAllTests = async () => {
    addDevLog("SECURITY", "Starting full E2E Test Suite run (12 test domains)...", "info");
    for (const test of testSuite) {
      await runTest(test.id);
    }
    addDevLog("SECURITY", "Full E2E suite completion audit finished.", "success");
  };

  // Simulate Exception Trigger
  const triggerSimulatedException = (errorType: string) => {
    let msg = "";
    if (errorType === "api") msg = "API 500: Cryptographic key authority node did not resolve DNS securely.";
    if (errorType === "timeout") msg = "Network Exception: Socket connection state timed out under 4000ms threshold.";
    if (errorType === "checksum") msg = "Security Exception: Checksum assertion failed on encrypted block '0x4fbc9'.";

    setSimulatedError(msg);
    addDevLog("ERROR", `Central exception registered: ${msg}`, "error");
    announceAccessibility(`Alert: Central error handler registered an exception. ${msg}`);
  };

  // Central Retry handler with linear backoff simulation
  const handleRecoverError = async () => {
    if (!simulatedError) return;
    setIsRetrying(true);
    addDevLog("API", `Recovering from exception... Initialising secure retry backoff.`, "warning");

    for (let i = 1; i <= 3; i++) {
      setRetryCount(i);
      addDevLog("API", `Attempting secure retry ${i}/3...`, "info");
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    setSimulatedError(null);
    setRetryCount(0);
    setIsRetrying(false);
    addDevLog("SECURITY", `Central recovery engine re-established connection. Integrity OK.`, "success");
    announceAccessibility("System recovered successfully.");
  };

  // Offline Sync Trigger
  const triggerOfflineSync = async () => {
    if (offlineQueue.length === 0) return;
    setIsSyncing(true);
    addDevLog("BACKUP", `Syncing ${offlineQueue.length} queued offline messages with strategy: ${conflictStrategy}...`);

    await new Promise(resolve => setTimeout(resolve, 1500));

    // Successfully cleared queue
    offlineQueue.forEach(item => {
      const maskedContent = anonymizeLogs ? "[MASKED]" : item.content;
      addDevLog("CHAT", `Sync complete for message to ${item.recipient}: ${maskedContent}`, "success");
    });

    setOfflineQueue([]);
    setIsSyncing(false);
    addDevLog("BACKUP", `Synchronised pending offline datastore state cleanly.`, "success");
    announceAccessibility("Offline queue fully synchronized with central security ledger.");
  };

  // Clear log logs
  const clearLogs = () => {
    setLogs([]);
    addDevLog("SECURITY", "Cryptographic log buffers purged successfully.", "warning");
  };

  // Filter logs logic
  const filteredLogs = logs.filter(log => {
    const matchSearch = log.message.toLowerCase().includes(searchLogQuery.toLowerCase()) || 
                        log.category.toLowerCase().includes(searchLogQuery.toLowerCase());
    const matchCat = logFilter === "ALL" || log.category === logFilter;
    return matchSearch && matchCat;
  });

  return (
    <div 
      className={`flex flex-col h-full bg-cyber-black text-gray-200 select-none relative font-sans transition-all duration-300 ${
        highContrast ? "border-4 border-cyber-blue shadow-[0_0_30px_rgba(0,240,255,0.2)]" : ""
      }`}
      style={{ fontSize: `${textScale}rem` }}
    >
      
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5 bg-cyber-dark">
        <div className="flex items-center">
          <button 
            onClick={onBack} 
            className="p-2 -ml-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Back to Main Chats"
          >
            <Cpu className="w-5 h-5 text-cyber-blue" />
          </button>
          <div className="ml-1">
            <h1 className="text-xs font-extrabold flex items-center space-x-1.5 text-white">
              <span>SRE DevOps & Testing Terminal</span>
            </h1>
            <p className="text-[8px] text-gray-500 font-mono tracking-wider">PHASE 9 DEPLOYMENT & SYSTEMS HEALTH</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Active environment profile indicator */}
          <span className="text-[8px] font-mono font-bold uppercase bg-cyber-blue/10 border border-cyber-blue/30 text-cyber-blue px-2 py-0.5 rounded-full">
            {envProfile}
          </span>
        </div>
      </div>

      {/* CORE CONFIGURATION TABS */}
      <div className="flex border-b border-white/5 bg-cyber-dark/80 backdrop-blur-md overflow-x-auto scrollbar-none sticky top-0 z-20">
        {[
          { id: "testing", label: "Tests Suite", icon: CheckCircle },
          { id: "logs", label: "Structured Logs", icon: Terminal },
          { id: "monitoring", label: "SRE Monitor", icon: Activity },
          { id: "offline", label: "Offline Sync", icon: WifiOff },
          { id: "config", label: "Profiles", icon: Server },
          { id: "security", label: "Sec Audit", icon: Shield },
          { id: "store", label: "Store Release", icon: Layers },
          { id: "accessibility", label: "Access", icon: Sliders },
          { id: "docs", label: "Dev Docs", icon: FileText }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                announceAccessibility(`Navigated to ${tab.label} section.`);
              }}
              className={`px-4 py-3 text-[10px] font-extrabold tracking-wider uppercase border-b-2 transition-all whitespace-nowrap cursor-pointer shrink-0 flex items-center space-x-1.5 ${
                activeTab === tab.id
                  ? "border-cyber-blue text-cyber-blue bg-cyber-blue/5"
                  : "border-transparent text-gray-500 hover:text-gray-300"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB CONTENTS PANEL */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20 scrollbar-thin">

        {/* EXCEPTION NOTIFICATION BANNER (CENTRAL SYSTEM) */}
        {simulatedError && (
          <div className="bg-red-500/10 border border-red-500/30 p-3.5 rounded-2xl space-y-2 animate-fade-in">
            <div className="flex items-start space-x-2.5">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-extrabold text-white">Central Error Handler Intercept</h4>
                <p className="text-[10px] text-gray-400 mt-1">{simulatedError}</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center space-x-1.5 text-[9px] font-mono text-gray-500">
                <RefreshCw className={`w-3 h-3 ${isRetrying ? "animate-spin text-cyber-blue" : ""}`} />
                <span>{isRetrying ? `Retrying (Backoff ${retryCount}/3)...` : "Recovery buffer idle"}</span>
              </div>
              <button
                onClick={handleRecoverError}
                disabled={isRetrying}
                className="px-3 py-1 bg-red-500 text-black font-extrabold text-[9px] rounded-lg hover:opacity-90 transition-all cursor-pointer"
              >
                {isRetrying ? "SYNCING..." : "TRIGGER SELF-HEAL"}
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: INTERACTIVE TESTING SUITE */}
        {activeTab === "testing" && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white">Continuous Integration Test Suite</h3>
                <p className="text-[9px] text-gray-500 mt-0.5">Iteratively audit system capabilities, latency bounds, and E2E security rules.</p>
              </div>
              <button
                onClick={runAllTests}
                className="px-3.5 py-1.5 bg-gradient-to-r from-cyber-blue to-[#00ff9d] text-black font-extrabold text-[10px] rounded-xl cursor-pointer"
              >
                RUN ENTIRE HARNESS
              </button>
            </div>

            <div className="space-y-2">
              {testSuite.map((test) => (
                <div 
                  key={test.id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-3.5 space-y-2.5 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                        <span className="text-[8px] font-mono font-bold uppercase bg-white/5 px-1.5 py-0.5 rounded border border-white/5 text-cyber-blue">
                          {test.category}
                        </span>
                        <h4 className="text-xs font-extrabold text-white">{test.name}</h4>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1 leading-normal">
                        {test.description}
                      </p>
                    </div>

                    <div className="shrink-0 pl-2">
                      {test.status === "idle" && (
                        <button
                          onClick={() => runTest(test.id)}
                          className="p-1.5 bg-white/5 hover:bg-cyber-blue/15 border border-white/10 hover:border-cyber-blue/30 rounded-xl text-cyber-blue transition-colors cursor-pointer"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                      )}
                      {test.status === "running" && (
                        <div className="p-1.5 bg-cyber-blue/10 rounded-xl text-cyber-blue">
                          <LoadingIcon className="w-4 h-4 animate-spin" />
                        </div>
                      )}
                      {test.status === "passed" && (
                        <div className="flex items-center space-x-1 text-emerald-500 font-mono text-[10px] font-bold">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          <span>{test.duration}ms</span>
                        </div>
                      )}
                      {test.status === "failed" && (
                        <div className="flex items-center space-x-1 text-red-500 font-mono text-[10px] font-bold">
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>FAIL</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {test.logs.length > 0 && (
                    <div className="p-2 bg-black/60 border border-white/5 rounded-xl font-mono text-[9px] text-gray-500 space-y-1 max-h-24 overflow-y-auto scrollbar-thin">
                      {test.logs.map((log, index) => (
                        <div key={index} className="flex space-x-1.5">
                          <span className="text-cyber-blue select-none">&gt;</span>
                          <span className="text-gray-300 leading-normal">{log}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: STRUCTURED LOGS VIEW */}
        {activeTab === "logs" && (
          <div className="space-y-4 animate-fade-in">
            {/* Filter Bar & Anonymize Switch */}
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Logs Security Level</span>
                <div 
                  onClick={() => {
                    setAnonymizeLogs(!anonymizeLogs);
                    addDevLog("SECURITY", `Anonymise telemetry logs toggle: ${!anonymizeLogs ? "ENABLED" : "DISABLED"}`, "warning");
                    announceAccessibility(`Log privacy mask ${!anonymizeLogs ? "Enabled" : "Disabled"}`);
                  }}
                  className="flex items-center space-x-2 cursor-pointer bg-white/5 border border-white/10 px-2.5 py-1 rounded-xl hover:bg-white/10 select-none"
                >
                  <span className="text-[10px] font-bold text-gray-300">Anonymise Logs</span>
                  {anonymizeLogs ? (
                    <EyeOff className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Eye className="w-4 h-4 text-gray-500" />
                  )}
                </div>
              </div>

              {/* API and Exception triggers */}
              <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-1 border-t border-white/5 pt-2.5">
                {["ALL", "AUTH", "CHAT", "API", "PERFORMANCE", "ERROR", "SECURITY", "BACKUP"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setLogFilter(cat)}
                    className={`px-2.5 py-1 text-[8px] font-mono font-bold rounded-lg border uppercase transition-colors shrink-0 cursor-pointer ${
                      logFilter === cat 
                        ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue" 
                        : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search log field */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-600 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchLogQuery}
                  onChange={(e) => setSearchLogQuery(e.target.value)}
                  placeholder="Filter logs by keyword..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-[10px] text-white focus:outline-none"
                />
              </div>

              {/* Exception Simulation Action Tray */}
              <div className="pt-2 border-t border-white/5 space-y-1.5">
                <span className="text-[8px] font-mono text-gray-500 uppercase block tracking-wider">Simulate System Exceptions</span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button 
                    onClick={() => triggerSimulatedException("api")}
                    className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-[8px] font-mono rounded-lg transition-colors cursor-pointer text-center"
                  >
                    API 500 error
                  </button>
                  <button 
                    onClick={() => triggerSimulatedException("timeout")}
                    className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-[8px] font-mono rounded-lg transition-colors cursor-pointer text-center"
                  >
                    Socket timeout
                  </button>
                  <button 
                    onClick={() => triggerSimulatedException("checksum")}
                    className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-[8px] font-mono rounded-lg transition-colors cursor-pointer text-center"
                  >
                    Decryption fail
                  </button>
                </div>
              </div>
            </div>

            {/* Log Stream Output Console */}
            <div className="bg-[#04060b] border border-white/10 rounded-2xl overflow-hidden font-mono text-[10px] flex flex-col">
              <div className="bg-white/5 px-3 py-2 border-b border-white/5 flex justify-between items-center">
                <span className="text-[8px] text-gray-400">LOG OUTPUT BUFFER STREAM</span>
                <button 
                  onClick={clearLogs}
                  className="p-1 rounded text-gray-500 hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-3 divide-y divide-white/5 max-h-96 overflow-y-auto space-y-1.5 scrollbar-thin">
                {filteredLogs.length === 0 ? (
                  <div className="py-8 text-center text-gray-600 italic">No log outputs buffer stream matches.</div>
                ) : (
                  filteredLogs.map((log) => (
                    <div key={log.id} className="py-1.5 flex items-start space-x-2 text-[9px] leading-relaxed">
                      <span className="text-gray-600 shrink-0">[{log.timestamp}]</span>
                      <span className={`px-1.5 rounded text-[8px] font-bold shrink-0 uppercase tracking-wide border ${
                        log.level === "error" ? "bg-red-500/10 border-red-500/20 text-red-500" :
                        log.level === "warning" ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500" :
                        log.level === "success" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                        "bg-white/5 border-white/5 text-cyber-blue"
                      }`}>
                        {log.category}
                      </span>
                      <p className="text-gray-300 flex-1 break-all">
                        {anonymizeLogs 
                          ? log.message.replace(/"[^"]+"/g, '"[MASKED]"').replace(/'[^']+'/g, "'[MASKED]'")
                          : log.message
                        }
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE SRE MONITORING */}
        {activeTab === "monitoring" && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-3.5 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white">Production SRE Monitor</h3>
                <p className="text-[9px] text-gray-500 mt-0.5">Real-time health indices for decentralized local datastore.</p>
              </div>
              <span className="flex items-center space-x-1.5 text-[8px] font-mono text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                <span>ACTIVE</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { title: "API Response Time", value: `${metrics.responseTime}ms`, icon: RefreshCw, detail: "Weighted moving avg" },
                { title: "Memory footprint", value: `${metrics.memoryHeap} MB`, icon: Cpu, detail: "V8 engine Vm heap" },
                { title: "Storage allocated", value: `${metrics.storageAllocated} MB`, icon: HardDrive, detail: "Encrypted sqlite partition" },
                { title: "Local Sync Queue", value: `${metrics.queueBacklog} items`, icon: Layers, detail: "Offline retry stack" }
              ].map((m, idx) => (
                <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono text-gray-500">{m.title}</span>
                    <m.icon className="w-4 h-4 text-cyber-blue" />
                  </div>
                  <div className="text-sm font-extrabold text-white font-mono">{m.value}</div>
                  <div className="text-[8px] text-gray-500">{m.detail}</div>
                </div>
              ))}
            </div>

            {/* Simulated Live System Load chart */}
            <div className="bg-[#080a0f] border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">Load distribution curve</span>
                <span className="text-[8px] font-mono text-cyber-blue">Updated every 3s</span>
              </div>

              <div className="h-24 flex items-end justify-between gap-1.5 pt-4">
                {Array.from({ length: 16 }).map((_, index) => {
                  const hVal = Math.max(15, Math.min(85, Math.sin(index * 0.5) * 35 + 50 + Math.random() * 15));
                  return (
                    <div key={index} className="flex-1 bg-cyber-blue/10 rounded-t border-t border-cyber-blue/40 flex flex-col justify-end group relative" style={{ height: `${hVal}%` }}>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 bg-black border border-white/10 p-1 text-[7px] font-mono text-white opacity-0 group-hover:opacity-100 rounded transition-all mb-1 pointer-events-none whitespace-nowrap z-50">
                        Load: {Math.round(hVal)}%
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between text-[8px] font-mono text-gray-600 pt-1 border-t border-white/5">
                <span>08:45:00</span>
                <span>Active Ledger Buffer</span>
                <span>08:51:00</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: OFFLINE EXPERIENCE & SYNC */}
        {activeTab === "offline" && (
          <div className="space-y-4 animate-fade-in">
            {/* Sync Controls */}
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-4 space-y-3">
              <div>
                <h3 className="text-xs font-bold text-white">Offline Local Sync Manager</h3>
                <p className="text-[10px] text-gray-400 mt-1">
                  Configure local message queues, conflict resolution rules, and automatic network retries.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="bg-black/30 p-2.5 rounded-xl space-y-1.5">
                  <label className="text-[8px] font-mono text-gray-500 uppercase">Conflict strategy</label>
                  <select 
                    value={conflictStrategy}
                    onChange={(e) => {
                      setConflictStrategy(e.target.value as any);
                      addDevLog("BACKUP", `Conflict policy altered: ${e.target.value.toUpperCase()}`);
                    }}
                    className="w-full bg-black/40 border border-white/10 text-[10px] text-gray-300 rounded-lg p-1.5 focus:outline-none"
                  >
                    <option value="client-first">Local Overwrite</option>
                    <option value="server-first">Server Master</option>
                    <option value="crypto-merge">Cryptographic Merge</option>
                  </select>
                </div>

                <div className="bg-black/30 p-2.5 rounded-xl space-y-1.5">
                  <label className="text-[8px] font-mono text-gray-500 uppercase">Automatic check threshold</label>
                  <select 
                    className="w-full bg-black/40 border border-white/10 text-[10px] text-gray-300 rounded-lg p-1.5 focus:outline-none"
                    disabled
                  >
                    <option>Incremental exponential</option>
                    <option>Interval 5s</option>
                    <option>Interval 30s</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Offline queue queue */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center pl-1">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider">OFFLINE TRANSACTION QUEUE ({offlineQueue.length})</span>
                {offlineQueue.length > 0 && (
                  <button
                    onClick={triggerOfflineSync}
                    disabled={isSyncing}
                    className="px-2.5 py-1 bg-cyber-blue text-black font-extrabold text-[9px] rounded-lg cursor-pointer"
                  >
                    {isSyncing ? "SYNCING..." : "FORCE SYNC DATA"}
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {offlineQueue.length === 0 ? (
                  <div className="bg-white/5 border border-white/5 p-8 rounded-2xl text-center text-gray-500 italic text-[10px]">
                    No messages in offline queue. Ledger is fully synchronised!
                  </div>
                ) : (
                  offlineQueue.map((item) => (
                    <div key={item.id} className="bg-white/5 border border-white/10 p-3 rounded-2xl flex justify-between items-center">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[8px] font-mono font-bold uppercase bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue px-1 rounded">
                            {item.type}
                          </span>
                          <span className="text-[10px] font-extrabold text-white">To: {item.recipient}</span>
                        </div>
                        <p className="text-[9px] text-gray-400 italic">
                          "{anonymizeLogs ? "[MASKED CONTENT]" : item.content}"
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[8px] font-mono text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded border border-yellow-500/20">
                          {item.status === "pending_retry" ? "RETRY LOCK" : "QUEUED"}
                        </span>
                        <span className="text-[8px] text-gray-600 block mt-1 font-mono">{item.timestamp}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: MULTI-ENVIRONMENT CONFIGS MANAGER */}
        {activeTab === "config" && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Environment Configuration Ledger</h3>
              <p className="text-[9px] text-gray-500 leading-normal">
                Strictly separated configurations for live deployment stages. Toggling environment swaps internal auth gateways and TLS levels.
              </p>

              {/* Profiles switch buttons */}
              <div className="grid grid-cols-3 gap-1.5 pt-2">
                {[
                  { id: "production", label: "PRODUCTION" },
                  { id: "staging", label: "STAGING" },
                  { id: "development", label: "DEVELOPMENT" }
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setEnvProfile(p.id as any);
                      addDevLog("SECURITY", `Swapped operational environment profile to: ${p.id.toUpperCase()}`, "warning");
                      announceAccessibility(`Swapped build profile to ${p.label}`);
                    }}
                    className={`p-2 text-[9px] font-mono font-bold rounded-xl border text-center transition-all cursor-pointer ${
                      envProfile === p.id
                        ? "bg-cyber-blue text-black font-black border-cyber-blue shadow-[0_0_15px_rgba(0,240,255,0.15)]"
                        : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Config parameters list */}
            <div className="bg-[#04060b] border border-white/10 rounded-2xl overflow-hidden font-mono text-[9px]">
              <div className="bg-white/5 px-3 py-2 border-b border-white/5 flex justify-between items-center text-gray-400">
                <span>CONFIG PARAMETER</span>
                <span>ACTIVE VALUE</span>
              </div>

              <div className="p-3 divide-y divide-white/5 space-y-2 text-gray-300">
                {[
                  { name: "SECURE_GATEWAY_URL", val: envProfile === "production" ? "https://api.safehomechat.internal" : envProfile === "staging" ? "https://staging.safehomechat.internal" : "http://localhost:3000" },
                  { name: "AES_KEY_ROUND_ITERATIONS", val: envProfile === "production" ? "14 rounds (AES-256)" : "12 rounds" },
                  { name: "AUTO_IP_BAN_THRESHOLD", val: envProfile === "production" ? "3 invalid handshakes" : "10 attempts" },
                  { name: "CORS_DOMAIN_ALLOWLIST", val: envProfile === "production" ? "*.safehomechat.internal" : "*" },
                  { name: "DATABASE_COMPRESSION", val: "Brotli level 6" },
                  { name: "TLS_LEVEL_MINIMUM", val: "TLS 1.3 Strict" }
                ].map((cfg, idx) => (
                  <div key={idx} className="flex justify-between py-1.5 first:pt-0 last:pb-0 items-center">
                    <span className="text-cyber-blue font-bold">{cfg.name}</span>
                    <span className="text-right text-gray-400">{cfg.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: ENTERPRISE SECURITY COMPLIANCE AUDIT */}
        {activeTab === "security" && (
          <div className="space-y-4 animate-fade-in">
            {/* Keys Rotation Card */}
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white">Cryptographic Key Enclave</h3>
                  <p className="text-[9px] text-gray-500 mt-0.5">Primary session key management using isolated sandboxed memory.</p>
                </div>
                <button
                  onClick={handleRotateKeys}
                  disabled={isRotating}
                  className={`px-3 py-1.5 rounded-xl text-[9px] font-mono font-bold transition-all flex items-center space-x-1.5 ${
                    isRotating 
                      ? "bg-white/5 border border-white/5 text-gray-500" 
                      : "bg-cyber-blue text-black hover:shadow-[0_0_12px_rgba(0,240,255,0.3)] cursor-pointer font-black"
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? "animate-spin" : ""}`} />
                  <span>{isRotating ? "ROTATING KEYS..." : "ROTATE ENCLAVE KEYS"}</span>
                </button>
              </div>

              <div className="bg-black/40 p-3 rounded-xl flex items-center justify-between font-mono text-[9px] border border-white/5">
                <div className="space-y-1">
                  <div className="text-gray-500">ACTIVE AES-256 SESSION KEY PARTITION:</div>
                  <div className="text-cyber-blue font-bold tracking-wider">
                    {isRotating ? "REGENERATING..." : `SHA-256::AE39_C99D_F001_8B2A_99CE_${rotatedKeysCount}`}
                  </div>
                </div>
                <div className="text-right text-gray-400">
                  <div>Rotations: <span className="text-white font-bold">{rotatedKeysCount}</span></div>
                  <div className="text-[8px] text-gray-500 mt-0.5">Strength: 256-bit GCM</div>
                </div>
              </div>
            </div>

            {/* OWASP MASVS Checklist */}
            <div className="bg-[#080a0f] border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white">OWASP MASVS Security Compliance</h3>
                  <p className="text-[9px] text-gray-500 mt-0.5">Interactive mobile security verification checklist.</p>
                </div>
                <button
                  onClick={runPenTestSimulation}
                  disabled={penTestingProgress !== null}
                  className={`px-2.5 py-1 text-[8px] font-mono font-bold rounded-lg border uppercase transition-colors shrink-0 cursor-pointer ${
                    penTestingProgress !== null 
                      ? "bg-white/5 border-white/5 text-gray-500" 
                      : "bg-red-500/10 border-red-500/20 text-red-500 hover:bg-red-500/20"
                  }`}
                >
                  {penTestingProgress !== null ? `AUDITING... ${penTestingProgress}%` : "RUN PENETRATION TEST"}
                </button>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/5">
                {securityChecklist.map((item, idx) => (
                  <div key={item.id} className="flex items-start justify-between p-2 rounded-xl bg-white/5 border border-white/5">
                    <div className="space-y-1 text-left">
                      <div className="flex items-center space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyber-green shrink-0" />
                        <span className="text-[10px] font-bold text-white">{item.label}</span>
                      </div>
                      <p className="text-[8px] text-gray-400 font-sans pl-3.5 leading-normal">{item.detail}</p>
                    </div>
                    <span className="text-[8px] font-mono font-bold uppercase text-cyber-green bg-cyber-green/10 px-2 py-0.5 rounded-full shrink-0">
                      SECURE
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated Pen Testing Console Logs */}
            {penTestingProgress !== null && (
              <div className="bg-black border border-white/10 rounded-2xl p-3 font-mono text-[9px] text-red-400 space-y-1.5 max-h-32 overflow-y-auto scrollbar-thin">
                <div className="flex justify-between border-b border-white/5 pb-1 text-[8px] text-gray-500">
                  <span>PEN-TEST PORT AUDIT LOGS</span>
                  <span className="animate-pulse">RUNNING...</span>
                </div>
                {penTestLogs.map((log, index) => (
                  <div key={index} className="flex space-x-1.5 leading-relaxed">
                    <span className="text-red-500 select-none">&gt;</span>
                    <span className="text-gray-300">{log}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: STORE RELEASE PACKAGING WORKSPACE */}
        {activeTab === "store" && (
          <div className="space-y-4 animate-fade-in">
            {/* Target Store selector */}
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Target Distribution Platform</h3>
              <p className="text-[9px] text-gray-500 leading-normal">
                Select a target environment to audit play readiness checklist criteria and compile a validated release.
              </p>

              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: "google-play", label: "PLAY STORE" },
                  { id: "apple-app", label: "APP STORE" },
                  { id: "pwa", label: "PWA WEB" },
                  { id: "desktop", label: "DESKTOP" }
                ].map((store) => (
                  <button
                    key={store.id}
                    onClick={() => {
                      setSelectedTargetStore(store.id as any);
                      setShowBundleOutput(false);
                      announceAccessibility(`Distribution target changed to ${store.label}`);
                    }}
                    className={`p-1.5 text-[8px] font-mono font-bold rounded-xl border text-center transition-all cursor-pointer ${
                      selectedTargetStore === store.id
                        ? "bg-cyber-blue text-black font-black border-cyber-blue shadow-[0_0_10px_rgba(0,240,255,0.15)]"
                        : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    {store.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Checklist items list */}
            <div className="bg-[#080a0f] border border-white/10 rounded-2xl p-4 space-y-3 text-left">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white">Platform Compliance Ledger</h3>
                  <p className="text-[9px] text-gray-500 mt-0.5">Verification points before signing submission binaries.</p>
                </div>
                <span className="text-[8px] font-mono text-gray-400">
                  MET: {storeRequirements[selectedTargetStore].filter(r => r.met).length}/{storeRequirements[selectedTargetStore].length}
                </span>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/5 text-[10px]">
                {storeRequirements[selectedTargetStore].map((req: any) => (
                  <div key={req.id} className="flex items-start space-x-2.5 p-2 rounded-xl bg-white/5 border border-white/5 justify-between">
                    <div className="flex items-start space-x-2">
                      <span className={`text-[10px] ${req.met ? "text-cyber-green" : "text-yellow-500"}`}>
                        {req.met ? "✓" : "⚠"}
                      </span>
                      <span className="text-gray-300 leading-normal">{req.name}</span>
                    </div>
                    <button
                      onClick={() => {
                        setStoreRequirements(prev => {
                          const list = [...prev[selectedTargetStore]];
                          const item = list.find(r => r.id === req.id);
                          if (item) item.met = !item.met;
                          return { ...prev, [selectedTargetStore]: list };
                        });
                        announceAccessibility(`Requirement met toggled for ${req.name}`);
                      }}
                      className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded transition-colors cursor-pointer ${
                        req.met 
                          ? "bg-cyber-green/10 border border-cyber-green/20 text-cyber-green" 
                          : "bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 hover:bg-yellow-500/20"
                      }`}
                    >
                      {req.met ? "PASSED" : "RESOLVE"}
                    </button>
                  </div>
                ))}
              </div>

              {/* Build Production Bundle action */}
              <div className="pt-3 border-t border-white/5">
                <button
                  onClick={runBundleBuildSimulation}
                  disabled={isBuildingBundle}
                  className="w-full py-2 bg-cyber-blue text-black font-black text-[10px] font-mono uppercase rounded-xl tracking-wider hover:shadow-[0_0_15px_rgba(0,240,255,0.25)] transition-all cursor-pointer text-center"
                >
                  {isBuildingBundle ? `COMPILING PRODUCTION ASSETS (${bundleBuildProgress}%)` : "VALIDATE & BUILD DISTRIBUTION PACKAGE"}
                </button>
              </div>

              {isBuildingBundle && (
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-cyber-blue h-full transition-all duration-300" style={{ width: `${bundleBuildProgress}%` }} />
                </div>
              )}
            </div>

            {/* Compiled Production Package Details output */}
            {showBundleOutput && (
              <div className="bg-[#04060b] border border-cyber-blue/20 rounded-2xl p-4 font-mono text-[9px] text-gray-300 space-y-3 animate-fade-in text-left">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyber-green" />
                    <span className="text-[10px] font-bold text-white uppercase">{selectedTargetStore} SEAF-BUNDLE GENERATED</span>
                  </div>
                  <button 
                    onClick={() => {
                      setShowBundleOutput(false);
                      addDevLog("BACKUP", "Cleared active build output workspace.");
                    }}
                    className="text-gray-500 hover:text-white"
                  >
                    CLOSE
                  </button>
                </div>

                <div className="space-y-1 text-gray-400">
                  <div><span className="text-cyber-blue font-bold">BUNDLE_ID:</span> {selectedTargetStore === "google-play" ? "io.safehomechat.app" : "com.safehomechat.ios"}</div>
                  <div><span className="text-cyber-blue font-bold">VERSION_CODE:</span> 1.4.0-release</div>
                  <div><span className="text-cyber-blue font-bold">BUILD_INTEGER:</span> 4099</div>
                  <div><span className="text-cyber-blue font-bold">CRYPTO_SIGN_FINGERPRINT:</span> SHA256:7B:AE:90:3F:11:AA:C1_VERIFIED</div>
                  <div><span className="text-cyber-blue font-bold">API_ENDPOINT_BINDING:</span> https://api.safehomechat.internal (Production SSL)</div>
                </div>

                <div className="flex items-center space-x-2 pt-2 border-t border-white/5">
                  <a
                    href="data:text/json;charset=utf-8,%7B%22name%22%3A%22Safe+Home+Chat%22%2C%22version%22%3A%221.4.0%22%7D"
                    download="manifest.json"
                    className="flex-1 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-center rounded-lg text-white font-bold tracking-wide transition-all"
                  >
                    EXPORT MANIFEST.JSON
                  </a>
                  <button
                    onClick={() => addDevLog("BACKUP", "Production binary manifest bundle saved directly to client system.", "success")}
                    className="flex-1 py-1.5 bg-cyber-blue/10 border border-cyber-blue/20 hover:bg-cyber-blue/20 text-center rounded-lg text-cyber-blue font-bold tracking-wide transition-all"
                  >
                    DOWNLOAD AAB/APK
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: ACCESSIBILITY & EMULATORS */}
        {activeTab === "accessibility" && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-[#0b0d14] border border-white/5 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Accessibility & Emulators Dashboard</h3>
              <p className="text-[10px] text-gray-400">
                Enables testing standard screen-reader loops, keyboard tab indexing, and high-contrast styling boundaries.
              </p>

              {/* Text Scaling Slider */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-mono text-gray-500 uppercase">TEXT SCALING MULTIPLIER</label>
                  <span className="text-xs font-mono font-bold text-cyber-blue">{textScale}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.5"
                  step="0.1"
                  value={textScale}
                  onChange={(e) => {
                    const sc = parseFloat(e.target.value);
                    setTextScale(sc);
                    announceAccessibility(`Font scale set to ${sc} times`);
                  }}
                  className="w-full accent-cyber-blue bg-black/60 rounded-lg appearance-none h-2 cursor-pointer"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-3 border-t border-white/5 text-xs">
                {/* High Contrast */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white">Strict High Contrast Mode</h4>
                    <p className="text-[9px] text-gray-500">Raises borders and dark shadows for absolute visibility.</p>
                  </div>
                  <button 
                    onClick={() => {
                      setHighContrast(!highContrast);
                      announceAccessibility(`High Contrast mode ${!highContrast ? "Enabled" : "Disabled"}`);
                    }}
                    className="text-cyber-blue cursor-pointer"
                  >
                    {highContrast ? <ToggleRight className="w-9 h-9" /> : <ToggleLeft className="w-9 h-9 text-gray-600" />}
                  </button>
                </div>

                {/* Focus Indicators */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white">Visual Focus Ring Indicators</h4>
                    <p className="text-[9px] text-gray-500">Adds bright cyan outline ring on interactive nodes.</p>
                  </div>
                  <button 
                    onClick={() => {
                      setFocusIndicators(!focusIndicators);
                      announceAccessibility(`Focus outline ring ${!focusIndicators ? "Enabled" : "Disabled"}`);
                    }}
                    className="text-cyber-blue cursor-pointer"
                  >
                    {focusIndicators ? <ToggleRight className="w-9 h-9" /> : <ToggleLeft className="w-9 h-9 text-gray-600" />}
                  </button>
                </div>

                {/* Voice synthesiser assistance */}
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white">Synthetic Screen Reader Voice</h4>
                    <p className="text-[9px] text-gray-500">Utilises web synthesis queue for structural navigation announcements.</p>
                  </div>
                  <button 
                    onClick={() => {
                      const mode = !voiceAssistance;
                      setVoiceAssistance(mode);
                      if (mode) {
                        setTimeout(() => announceAccessibility("Voice synthesiser assistance initialized."), 200);
                      }
                    }}
                    className="text-cyber-blue cursor-pointer"
                  >
                    {voiceAssistance ? <ToggleRight className="w-9 h-9" /> : <ToggleLeft className="w-9 h-9 text-gray-600" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Simulated Voice Output box */}
            <div className="bg-[#04060b] border border-white/10 rounded-2xl p-4 font-mono text-[10px] space-y-1.5">
              <span className="text-[8px] text-gray-500 uppercase tracking-wider block">Synthetic Audio Readout logs</span>
              <div className="flex items-start space-x-2 bg-black/50 p-2.5 rounded-xl border border-white/5 text-cyber-blue">
                <Volume2 className="w-4 h-4 shrink-0 mt-0.5 animate-pulse" />
                <p className="leading-relaxed">"{screenReaderLog}"</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: DEVELOPER DOCUMENTATION CENTER */}
        {activeTab === "docs" && (
          <div className="space-y-4 animate-fade-in font-mono text-[10px]">
            {/* Engineering Header */}
            <div className="bg-[#0b0d14] border border-white/5 p-4 rounded-2xl space-y-2 text-left">
              <h3 className="text-xs font-bold text-white font-sans flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-cyber-blue" />
                <span>TECHNICAL KNOWLEDGE HUB</span>
              </h3>
              <p className="text-[9px] text-gray-500 font-sans leading-normal">
                Verifiable architectural blueprints, deployment manuals, cryptographic ledger maps, and SRE operations protocols for the Safe Home Chat platform.
              </p>
            </div>

            {/* Doc Categories Selection Bar */}
            <div className="flex flex-wrap gap-1 bg-black/40 p-1.5 rounded-xl border border-white/5">
              {[
                { id: "architecture", label: "ARCHITECTURE", icon: Layers },
                { id: "api", label: "API MANUAL", icon: Radio },
                { id: "database", label: "DATABASE", icon: Database },
                { id: "deployment", label: "DEPLOYMENT", icon: Server },
                { id: "developer", label: "DEVELOPER", icon: Terminal },
                { id: "admin", label: "ADMIN SRE", icon: ShieldAlert },
                { id: "user", label: "USER GUIDE", icon: HelpCircle }
              ].map((docSec) => {
                const IconComponent = docSec.icon;
                return (
                  <button
                    key={docSec.id}
                    onClick={() => {
                      setActiveDocSection(docSec.id as any);
                      announceAccessibility(`Opened documentation tab: ${docSec.label}`);
                    }}
                    className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border text-[8px] font-bold transition-all cursor-pointer ${
                      activeDocSection === docSec.id
                        ? "bg-cyber-blue border-cyber-blue text-black shadow-[0_0_8px_rgba(0,240,255,0.15)] font-extrabold"
                        : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    <IconComponent className="w-3 h-3" />
                    <span>{docSec.label}</span>
                  </button>
                );
              })}
            </div>

            {/* DOCUMENTATION VIEWPORT CONTAINER */}
            <div className="bg-[#080a0f] border border-white/10 rounded-2xl p-4 text-left space-y-3 leading-relaxed">
              
              {/* SECTION 1: ARCHITECTURE GUIDE */}
              {activeDocSection === "architecture" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                      <Layers className="w-4 h-4 text-cyber-blue" />
                      <span>Enterprise Clean Architecture & Offline Sync</span>
                    </h4>
                    <p className="text-[9px] text-gray-500 mt-0.5">High-availability decoupled modular layout with strict zero-knowledge trust boundaries.</p>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-300">
                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">1. Structural System Layers</div>
                      <p>The application is divided into strictly separated architectural domains to ensure modular scalability and simple maintenance:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li><span className="text-cyber-blue font-bold">Presentation Layer (Vite + React SPA):</span> Modular functional screens using state-driven UI boundaries, styled strictly with CSS variables and utility classes.</li>
                        <li><span className="text-cyber-blue font-bold">Business / Logic Domain:</span> Custom React hooks managing secure state machine transformations, AES-256 E2E cryptors, and audio buffers.</li>
                        <li><span className="text-cyber-blue font-bold">Backend API Proxy Server (Node.js + Express):</span> Fully bundled CommonJS single-endpoint server routing and sanitizing secure data schemas.</li>
                        <li><span className="text-cyber-blue font-bold">Database & In-Memory Repositories:</span> Fully audited entities backing offline client state and secure in-memory server stores.</li>
                      </ul>
                    </div>

                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">2. State Sync & Offline Queue Engine</div>
                      <p>To support high-concurrency communications in low-bandwidth or disconnected zones, the system utilizes a custom synchronization mechanism:</p>
                      <ul className="list-decimal pl-4 space-y-1 text-gray-400">
                        <li>Incoming client requests check the active internet connectivity ping. If failed, requests are converted into signed JSON objects and placed in an <span className="text-white font-semibold">Offline Queue</span> inside client-side isolated state storage.</li>
                        <li>A background thread retries pending handshakes with exponential backoff and jitter algorithms.</li>
                        <li>Upon reconnection, a cryptographic merge resolution settles any server-client conflicts (Crypto-Merge) by verifying checksum timelines, preventing out-of-order replay attacks.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: API GUIDE */}
              {activeDocSection === "api" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                      <Radio className="w-4 h-4 text-cyber-blue" />
                      <span>Cryptographic API Integration Manual</span>
                    </h4>
                    <p className="text-[9px] text-gray-500 mt-0.5">Specifications for server endpoint routing, JSON payloads, and encryption handshakes.</p>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-300">
                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-2">
                      <div className="text-white font-bold text-[10px]">1. Essential Administrative APIs</div>
                      
                      <div className="space-y-1 border-t border-white/5 pt-1.5">
                        <div className="font-mono text-cyber-blue font-bold">GET /api/admin/overview</div>
                        <p className="text-gray-400">Returns real-time SRE CPU, memory, database pool status, and metrics. Used by telemetry tools.</p>
                        <div className="text-gray-500 text-[8px]">RESPONSE: &#123; "metrics": &#123; "totalUsers": 15240... &#125;, "systemHealth": &#123; "dbCpuUsagePercent": 12... &#125; &#125;</div>
                      </div>

                      <div className="space-y-1 border-t border-white/5 pt-1.5">
                        <div className="font-mono text-cyber-blue font-bold">POST /api/admin/database/optimize</div>
                        <p className="text-gray-400">Analyzes custom PostgreSQL/SQL execution queries using a lexical parser to advise missing index optimizations.</p>
                        <div className="text-gray-500 text-[8px]">PAYLOAD: &#123; "sql": "SELECT * FROM messages WHERE circle_id = 12" &#125;</div>
                      </div>
                    </div>

                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">2. Communication & Chat APIs</div>
                      <p>All core chat payloads require strict input validations and sanitizations against XSS scripts before broadcast:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li><span className="text-white font-semibold">Sanitization:</span> Message text values convert &lt; and &gt; tags to entities to defend against script insertions.</li>
                        <li><span className="text-white font-semibold">Integrity Keys:</span> Requests must pass an active session hash verified by the server-side memory enclave.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 3: DATABASE GUIDE */}
              {activeDocSection === "database" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                      <Database className="w-4 h-4 text-cyber-blue" />
                      <span>Database Ledger Schemas & Performance</span>
                    </h4>
                    <p className="text-[9px] text-gray-500 mt-0.5">Database tables, indexes, constraints, caching hit rates, and checksum tracking.</p>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-300">
                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-2">
                      <div className="text-white font-bold text-[10px]">1. Main Database Schemas</div>
                      <p>The persistent structure consists of 5 core entities. Integrity constraints prevent orphaned data nodes:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400 font-mono text-[8px]">
                        <li><span className="text-white font-bold">USERS:</span> id (UUID, PK) | pin_hash (PBKDF2) | auth_level (int) | failed_attempts (int) | lock_until (timestamp)</li>
                        <li><span className="text-white font-bold">KEY_ENCLAVE:</span> id (PK) | key_alias (varchar) | cipher_block (text) | checksum_sha256 (varchar, non-nullable)</li>
                        <li><span className="text-white font-bold">CIRCLES:</span> id (PK) | name (varchar) | security_rating (int) | emergency_dispatch (boolean)</li>
                        <li><span className="text-white font-bold">MESSAGES:</span> id (PK) | circle_id (FK) | sender_hash (varchar) | encrypted_data (text) | timestamp (timestamp)</li>
                        <li><span className="text-white font-bold">INCIDENTS:</span> id (PK) | type (varchar) | coordinates (varchar) | status (varchar) | severity (varchar)</li>
                      </ul>
                    </div>

                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">2. Index Optimization & Caching Limits</div>
                      <p>To handle a distributed scaling pipeline for 1 Million+ users without performance decay:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li><span className="text-white font-semibold">Multi-Column Indexes:</span> Created on `circle_id + timestamp` to accelerate message sorting.</li>
                        <li><span className="text-white font-semibold">L2 Caching Layer:</span> In-memory LRU caches preserve the last 50 read items, sustaining database query latencies below 15ms.</li>
                        <li><span className="text-white font-semibold">Security Checksums:</span> SHA-256 integrity checksums are run on DB schema definitions to catch unauthorized alterations immediately.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4: DEPLOYMENT GUIDE */}
              {activeDocSection === "deployment" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                      <Server className="w-4 h-4 text-cyber-blue" />
                      <span>Enterprise Production Deployment Pipeline</span>
                    </h4>
                    <p className="text-[9px] text-gray-500 mt-0.5">Vite build pipelines, esbuild CommonJS bundling, Docker packaging, and server memory allocations.</p>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-300">
                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">1. Dual Production Build Sequence</div>
                      <p>Deploying to production requires running the unified compilation sequence defined in `package.json`:</p>
                      <div className="bg-black p-2 rounded-lg text-cyber-green text-[8px] font-mono leading-tight">
                        npm run build
                      </div>
                      <p className="text-gray-400">This compiles the client-side SPA into static optimize blocks inside `/dist` using Vite, while bundling the backend TypeScript server to a highly optimized, self-contained `/dist/server.cjs` file with esbuild.</p>
                    </div>

                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">2. Container Configuration Specs</div>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li><span className="text-white font-semibold">Container Entrypoint:</span> `node dist/server.cjs` mapping port 3000 dynamically to ingress routing.</li>
                        <li><span className="text-white font-semibold">Memory Allocation:</span> Recommended minimum 1 vCPU and 2GB RAM container allocations. Configure Node with memory heap ceiling parameters: `--max-old-space-size=1536`.</li>
                        <li><span className="text-white font-semibold">PM2 daemon configs:</span> Run with cluster module in production to share load across multi-core systems.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 5: DEVELOPER GUIDE */}
              {activeDocSection === "developer" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                      <Terminal className="w-4 h-4 text-cyber-blue" />
                      <span>Software Engineer & Test Integration Manual</span>
                    </h4>
                    <p className="text-[9px] text-gray-500 mt-0.5">Setting up local debugging flags, testing harnesses, and customizing secure configurations.</p>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-300">
                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">1. Comprehensive Automated Test Suite</div>
                      <p>Safe Home Chat contains an integrated suite of automated test harnesses covering 11 critical validation vectors:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li><span className="text-white font-semibold">Unit Tests:</span> Verifies cryptographic hashing algorithms and PIN generation structures.</li>
                        <li><span className="text-white font-semibold">Widget / Integration Tests:</span> Verifies correct focus layouts and responsive views rendering.</li>
                        <li><span className="text-white font-semibold">Security Audits:</span> Simulated penetration testing vectors including SQL parameter checking.</li>
                      </ul>
                    </div>

                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">2. Environment Variable Bindings (.env)</div>
                      <p>Developer environments must contain the following declarations inside `.env` to operate the secure sandbox:</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-gray-400 font-mono text-[8px]">
                        <li>GEMINI_API_KEY=your_secure_server_key_here</li>
                        <li>NODE_ENV=development</li>
                        <li>SECURE_SESSION_ENCLAVE_SALT=AE89_DF02_C912</li>
                        <li>PORT=3000</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 6: ADMIN GUIDE */}
              {activeDocSection === "admin" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                      <ShieldAlert className="w-4 h-4 text-cyber-blue" />
                      <span>SRE Operations & Logs Redaction Protocol</span>
                    </h4>
                    <p className="text-[9px] text-gray-500 mt-0.5">Monitoring thresholds, zero-knowledge logging, and regional SOS disaster procedures.</p>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-300">
                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">1. SRE Monitoring Alerts & Thresholds</div>
                      <p>Admins must actively track key performance thresholds to preserve high availability:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li><span className="text-white font-semibold">Database CPU:</span> If DB CPU exceeds 85% for more than 3 minutes, automatically spin up read replicas.</li>
                        <li><span className="text-white font-semibold">Memory Heap:</span> RAM usage exceeding 80% initiates automatic container garbage collection.</li>
                        <li><span className="text-white font-semibold">Cache Hit Rate:</span> Maintain a target hit rate of &gt;90% for high-speed offline operations.</li>
                      </ul>
                    </div>

                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">2. Zero-Knowledge Log Redaction</div>
                      <p>All administrative audit logs are compiled under a Strict Zero-Knowledge logging contract. Specific user identifiers and message text data are mathematically redacted client-side before transmission, ensuring unalterable privacy.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 7: USER GUIDE */}
              {activeDocSection === "user" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="border-b border-white/5 pb-2">
                    <h4 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                      <HelpCircle className="w-4 h-4 text-cyber-blue" />
                      <span>Safe Home Chat Operator Instructions</span>
                    </h4>
                    <p className="text-[9px] text-gray-500 mt-0.5">Step-by-step instructions on setting up secure communications and triggering alarms.</p>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-300">
                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">1. Initial Setup: Secure Lock PIN</div>
                      <p>To initialize the security layers of the device container, the operator must set a personalized private Lock PIN:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li>The system employs PBKDF2 cryptography to hash the PIN with an unalterable salt on the native environment.</li>
                        <li>To protect against hardware-level brute-force dictionary attacks, the device enforces an incremental delay backoff. After 5 incorrect attempts, access locks for a period of 15 minutes.</li>
                      </ul>
                    </div>

                    <div className="bg-black/55 p-3 rounded-xl border border-white/5 space-y-1.5">
                      <div className="text-white font-bold text-[10px]">2. Dispatching Emergency SOS Signals</div>
                      <p>In high-risk scenarios, clicking the Emergency SOS trigger in the top panel initiates an immediate regional alarm broadcast:</p>
                      <ul className="list-disc pl-4 space-y-1 text-gray-400">
                        <li>Broadcasting sends out the operator's current location coordinates to all designated circle members.</li>
                        <li>Alarms automatically queue in offline storage if local network signals drop, broadcasting instantly upon restoration of any web signal.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>

      {/* Persistent Audio readout banner on bottom */}
      <div className="absolute bottom-0 left-0 right-0 bg-cyber-dark px-4 py-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono z-40 text-gray-400">
        <span className="flex items-center space-x-1">
          <Terminal className="w-3.5 h-3.5 text-cyber-blue shrink-0" />
          <span>CI Server: localhost:3000</span>
        </span>
        <span className="text-gray-600">Secure SHA-256 Verified</span>
      </div>

    </div>
  );
}
