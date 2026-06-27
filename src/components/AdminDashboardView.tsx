import React, { useState, useMemo } from "react";
import {
  Users, UserX, UserCheck, ShieldAlert, Key, Lock, MessageSquare, Bell, HardDrive,
  HelpCircle, Info, QrCode, ChevronRight, Check, AlertTriangle, Database, Eye, EyeOff,
  Volume2, Globe, Sparkles, RefreshCw, Sliders, Download, Trash2, Cloud, ChevronDown,
  Camera, Phone, UserPlus, Heart, Link, CheckCheck, Play, ArrowRight, Shield, Minimize,
  Maximize, AlertCircle, X, Search, Filter, Ban, ToggleLeft, ToggleRight, Settings,
  Activity, Award, FileText, Smartphone, Clock, PlayCircle, Terminal, HelpCircle as HelpIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdminDashboardViewProps {
  onBack: () => void;
}

// Interfaces for our state variables
interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  status: "active" | "suspended" | "pending";
  isVerified: boolean;
  twoFactorEnabled: boolean;
  pinResetRequested: boolean;
  devices: { device: string; ip: string; location: string; lastSeen: string }[];
  loginHistory: { timestamp: string; ip: string; status: "success" | "failed"; device: string }[];
  reports: { reason: string; reporter: string; timestamp: string }[];
}

interface AdminGroup {
  id: string;
  name: string;
  owner: string;
  memberCount: number;
  isLocked: boolean;
  category: string;
  reportsCount: number;
}

interface AdminCommunity {
  id: string;
  name: string;
  creator: string;
  memberCount: number;
  subscribers: number;
  reportsCount: number;
  postsCount: number;
}

interface ReportedMessage {
  id: string;
  sender: string;
  text: string;
  reason: "Spam" | "Offensive Content" | "Phishing" | "Threats";
  reporter: string;
  timestamp: string;
}

interface SecurityLog {
  id: string;
  type: "login" | "logout" | "device_change" | "password_change" | "pin_change" | "biometric_change" | "backup_event" | "failed_attempt" | "suspicious" | "recovery";
  user: string;
  details: string;
  ip: string;
  timestamp: string;
  severity: "info" | "warning" | "critical";
}

export default function AdminDashboardView({ onBack }: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "groups" | "communities" | "moderation" | "logs" | "database" | "settings">("overview");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- MOCK DATABASE STATE ---

  // 1. Users
  const [users, setUsers] = useState<AdminUser[]>([
    {
      id: "u1",
      name: "Ali Khan",
      username: "ali_khan_secure",
      email: "alikhan@safehome.io",
      status: "active",
      isVerified: true,
      twoFactorEnabled: true,
      pinResetRequested: false,
      devices: [
        { device: "iPhone 15 Pro", ip: "192.168.1.101", location: "Dubai, UAE", lastSeen: "Just now" },
        { device: "MacBook Pro M3", ip: "192.168.1.50", location: "Dubai, UAE", lastSeen: "2 hours ago" }
      ],
      loginHistory: [
        { timestamp: "2026-06-26 14:35", ip: "192.168.1.101", status: "success", device: "iPhone 15 Pro" },
        { timestamp: "2026-06-26 12:12", ip: "192.168.1.50", status: "success", device: "MacBook Pro M3" },
        { timestamp: "2026-06-25 18:20", ip: "192.168.1.101", status: "failed", device: "iPhone 15 Pro" }
      ],
      reports: []
    },
    {
      id: "u2",
      name: "Sara Khan",
      username: "sara_k",
      email: "sara@safehome.io",
      status: "active",
      isVerified: true,
      twoFactorEnabled: false,
      pinResetRequested: true,
      devices: [
        { device: "Samsung S24 Ultra", ip: "94.200.12.8", location: "Abu Dhabi, UAE", lastSeen: "15 mins ago" }
      ],
      loginHistory: [
        { timestamp: "2026-06-26 14:55", ip: "94.200.12.8", status: "success", device: "Samsung S24 Ultra" }
      ],
      reports: [
        { reason: "Suspicious login location trigger", reporter: "Automated IDS", timestamp: "2026-06-25 22:15" }
      ]
    },
    {
      id: "u3",
      name: "John Knox",
      username: "knox_recon",
      email: "knox@cyberdefense.com",
      status: "suspended",
      isVerified: false,
      twoFactorEnabled: true,
      pinResetRequested: false,
      devices: [
        { device: "Linux Workstation", ip: "172.56.23.11", location: "London, UK", lastSeen: "3 days ago" }
      ],
      loginHistory: [
        { timestamp: "2026-06-23 09:12", ip: "172.56.23.11", status: "success", device: "Linux Workstation" }
      ],
      reports: [
        { reason: "Mass group additions trigger", reporter: "Sara Khan", timestamp: "2026-06-23 10:05" }
      ]
    },
    {
      id: "u4",
      name: "Nasty Spammer",
      username: "free_coins_4u",
      email: "spammer@unverified.net",
      status: "active",
      isVerified: false,
      twoFactorEnabled: false,
      pinResetRequested: false,
      devices: [
        { device: "Android Emulator", ip: "45.132.88.24", location: "Unknown Location", lastSeen: "1 hour ago" }
      ],
      loginHistory: [
        { timestamp: "2026-06-26 13:00", ip: "45.132.88.24", status: "success", device: "Android Emulator" },
        { timestamp: "2026-06-26 12:45", ip: "45.132.88.24", status: "failed", device: "Android Emulator" }
      ],
      reports: [
        { reason: "Promoting phishing URL links in public rooms", reporter: "Amelia Security", timestamp: "2026-06-26 13:10" },
        { reason: "Spam advertisements", reporter: "Ali Khan", timestamp: "2026-06-26 13:20" }
      ]
    }
  ]);

  // 2. Groups
  const [groups, setGroups] = useState<AdminGroup[]>([
    { id: "g1", name: "SafeHome Core Devs", owner: "ali_khan_secure", memberCount: 12, isLocked: false, category: "Engineering", reportsCount: 0 },
    { id: "g2", name: "Family Encrypted Link", owner: "sara_k", memberCount: 5, isLocked: false, category: "Personal", reportsCount: 0 },
    { id: "g3", name: "Crypto Intel Alpha", owner: "knox_recon", memberCount: 145, isLocked: true, category: "Finance", reportsCount: 4 },
    { id: "g4", name: "Free Tokens Announcement", owner: "free_coins_4u", memberCount: 220, isLocked: false, category: "Spam Pool", reportsCount: 8 }
  ]);

  // 3. Communities
  const [communities, setCommunities] = useState<AdminCommunity[]>([
    { id: "c1", name: "Dubai Secure Network", creator: "ali_khan_secure", memberCount: 1240, subscribers: 3500, reportsCount: 1, postsCount: 142 },
    { id: "c2", name: "Global Threat Intelligence", creator: "knox_recon", memberCount: 840, subscribers: 1950, reportsCount: 3, postsCount: 95 },
    { id: "c3", name: "Safe Spaces UAE", creator: "sara_k", memberCount: 450, subscribers: 800, reportsCount: 0, postsCount: 34 }
  ]);

  // 4. Reported Messages
  const [reportedMessages, setReportedMessages] = useState<ReportedMessage[]>([
    { id: "m1", sender: "free_coins_4u", text: "🚨 CLICK HERE to get free crypto immediately: https://steal-your-key.com/claim 🚨", reason: "Phishing", reporter: "ali_khan_secure", timestamp: "2026-06-26 13:42" },
    { id: "m2", sender: "knox_recon", text: "I'll upload the zero-day bypass payload to the main branch tonight.", reason: "Offensive Content", reporter: "sara_k", timestamp: "2026-06-25 19:15" },
    { id: "m3", sender: "free_coins_4u", text: "Join my custom circle where we trade gold tokens for free!", reason: "Spam", reporter: "Amelia Security", timestamp: "2026-06-26 14:02" }
  ]);

  // 5. Security Logs
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([
    { id: "l1", type: "failed_attempt", user: "free_coins_4u", details: "Failed login from unverified IP range. Checksum mismatch.", ip: "45.132.88.24", timestamp: "2026-06-26 15:02:14", severity: "warning" },
    { id: "l2", type: "suspicious", user: "knox_recon", details: "Security clearance level downgraded by Admin.", ip: "127.0.0.1", timestamp: "2026-06-26 14:58:30", severity: "info" },
    { id: "l3", type: "login", user: "ali_khan_secure", details: "Successful E2E cryptographically verified authentication key verified.", ip: "192.168.1.101", timestamp: "2026-06-26 14:35:11", severity: "info" },
    { id: "l4", type: "failed_attempt", user: "ali_khan_secure", details: "Password verification check failure - invalid HMAC signature.", ip: "192.168.1.101", timestamp: "2026-06-25 18:20:00", severity: "warning" },
    { id: "l5", type: "device_change", user: "sara_k", details: "New mobile device recognized on local cellular relay.", ip: "94.200.12.8", timestamp: "2026-06-25 12:15:33", severity: "info" },
    { id: "l6", type: "suspicious", user: "free_coins_4u", details: "Automated Intrusion Detection system flagged potential spam payload.", ip: "45.132.88.24", timestamp: "2026-06-26 13:55:12", severity: "critical" },
    { id: "l7", type: "backup_event", user: "ali_khan_secure", details: "Successfully encrypted & signed cloud sync backup archive complete.", ip: "192.168.1.50", timestamp: "2026-06-26 10:14:05", severity: "info" },
    { id: "l8", type: "pin_change", user: "sara_k", details: "Emergency dynamic PIN override initiated.", ip: "94.200.12.8", timestamp: "2026-06-24 08:33:10", severity: "warning" }
  ]);

  // --- QUERY / FILTER STATES ---
  const [userSearch, setUserSearch] = useState("");
  const [userFilter, setUserFilter] = useState<"all" | "active" | "suspended">("all");
  const [groupSearch, setGroupSearch] = useState("");
  const [communitySearch, setCommunitySearch] = useState("");
  const [logTypeFilter, setLogTypeFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  // --- SYSTEM SETTINGS CONFIG ---
  const [sysConfig, setSysConfig] = useState({
    appName: "Safe Home Chat",
    theme: "neon",
    maintenanceMode: false,
    openRegistration: true,
    backupSchedule: "Daily (02:00 UTC)",
    maxFileSize: "50MB",
    spamThreshold: "95%",
    termsUrl: "/terms-of-service",
    privacyUrl: "/privacy-policy"
  });

  // --- DATABASE OPTIMIZATION STATE ---
  const [dbOptimizations, setDbOptimizations] = useState({
    indexes: [
      { table: "messages", name: "idx_messages_chat_timestamp", columns: "chat_id, timestamp DESC", status: "Active", size: "45.2 MB" },
      { table: "users", name: "idx_users_username_uniq", columns: "username UNIQUE", status: "Active", size: "2.1 MB" },
      { table: "calls", name: "idx_calls_participants", columns: "sender_id, receiver_id", status: "Active", size: "12.8 MB" },
      { table: "devices", name: "idx_devices_user_id", columns: "user_id, last_seen", status: "Recommended", size: "0 MB" }
    ],
    queryLatency: "14ms average",
    cacheHitRate: "94.8% hit rate",
    totalPoolConnections: "45 active / 100 max",
    slowQueries: [
      { sql: "SELECT * FROM messages WHERE text ILIKE '%crypto%' ORDER BY timestamp DESC LIMIT 50;", latency: "245ms", recommendation: "Create composite index on text, timestamp or enable full-text indexing." }
    ],
    explainOutput: ""
  });
  const [explainSqlInput, setExplainSqlInput] = useState("SELECT * FROM messages JOIN users ON messages.sender_id = users.id WHERE users.status = 'active';");

  const runExplainAnalyze = () => {
    setDbOptimizations(prev => ({
      ...prev,
      explainOutput: `EXPLAIN ANALYZE result:\n------------------------------------------------------------\nNested Loop Join  (cost=0.28..12.54 rows=15 width=512) (actual time=0.042..1.120 rows=45 loops=1)\n  ->  Index Scan using idx_users_status on users  (cost=0.14..4.30 rows=5 width=128) (actual time=0.015..0.084 rows=3 loops=1)\n        Filter: (status = 'active'::text)\n  ->  Index Scan using idx_messages_sender_id on messages  (cost=0.14..1.45 rows=3 width=384) (actual time=0.008..0.320 rows=15 loops=3)\n        Index Cond: (sender_id = users.id)\nPlanning Time: 0.185 ms\nExecution Time: 1.185 ms\n------------------------------------------------------------\n⚡ CACHE HIT ON SCHEMAS - Query successfully optimized using index idx_messages_sender_id.`
    }));
    showToast("✓ Query parsed & EXPLAIN ANALYZE simulated in PostgreSQL optimizer engine.");
  };

  // --- ACTIONS ---

  // User Actions
  const handleToggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === "active" ? "suspended" : "active";
        showToast(`User ${u.username} has been ${nextStatus}.`);
        // Log action
        const newLog: SecurityLog = {
          id: `l_${Date.now()}`,
          type: "suspicious",
          user: u.username,
          details: `User status set to ${nextStatus} by Administrator.`,
          ip: "127.0.0.1",
          timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
          severity: nextStatus === "suspended" ? "warning" : "info"
        };
        setSecurityLogs(logs => [newLog, ...logs]);
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const handleVerifyUser = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextVerified = !u.isVerified;
        showToast(`Verification badge ${nextVerified ? "granted to" : "revoked from"} ${u.name}.`);
        return { ...u, isVerified: nextVerified };
      }
      return u;
    }));
  };

  const handleResetPassword = (username: string) => {
    showToast(`✓ E2E cryptographically secure password reset token transmitted to ${username}.`);
    const newLog: SecurityLog = {
      id: `l_${Date.now()}`,
      type: "password_change",
      user: username,
      details: "Admin triggered remote password reset procedure.",
      ip: "127.0.0.1",
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      severity: "warning"
    };
    setSecurityLogs(logs => [newLog, ...logs]);
  };

  const handleResetPin = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        showToast(`✓ Remote PIN wipe initiated. User will be prompted to register new credentials.`);
        return { ...u, pinResetRequested: false };
      }
      return u;
    }));
  };

  const handleResetTwoFactor = (username: string) => {
    setUsers(prev => prev.map(u => {
      if (u.username === username) {
        showToast(`✓ Two-Factor Secret wiped remotely for ${username}.`);
        return { ...u, twoFactorEnabled: false };
      }
      return u;
    }));
  };

  const handleDeleteUser = (userId: string, username: string) => {
    if (confirm(`Are you absolutely sure you want to permanently delete user ${username}? This is an irreversible operational database purge.`)) {
      setUsers(prev => prev.filter(u => u.id !== userId));
      showToast(`✓ User ${username} and all matching metadata keys purged.`);
    }
  };

  // Group Actions
  const handleToggleLockGroup = (groupId: string) => {
    setGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        const nextState = !g.isLocked;
        showToast(`Group chat '${g.name}' is now ${nextState ? "LOCKED" : "UNLOCKED"}.`);
        return { ...g, isLocked: nextState };
      }
      return g;
    }));
  };

  const handleDeleteGroup = (groupId: string, name: string) => {
    if (confirm(`Permanently destroy group chat ${name}? This will purge messages for all members.`)) {
      setGroups(prev => prev.filter(g => g.id !== groupId));
      showToast(`Purged group ${name} and related relational hashes.`);
    }
  };

  // Community Actions
  const handleDeleteCommunity = (comId: string, name: string) => {
    if (confirm(`Permanently delete Community Circle '${name}'?`)) {
      setCommunities(prev => prev.filter(c => c.id !== comId));
      showToast(`✓ Cleaned up community circle channel: ${name}`);
    }
  };

  // Reported Message Actions
  const handleResolveMessageReport = (messageId: string, action: "keep" | "delete" | "suspend") => {
    const report = reportedMessages.find(m => m.id === messageId);
    if (!report) return;

    if (action === "keep") {
      showToast("Report dismissed. Message retained.");
    } else if (action === "delete") {
      showToast(`Purged message by ${report.sender} due to Content Policy breach.`);
    } else if (action === "suspend") {
      setUsers(prev => prev.map(u => u.username === report.sender ? { ...u, status: "suspended" as const } : u));
      showToast(`Suspended sender ${report.sender} and purged reported message contents.`);
    }

    setReportedMessages(prev => prev.filter(m => m.id !== messageId));
  };

  // --- STATISTICS COMPUTATIONS ---
  const activeUsersCount = useMemo(() => users.filter(u => u.status === "active").length, [users]);
  const onlineUsersCount = useMemo(() => 3, []); // Ali, Sara and unverified spammer simulating active web sockets
  const verifiedUsersCount = useMemo(() => users.filter(u => u.isVerified).length, [users]);

  // --- FILTERED DATA LISTS ---
  const filteredUsersList = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.username.toLowerCase().includes(userSearch.toLowerCase());
      const matchesFilter = userFilter === "all" ? true : u.status === userFilter;
      return matchesSearch && matchesFilter;
    });
  }, [users, userSearch, userFilter]);

  const filteredGroupsList = useMemo(() => {
    return groups.filter(g => g.name.toLowerCase().includes(groupSearch.toLowerCase()) || g.owner.toLowerCase().includes(groupSearch.toLowerCase()));
  }, [groups, groupSearch]);

  const filteredCommunitiesList = useMemo(() => {
    return communities.filter(c => c.name.toLowerCase().includes(communitySearch.toLowerCase()));
  }, [communities, communitySearch]);

  const filteredLogsList = useMemo(() => {
    return securityLogs.filter(log => logTypeFilter === "all" ? true : log.type === logTypeFilter);
  }, [securityLogs, logTypeFilter]);

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200 font-sans relative select-none">
      
      {/* Dynamic Toast System */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-4 left-4 right-4 z-50 p-3 bg-cyber-dark border border-cyber-blue rounded-xl flex items-center space-x-2.5 shadow-[0_0_15px_rgba(0,240,255,0.25)]"
          >
            <Shield className="w-5 h-5 text-cyber-blue shrink-0 animate-pulse" />
            <span className="text-[11px] font-mono text-gray-100">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Panel Header */}
      <div className="px-5 py-4 border-b border-white/5 bg-cyber-dark flex items-center justify-between select-none">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 rounded-lg bg-cyber-blue text-black shadow-[0_0_10px_rgba(0,240,255,0.3)]">
            <Activity className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h1 className="text-sm font-black text-white tracking-widest uppercase">TACTICAL COMMAND PANEL</h1>
            <p className="text-[8px] font-mono text-gray-500">Root Node: {sysConfig.appName} v2.5.0</p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="p-1 px-3 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-mono text-gray-400 hover:text-white transition-colors flex items-center space-x-1 border border-white/10"
        >
          <X className="w-3.5 h-3.5" />
          <span>EXIT PANEL</span>
        </button>
      </div>

      {/* Scrollable Sub-Navigation Tabs */}
      <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none px-4 py-2 border-b border-white/5 bg-cyber-black">
        {[
          { id: "overview", label: "Stats", icon: Activity },
          { id: "users", label: "Users", icon: Users },
          { id: "groups", label: "Groups", icon: MessageSquare },
          { id: "communities", label: "Circles", icon: Globe },
          { id: "moderation", label: "Moderation", icon: ShieldAlert },
          { id: "logs", label: "Logs", icon: Terminal },
          { id: "database", label: "SQL", icon: Database },
          { id: "settings", label: "Config", icon: Settings }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono shrink-0 flex items-center space-x-1.5 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-cyber-blue/15 border border-cyber-blue text-cyber-blue shadow-[0_0_10px_rgba(0,240,255,0.1)]"
                  : "bg-white/5 border border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Canvas */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">

        {/* Tab 1: Dashboard Overview */}
        {activeTab === "overview" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-left space-y-1">
                <span className="text-[8px] font-mono text-gray-500 uppercase block tracking-wider">Total Registers</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-black text-white">{users.length}</span>
                  <span className="text-[8px] font-mono text-cyber-green font-bold">+15% w/w</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-left space-y-1">
                <span className="text-[8px] font-mono text-gray-500 uppercase block tracking-wider">Active Cryptos</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-black text-cyber-green">{activeUsersCount}</span>
                  <span className="text-[8px] font-mono text-gray-400">Verified: {verifiedUsersCount}</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-left space-y-1">
                <span className="text-[8px] font-mono text-gray-500 uppercase block tracking-wider">Online Channels</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-lg font-black text-cyber-blue">{onlineUsersCount}</span>
                  <span className="text-[8px] font-mono text-cyber-blue animate-pulse">● LIVE WS</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-left space-y-1">
                <span className="text-[8px] font-mono text-gray-500 uppercase block tracking-wider">Storage Capacity</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-gray-200">1.2TB / 5TB</span>
                  <span className="text-[8px] font-mono text-gray-400">24% full</span>
                </div>
              </div>
            </div>

            {/* Quick Server Health Monitors */}
            <div className="p-4 rounded-3xl bg-cyber-dark border border-white/5 text-left space-y-3">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">INFRASTRUCTURE TELEMETRY</span>
              
              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between text-[10px] text-gray-400 font-mono mb-1">
                    <span>Database CPU Load</span>
                    <span className="text-cyber-green font-bold">12%</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-cyber-green rounded-full" style={{ width: "12%" }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] text-gray-400 font-mono mb-1">
                    <span>RAM Heap Usage (3.2 GB Allocation)</span>
                    <span className="text-yellow-400 font-bold">45%</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-400 rounded-full" style={{ width: "45%" }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 border-t border-white/5 text-[10px] font-mono text-gray-400">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-cyber-green rounded-full" />
                    <span>Postgres Pool: {dbOptimizations.totalPoolConnections}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-1.5 h-1.5 bg-cyber-blue rounded-full" />
                    <span>Latency: {dbOptimizations.queryLatency}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated charts stats widgets */}
            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 text-left space-y-3">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">MESSAGE FREQUENCY (7D ANALYSIS)</span>
              
              {/* Simple visual bar graph representation */}
              <div className="flex items-end justify-between h-20 pt-2 px-1">
                {[45, 60, 52, 78, 85, 95, 110].map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center space-y-1 w-full">
                    <div className="w-4 bg-gradient-to-t from-cyber-blue/40 to-cyber-blue rounded-t" style={{ height: `${val / 1.5}%` }} />
                    <span className="text-[8px] font-mono text-gray-500">Day {idx + 1}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-center text-gray-500 font-mono pt-1.5 border-t border-white/5">
                Total processed E2E signals: 1,245,892 messages
              </p>
            </div>

            {/* Quick Security Events Banner */}
            <div className="p-3.5 rounded-2xl bg-cyber-red/10 border border-cyber-red/20 text-left flex items-start space-x-3">
              <ShieldAlert className="w-5 h-5 text-cyber-red shrink-0 mt-0.5 animate-pulse" />
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-cyber-red block">THREAT DETECTED IN LOGS</span>
                <p className="text-[9px] text-gray-400 leading-relaxed">
                  Automated firewalls blocked 4 failed biometric verification checks from terminal IP 45.132.88.24 in the last 15 minutes.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 2: User Management */}
        {activeTab === "users" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3.5">
            
            {/* Search and Filters */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4.5 h-4.5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user record base..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/50"
                />
              </div>

              <div className="flex space-x-1.5">
                {(["all", "active", "suspended"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setUserFilter(filter)}
                    className={`px-3 py-1 rounded-full text-[9px] font-bold font-mono tracking-wider uppercase cursor-pointer transition-all ${
                      userFilter === filter
                        ? "bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/30"
                        : "bg-white/5 text-gray-400"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Users List */}
            <div className="space-y-2">
              {filteredUsersList.map((user) => (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-cyber-blue/40 hover:bg-white/10 transition-all text-left cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-cyber-dark border border-white/10 flex items-center justify-center font-bold text-cyber-blue text-xs uppercase">
                          {user.name.charAt(0)}
                        </div>
                        {user.isVerified && (
                          <span className="absolute -bottom-0.5 -right-0.5 p-0.5 bg-cyber-blue rounded-full text-black">
                            <CheckCheck className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{user.name}</h4>
                        <p className="text-[9px] font-mono text-gray-500">@{user.username}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      {user.status === "suspended" ? (
                        <span className="px-2 py-0.5 bg-cyber-red/10 border border-cyber-red/30 rounded-full text-[8px] font-mono font-bold text-cyber-red">
                          SUSPENDED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-cyber-green/10 border border-cyber-green/30 rounded-full text-[8px] font-mono font-bold text-cyber-green">
                          ACTIVE
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                    </div>
                  </div>

                  {/* Summary labels */}
                  <div className="grid grid-cols-3 gap-1.5 text-[8px] font-mono text-gray-400 border-t border-white/5 pt-2">
                    <div>
                      <span className="text-gray-600 block uppercase font-bold">2FA Shield</span>
                      <span className={user.twoFactorEnabled ? "text-cyber-green" : "text-yellow-500"}>
                        {user.twoFactorEnabled ? "ENABLED" : "DISABLED"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600 block uppercase font-bold">Devices</span>
                      <span>{user.devices.length} verified</span>
                    </div>
                    <div>
                      <span className="text-gray-600 block uppercase font-bold">Alert Logs</span>
                      <span className={user.reports.length > 0 ? "text-cyber-red" : "text-gray-500"}>
                        {user.reports.length} pending
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected User Details Drawer Modal */}
            <AnimatePresence>
              {selectedUser && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-end justify-center"
                >
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    className="bg-cyber-dark border-t border-white/10 rounded-t-[32px] w-full max-w-md max-h-[90%] overflow-y-auto p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <div className="text-left">
                        <span className="text-[9px] font-mono text-cyber-blue block uppercase font-black">USER ENCRYPTION KEY DOSSIER</span>
                        <h3 className="text-sm font-bold text-white">{selectedUser.name} Dossier</h3>
                      </div>
                      <button
                        onClick={() => setSelectedUser(null)}
                        className="p-1 rounded-full bg-white/5 text-gray-400"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Operational Commands */}
                    <div className="space-y-2 text-left">
                      <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-wider">COMMAND OPERATIONS</span>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleToggleUserStatus(selectedUser.id)}
                          className={`p-2.5 rounded-xl border text-[10px] font-mono font-bold text-center transition-colors cursor-pointer flex items-center justify-center space-x-1.5 ${
                            selectedUser.status === "suspended"
                              ? "bg-cyber-green/10 border-cyber-green/20 text-cyber-green"
                              : "bg-cyber-red/10 border-cyber-red/20 text-cyber-red"
                          }`}
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>{selectedUser.status === "suspended" ? "RE-ACTIVATE USER" : "SUSPEND USER"}</span>
                        </button>

                        <button
                          onClick={() => handleVerifyUser(selectedUser.id)}
                          className="p-2.5 rounded-xl border border-cyber-blue/20 bg-cyber-blue/10 text-cyber-blue text-[10px] font-mono font-bold text-center transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>{selectedUser.isVerified ? "REVOKE BADGE" : "GRANT BADGE"}</span>
                        </button>

                        <button
                          onClick={() => handleResetPassword(selectedUser.username)}
                          className="p-2.5 rounded-xl border border-white/5 bg-white/5 text-gray-300 text-[10px] font-mono font-bold text-center transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <Key className="w-3.5 h-3.5" />
                          <span>RESET PASSWORD</span>
                        </button>

                        <button
                          onClick={() => handleResetPin(selectedUser.id)}
                          className="p-2.5 rounded-xl border border-white/5 bg-white/5 text-gray-300 text-[10px] font-mono font-bold text-center transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                          <span>WIPE DEVICE PIN</span>
                        </button>

                        <button
                          onClick={() => handleResetTwoFactor(selectedUser.username)}
                          className="p-2.5 rounded-xl border border-white/5 bg-white/5 text-gray-300 text-[10px] font-mono font-bold text-center transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>RESET 2FA KEY</span>
                        </button>

                        <button
                          onClick={() => {
                            const username = selectedUser.username;
                            const id = selectedUser.id;
                            setSelectedUser(null);
                            handleDeleteUser(id, username);
                          }}
                          className="p-2.5 rounded-xl border border-cyber-red/20 bg-cyber-red/20 text-cyber-red text-[10px] font-mono font-bold text-center transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>PURGE DATABASE</span>
                        </button>
                      </div>
                    </div>

                    {/* Verified Devices */}
                    <div className="space-y-2 text-left">
                      <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-wider">AUTHORIZED HANDSETS</span>
                      <div className="space-y-1.5">
                        {selectedUser.devices.map((dev, dIdx) => (
                          <div key={dIdx} className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs font-mono">
                            <div>
                              <span className="text-white block font-sans font-bold">{dev.device}</span>
                              <span className="text-[8px] text-gray-500 block uppercase">{dev.ip} • {dev.location}</span>
                            </div>
                            <span className="text-[8px] text-cyber-blue font-bold uppercase">{dev.lastSeen}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent Authentication logs */}
                    <div className="space-y-2 text-left">
                      <span className="text-[9px] font-mono text-gray-500 block uppercase tracking-wider">AUTH ACCESS HISTORY</span>
                      <div className="space-y-1.5 font-mono text-[9px]">
                        {selectedUser.loginHistory.map((history, hIdx) => (
                          <div key={hIdx} className="p-2 rounded-lg bg-white/5 flex justify-between items-center text-gray-400">
                            <div>
                              <span className="text-gray-300 block">{history.timestamp}</span>
                              <span className="text-gray-500 block uppercase">{history.device} • IP: {history.ip}</span>
                            </div>
                            <span className={history.status === "success" ? "text-cyber-green font-bold uppercase" : "text-cyber-red font-bold uppercase"}>
                              {history.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        )}

        {/* Tab 3: Group Management */}
        {activeTab === "groups" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3.5">
            <div className="relative">
              <Search className="w-4.5 h-4.5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                placeholder="Search group chats..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/50"
              />
            </div>

            <div className="space-y-2">
              {filteredGroupsList.map((group) => (
                <div key={group.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-left space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                        <span>{group.name}</span>
                        {group.isLocked && <Lock className="w-3 h-3 text-yellow-400" />}
                      </h4>
                      <p className="text-[9px] font-mono text-gray-500">Owner: @{group.owner} • Category: {group.category}</p>
                    </div>
                    <span className="text-[10px] font-mono text-cyber-blue font-bold bg-cyber-blue/10 px-2 py-0.5 rounded border border-cyber-blue/20">
                      {group.memberCount} Members
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2.5 border-t border-white/5">
                    <span className="text-[8px] font-mono text-cyber-red uppercase font-bold">
                      {group.reportsCount > 0 ? `🚨 flagged: ${group.reportsCount} Reports` : "✓ Secure channel"}
                    </span>
                    <div className="flex space-x-1.5">
                      <button
                        onClick={() => handleToggleLockGroup(group.id)}
                        className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded border cursor-pointer ${
                          group.isLocked
                            ? "bg-yellow-400/10 border-yellow-400/20 text-yellow-400"
                            : "bg-white/5 border-white/10 text-gray-400"
                        }`}
                      >
                        {group.isLocked ? "Unlock Group" : "Lock Group"}
                      </button>
                      <button
                        onClick={() => handleDeleteGroup(group.id, group.name)}
                        className="px-2.5 py-1 bg-cyber-red/10 border border-cyber-red/20 text-cyber-red text-[9px] font-mono font-bold rounded cursor-pointer"
                      >
                        Nuke
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tab 4: Community Management */}
        {activeTab === "communities" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3.5">
            <div className="relative">
              <Search className="w-4.5 h-4.5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value)}
                placeholder="Search Community Circles..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-200 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              {filteredCommunitiesList.map((circle) => (
                <div key={circle.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-left space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-white">{circle.name}</h4>
                      <p className="text-[9px] font-mono text-gray-500">Curated by @{circle.creator}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteCommunity(circle.id, circle.name)}
                      className="p-1 text-cyber-red bg-cyber-red/10 border border-cyber-red/20 rounded cursor-pointer hover:bg-cyber-red hover:text-black"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-2.5 text-center">
                    <div className="bg-black/30 p-1.5 rounded-xl">
                      <span className="text-[8px] font-mono text-gray-500 block uppercase font-bold">Subscribers</span>
                      <span className="text-xs font-bold text-white font-mono">{circle.subscribers}</span>
                    </div>
                    <div className="bg-black/30 p-1.5 rounded-xl">
                      <span className="text-[8px] font-mono text-gray-500 block uppercase font-bold">Published</span>
                      <span className="text-xs font-bold text-white font-mono">{circle.postsCount} posts</span>
                    </div>
                    <div className="bg-black/30 p-1.5 rounded-xl">
                      <span className="text-[8px] font-mono text-gray-500 block uppercase font-bold">Violations</span>
                      <span className={`text-xs font-bold font-mono ${circle.reportsCount > 0 ? "text-cyber-red" : "text-cyber-green"}`}>
                        {circle.reportsCount} reported
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tab 5: Content Moderation */}
        {activeTab === "moderation" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3.5 text-left">
            
            <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
              <ShieldAlert className="w-4 h-4 text-cyber-red shrink-0" />
              <span className="text-[10px] font-mono text-white font-black uppercase">PENDING MODERATION PIPELINE</span>
            </div>

            {reportedMessages.length > 0 ? (
              <div className="space-y-2.5">
                {reportedMessages.map((report) => (
                  <div key={report.id} className="p-3.5 rounded-2xl bg-white/5 border border-cyber-red/25 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <div>
                        <span className="text-gray-500">Sender: </span>
                        <span className="text-cyber-red font-bold">@{report.sender}</span>
                      </div>
                      <span className="px-2 py-0.5 bg-cyber-red/10 text-cyber-red rounded border border-cyber-red/20 uppercase font-black text-[8px]">
                        {report.reason}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                      <p className="text-[10.5px] leading-relaxed text-gray-300 font-mono italic">
                        "{report.text}"
                      </p>
                    </div>

                    <div className="flex justify-between items-center text-[9px] font-mono border-t border-white/5 pt-2.5">
                      <span className="text-gray-500">Reporter: @{report.reporter}</span>
                      
                      <div className="flex space-x-1.5">
                        <button
                          onClick={() => handleResolveMessageReport(report.id, "keep")}
                          className="px-2 py-1 bg-white/5 text-gray-400 font-bold rounded cursor-pointer hover:text-white"
                        >
                          Dismiss
                        </button>
                        <button
                          onClick={() => handleResolveMessageReport(report.id, "delete")}
                          className="px-2 py-1 bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 font-bold rounded cursor-pointer"
                        >
                          Wipe Text
                        </button>
                        <button
                          onClick={() => handleResolveMessageReport(report.id, "suspend")}
                          className="px-2 py-1 bg-cyber-red/20 border border-cyber-red/30 text-cyber-red font-bold rounded cursor-pointer"
                        >
                          Suspend User
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center select-none">
                <Check className="w-10 h-10 text-cyber-green mb-3 animate-pulse" />
                <h3 className="text-sm font-semibold text-gray-400">Moderation pipeline clean</h3>
                <p className="text-xs text-gray-600 mt-1">No reported payloads pending cryptanalysis or human action.</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 6: Security logs */}
        {activeTab === "logs" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3.5 text-left">
            
            {/* Filter select menu */}
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono text-gray-500 uppercase">LOG SEVERITY TYPE:</span>
              <select
                value={logTypeFilter}
                onChange={(e) => setLogTypeFilter(e.target.value)}
                className="bg-cyber-black border border-white/10 rounded-lg text-[10px] font-mono p-1 px-2 text-white"
              >
                <option value="all">ALL SECURITY TYPES</option>
                <option value="login">AUTHENTICATION SUCCESS</option>
                <option value="failed_attempt">FAILED ATTEMPTS</option>
                <option value="suspicious">SUSPICIOUS ACTIVITIES</option>
                <option value="pin_change">PIN ACTIONS</option>
                <option value="backup_event">BACKUP EVENTS</option>
              </select>
            </div>

            {/* Audit Logs list */}
            <div className="space-y-2 font-mono">
              {filteredLogsList.map((log) => (
                <div
                  key={log.id}
                  className={`p-2.5 rounded-xl border flex flex-col space-y-1 ${
                    log.severity === "critical"
                      ? "bg-red-950/15 border-red-500/30"
                      : log.severity === "warning"
                      ? "bg-yellow-950/15 border-yellow-500/30"
                      : "bg-white/5 border-white/10"
                  }`}
                >
                  <div className="flex justify-between items-center text-[8px] text-gray-500">
                    <span>{log.timestamp}</span>
                    <span className={`font-bold uppercase ${
                      log.severity === "critical" ? "text-red-500" : log.severity === "warning" ? "text-yellow-400" : "text-cyber-blue"
                    }`}>
                      [{log.type}]
                    </span>
                  </div>

                  <p className="text-[9.5px] leading-relaxed text-gray-300">
                    <span className="text-white font-bold">@{log.user}:</span> {log.details}
                  </p>

                  <span className="text-[7.5px] text-gray-600 uppercase text-right">Terminal Source: {log.ip}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tab 7: Database & Performance Optimizations */}
        {activeTab === "database" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-left">
            
            <div className="p-4 rounded-3xl bg-cyber-dark border border-white/5 space-y-3">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">DATABASE CONSTRAINTS & SCHEMAS</span>
              
              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>Drizzle Schema Version:</span>
                  <span className="text-white font-bold">v3.12 (PostgreSQL)</span>
                </div>
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>Cache hit ratio:</span>
                  <span className="text-cyber-green font-bold">{dbOptimizations.cacheHitRate}</span>
                </div>
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>Query pool size:</span>
                  <span className="text-cyber-blue font-bold">{dbOptimizations.totalPoolConnections}</span>
                </div>
              </div>
            </div>

            {/* Indexes Table */}
            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 space-y-3">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">INDEX OPTIMIZATION</span>
              
              <div className="space-y-2">
                {dbOptimizations.indexes.map((idx, index) => (
                  <div key={index} className="p-2 bg-black/40 border border-white/5 rounded-xl flex items-center justify-between text-[10px] font-mono">
                    <div className="text-left min-w-0">
                      <span className="text-white block font-bold truncate">{idx.name}</span>
                      <span className="text-[8px] text-gray-500 block truncate">ON {idx.table} ({idx.columns})</span>
                    </div>
                    
                    <div className="text-right shrink-0">
                      {idx.status === "Recommended" ? (
                        <button
                          onClick={() => {
                            setDbOptimizations(prev => ({
                              ...prev,
                              indexes: prev.indexes.map(i => i.name === idx.name ? { ...i, status: "Active", size: "1.4 MB" } : i)
                            }));
                            showToast(`✓ Database index ${idx.name} constructed successfully!`);
                          }}
                          className="px-2 py-0.5 bg-yellow-400 text-black font-bold text-[8px] rounded"
                        >
                          CREATE
                        </button>
                      ) : (
                        <span className="text-cyber-green font-bold text-[8px] uppercase">Active ({idx.size})</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Slow Queries Logs */}
            <div className="p-4 rounded-3xl bg-cyber-dark border border-white/5 space-y-3">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">SLOW QUERY ANALYST</span>
              
              {dbOptimizations.slowQueries.map((q, qidx) => (
                <div key={qidx} className="space-y-1.5 p-2 bg-yellow-950/10 border border-yellow-500/20 rounded-xl font-mono text-[9px]">
                  <div className="flex justify-between font-bold text-yellow-500">
                    <span>SQL LOG #{qidx + 1}</span>
                    <span>{q.latency}</span>
                  </div>
                  <code className="block bg-black/60 p-1.5 rounded text-gray-300 overflow-x-auto break-all">{q.sql}</code>
                  <p className="text-[8px] text-gray-400">💡 {q.recommendation}</p>
                </div>
              ))}
            </div>

            {/* Explain execution simulator */}
            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 space-y-3">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">SQL QUERY PLANNER (EXPLAIN ANALYZE)</span>
              
              <textarea
                value={explainSqlInput}
                onChange={(e) => setExplainSqlInput(e.target.value)}
                className="w-full h-16 bg-cyber-black border border-white/10 rounded-xl p-2.5 text-xs text-cyber-green font-mono focus:outline-none"
              />

              <button
                onClick={runExplainAnalyze}
                className="w-full py-2 bg-cyber-blue text-black font-bold font-mono text-[10px] rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>EXPLAIN ANALYZE PLANNER</span>
              </button>

              {dbOptimizations.explainOutput && (
                <pre className="p-2.5 bg-black/60 rounded-xl border border-white/5 text-[8.5px] text-gray-400 font-mono whitespace-pre-wrap overflow-x-auto">
                  {dbOptimizations.explainOutput}
                </pre>
              )}
            </div>
          </motion.div>
        )}

        {/* Tab 8: System Settings */}
        {activeTab === "settings" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-left">
            
            <div className="p-4 rounded-3xl bg-white/5 border border-white/10 space-y-3 text-xs">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">CORE PROPERTIES</span>
              
              <div className="space-y-3">
                <div>
                  <label className="text-[8px] font-mono text-gray-500 block uppercase mb-1">Global Application Title</label>
                  <input
                    type="text"
                    value={sysConfig.appName}
                    onChange={(e) => setSysConfig({ ...sysConfig, appName: e.target.value })}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-[8px] font-mono text-gray-500 block uppercase mb-1">Backup Synchronization Schedule</label>
                  <input
                    type="text"
                    value={sysConfig.backupSchedule}
                    onChange={(e) => setSysConfig({ ...sysConfig, backupSchedule: e.target.value })}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 text-white"
                  />
                </div>

                {/* Maintenance Mode Toggle */}
                <div className="flex items-center justify-between border-t border-white/5 pt-3">
                  <div>
                    <span className="font-semibold block text-gray-200">System Maintenance Mode</span>
                    <span className="text-[8px] text-gray-500">Route all user screens to generic offline screen</span>
                  </div>
                  <button
                    onClick={() => {
                      setSysConfig(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }));
                      showToast(`System maintenance mode set to ${!sysConfig.maintenanceMode ? "ENABLED" : "DISABLED"}`);
                    }}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${sysConfig.maintenanceMode ? "bg-cyber-red" : "bg-white/10"}`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black transition-transform ${sysConfig.maintenanceMode ? "translate-x-4.5" : "translate-x-0"}`} />
                  </button>
                </div>

                {/* Registrations Switch */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold block text-gray-200">Open Public Registrations</span>
                    <span className="text-[8px] text-gray-500">Allow new clients to complete Auth View</span>
                  </div>
                  <button
                    onClick={() => {
                      setSysConfig(prev => ({ ...prev, openRegistration: !prev.openRegistration }));
                      showToast(`New registrations set to ${!sysConfig.openRegistration ? "ALLOWED" : "BLOCKED"}`);
                    }}
                    className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${sysConfig.openRegistration ? "bg-cyber-green" : "bg-white/10"}`}
                  >
                    <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black transition-transform ${sysConfig.openRegistration ? "translate-x-4.5" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Policy Prompts */}
            <div className="p-4 rounded-3xl bg-cyber-dark border border-white/5 space-y-3 text-xs">
              <span className="text-[9px] font-mono text-gray-400 block tracking-widest uppercase font-semibold">LEGAL DISCLOSURE STRINGS</span>
              
              <div className="space-y-2.5">
                <div>
                  <span className="text-[8px] font-mono text-gray-500 block uppercase mb-1">Terms of Service URL Endpoint</span>
                  <input
                    type="text"
                    value={sysConfig.termsUrl}
                    onChange={(e) => setSysConfig({ ...sysConfig, termsUrl: e.target.value })}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-2.5 py-1 text-white font-mono"
                  />
                </div>
                <div>
                  <span className="text-[8px] font-mono text-gray-500 block uppercase mb-1">Privacy Policy URL Endpoint</span>
                  <input
                    type="text"
                    value={sysConfig.privacyUrl}
                    onChange={(e) => setSysConfig({ ...sysConfig, privacyUrl: e.target.value })}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-2.5 py-1 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => showToast("✓ Global administration system parameters locked successfully.")}
              className="w-full py-2.5 rounded-xl bg-gradient-to-tr from-cyber-blue to-cyber-green text-black font-bold text-center text-xs"
            >
              COMMIT SYSTEM PROPERTY CHANGES
            </button>
          </motion.div>
        )}

      </div>
    </div>
  );
}
