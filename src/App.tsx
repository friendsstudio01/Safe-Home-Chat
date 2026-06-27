import React, { useState } from "react";
import { initialChats } from "./data";
import { Screen, Chat, SecurityState } from "./types";

// Import custom views
import SplashView from "./components/SplashView";
import OnboardingView from "./components/OnboardingView";
import AuthView from "./components/AuthView";
import ProfileSetupView from "./components/ProfileSetupView";
import PinLockView from "./components/PinLockView";
import ChatRoomView from "./components/ChatRoomView";
import CallsView from "./components/CallsView";
import CallScreen from "./components/CallScreen";
import AIHubView from "./components/AIHubView";
import SettingsView from "./components/SettingsView";
import PrivacyCenterView from "./components/PrivacyCenterView";
import EmergencyCenterView from "./components/EmergencyCenterView";
import SecurityDashboardView from "./components/SecurityDashboardView";
import CommunitiesView from "./components/CommunitiesView";
import SchemaSandboxView from "./components/SchemaSandboxView";
import AdminDashboardView from "./components/AdminDashboardView";
import WorkspaceHubView from "./components/WorkspaceHubView";
import DevOpsCenterView from "./components/DevOpsCenterView";

// Import Lucide icons for Bottom Nav
import { MessageSquare, Phone, Users, BrainCircuit, Settings as SettingsIcon, ShieldAlert, Key, Search, PlusCircle, Lock, Pin, VolumeX, MoreVertical, Trash2, Archive, Sparkles, Terminal } from "lucide-react";

export default function App() {
  const [screen, setScreen] = useState<Screen>("SPLASH");
  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  
  // Phase 2 state parameters
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; username: string } | null>(null);
  const [profileData, setProfileData] = useState<any>(null);
  
  // Search state for Chats list
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChatTab, setActiveChatTab] = useState<"all" | "unread" | "groups" | "family">("all");

  // Call simulator states
  const [callSession, setCallSession] = useState<{
    type: "voice" | "video";
    partnerName: string;
    partnerAvatar: string;
  } | null>(null);

  // Security Toggles state
  const [securityState, setSecurityState] = useState<SecurityState>({
    endToEndEncryption: true,
    twoFactorAuth: true,
    loginAlerts: true,
    deviceProtection: true,
    secureBackup: true,
  });

  // Stealth/Secret Mode state
  const [secretMode, setSecretMode] = useState(false);

  // Quick Action: create chat mock
  const [showNewChatDialog, setShowNewChatDialog] = useState(false);
  const [newChatName, setNewChatName] = useState("");
  const [actionMenuChatId, setActionMenuChatId] = useState<string | null>(null);

  const handleTogglePinChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isPinned: !c.isPinned } : c))
    );
    setActionMenuChatId(null);
  };

  const handleToggleMuteChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isMuted: !c.isMuted } : c))
    );
    setActionMenuChatId(null);
  };

  const handleArchiveChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isArchived: true } : c))
    );
    setActionMenuChatId(null);
  };

  const handleBlockChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isBlocked: true } : c))
    );
    setActionMenuChatId(null);
  };

  const handleDeleteChat = (chatId: string) => {
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    setActionMenuChatId(null);
  };

  const handleCreateChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatName.trim()) return;

    const newChat: Chat = {
      id: `custom_${Date.now()}`,
      name: newChatName.trim(),
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      unreadCount: 0,
      category: "all",
      isOnline: true,
      lastMessageText: "Conversation secured.",
      lastMessageTime: "Just now",
      messages: [
        {
          id: `sys_${Date.now()}`,
          sender: "system",
          senderName: "System",
          text: "🛡️ Secure chat channel established.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }
      ],
    };

    setChats([newChat, ...chats]);
    setNewChatName("");
    setShowNewChatDialog(false);
    setActiveChat(newChat);
    setScreen("CHAT_ROOM");
  };

  // Helper: Filter chats based on query and active filter tabs
  const filteredChats = chats
    .filter((chat) => {
      if (chat.isArchived) return false;
      if (chat.isBlocked) return false;

      const matchesSearch = chat.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            chat.lastMessageText.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = 
        activeChatTab === "all" ? true :
        activeChatTab === "unread" ? chat.unreadCount > 0 :
        chat.category === activeChatTab;
        
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return 0;
    });

  // Call trigger handler
  const handleLaunchCall = (type: "voice" | "video", name: string, avatar: string) => {
    setCallSession({ type, partnerName: name, partnerAvatar: avatar });
    setScreen("CALL_SCREEN");
  };

  // Render correct content inside simulated mobile container
  const renderScreenContent = () => {
    switch (screen) {
      case "SPLASH":
        return (
          <SplashView
            onComplete={() => {
              if (!hasCompletedOnboarding) {
                setScreen("ONBOARDING");
              } else if (!currentUser) {
                setScreen("AUTH");
              } else if (!profileData) {
                setScreen("PROFILE_SETUP");
              } else {
                setScreen("PIN_LOCK");
              }
            }}
          />
        );
      case "ONBOARDING":
        return (
          <OnboardingView
            onComplete={() => {
              setHasCompletedOnboarding(true);
              setScreen("AUTH");
            }}
          />
        );
      case "AUTH":
        return (
          <AuthView
            onSuccess={(userData) => {
              setCurrentUser(userData);
              setScreen("PROFILE_SETUP");
            }}
          />
        );
      case "PROFILE_SETUP":
        return (
          <ProfileSetupView
            initialData={currentUser || { name: "Ali Khan", username: "@alikhan_secure" }}
            onComplete={(setupData) => {
              setProfileData(setupData);
              setScreen("PIN_LOCK");
            }}
          />
        );
      case "PIN_LOCK":
        return <PinLockView onUnlock={() => setScreen("CHATS")} />;
      
      case "CHATS":
        return (
          <div className="flex flex-col h-full bg-cyber-black text-gray-200 select-none">
            {/* Header segment with Logo and Search */}
            <div className="px-5 pt-5 pb-3 bg-cyber-dark border-b border-white/5 sticky top-0 z-40">
              <div className="flex items-center justify-between mb-4.5">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-xl bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black shadow-[0_0_15px_rgba(0,240,255,0.3)]">
                    <Lock className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <h1 className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-cyber-blue to-white bg-clip-text text-transparent">
                    Safe Home Chat
                  </h1>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button 
                    onClick={() => setScreen("WORKSPACE_HUB")} 
                    className="p-1.5 rounded-xl text-cyber-blue hover:bg-white/5 transition-colors cursor-pointer flex items-center space-x-1 bg-cyber-blue/10 border border-cyber-blue/20"
                    title="Workspace Hub (Status, Channels, Broadcasts)"
                  >
                    <Sparkles className="w-4 h-4 text-cyber-blue animate-pulse" />
                    <span className="text-[9px] font-bold font-mono tracking-wider">WORKSPACE</span>
                  </button>

                  <button 
                    onClick={() => setShowNewChatDialog(true)} 
                    className="p-1.5 rounded-xl text-cyber-blue hover:bg-white/5 transition-colors cursor-pointer"
                    title="Create new safe chat"
                  >
                    <PlusCircle className="w-5.5 h-5.5" />
                  </button>
                </div>
              </div>

              {/* Chat list Search bar */}
              <div className="relative mb-3">
                <Search className="w-4.5 h-4.5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search secure chats..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/50 placeholder-gray-500"
                />
              </div>

              {/* Chat category Filter Pill items */}
              <div className="flex space-x-2 overflow-x-auto scrollbar-none py-1">
                {(["all", "unread", "groups", "family"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveChatTab(tab)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wide capitalize cursor-pointer transition-all ${
                      activeChatTab === tab
                        ? "bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/30 shadow-sm"
                        : "bg-white/5 text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Create Chat Dialog Modal */}
            {showNewChatDialog && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-5 z-50">
                <div className="bg-cyber-dark border border-white/10 rounded-3xl p-5 w-full max-w-xs space-y-4 shadow-2xl">
                  <h3 className="text-sm font-bold text-cyber-blue">Establish Secure Chat</h3>
                  <form onSubmit={handleCreateChat} className="space-y-3">
                    <input
                      type="text"
                      value={newChatName}
                      onChange={(e) => setNewChatName(e.target.value)}
                      placeholder="Contact name..."
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/50 placeholder-gray-600"
                      autoFocus
                    />
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setShowNewChatDialog(false)}
                        className="flex-1 py-2 text-xs bg-white/5 hover:bg-white/10 text-gray-400 font-semibold rounded-xl"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2 text-xs bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-bold rounded-xl shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:opacity-90 transition-opacity"
                      >
                        Launch
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Chat Lists scroll area */}
            <div className="flex-1 overflow-y-auto px-4 py-2 divide-y divide-white/5 scrollbar-thin">
              {filteredChats.length > 0 ? (
                filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    onClick={() => {
                      setActiveChat(chat);
                      setScreen("CHAT_ROOM");
                      // Reset unread count on open
                      setChats((prev) =>
                        prev.map((c) => (c.id === chat.id ? { ...c, unreadCount: 0 } : c))
                      );
                    }}
                    className="flex items-center justify-between py-3.5 px-1 hover:bg-white/5 transition-all cursor-pointer group rounded-xl relative"
                  >
                    <div className="flex items-center space-x-3.5">
                      {/* User profile avatar with online indicator state bubble */}
                      <div className="relative">
                        <img src={chat.avatar} alt={chat.name} className="w-11 h-11 rounded-full object-cover border border-white/5 group-hover:border-cyber-blue/30 transition-colors" />
                        {chat.isOnline && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-cyber-green rounded-full border-2 border-cyber-black" />
                        )}
                      </div>

                      {/* Name + last message preview */}
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <h3 className="text-xs font-bold text-gray-200 group-hover:text-white transition-colors">{chat.name}</h3>
                          {chat.isPinned && <Pin className="w-3 h-3 text-cyber-blue shrink-0 transform rotate-45" />}
                          {chat.isMuted && <VolumeX className="w-3 h-3 text-gray-500 shrink-0" />}
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1 max-w-[180px] truncate font-sans">
                          {chat.lastMessageText}
                        </p>
                      </div>
                    </div>

                    {/* Unread indicators + time + menu button */}
                    <div className="flex items-center space-x-2">
                      <div className="flex flex-col items-end space-y-1.5 select-none">
                        <span className="text-[9px] font-mono text-gray-500">{chat.lastMessageTime}</span>
                        {chat.unreadCount > 0 && (
                          <span className="bg-cyber-blue text-black text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-[0_0_8px_rgba(0,240,255,0.4)]">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>

                      {/* Options Ellipsis trigger dropdown */}
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActionMenuChatId(actionMenuChatId === chat.id ? null : chat.id);
                          }}
                          className="p-1 rounded-lg hover:bg-white/10 text-gray-500 hover:text-white transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {/* Interactive Context Menu popup */}
                        {actionMenuChatId === chat.id && (
                          <div className="absolute right-0 mt-1 w-36 bg-cyber-dark border border-white/10 rounded-2xl p-1.5 shadow-2xl z-50 space-y-0.5 font-sans">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTogglePinChat(chat.id);
                              }}
                              className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/5 text-left text-[10px] font-bold text-gray-300 hover:text-cyber-blue transition-all"
                            >
                              <Pin className="w-3.5 h-3.5 text-cyber-blue" />
                              <span>{chat.isPinned ? "Unpin Chat" : "Pin Chat"}</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleMuteChat(chat.id);
                              }}
                              className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/5 text-left text-[10px] font-bold text-gray-300 hover:text-cyber-blue transition-all"
                            >
                              <VolumeX className="w-3.5 h-3.5 text-gray-500" />
                              <span>{chat.isMuted ? "Unmute" : "Mute Alerts"}</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleArchiveChat(chat.id);
                              }}
                              className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/5 text-left text-[10px] font-bold text-gray-300 hover:text-cyber-blue transition-all"
                            >
                              <Archive className="w-3.5 h-3.5 text-cyber-green" />
                              <span>Archive Chat</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleBlockChat(chat.id);
                              }}
                              className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-white/5 text-left text-[10px] font-bold text-gray-300 hover:text-cyber-red transition-all"
                            >
                              <span className="text-cyber-red">🚫</span>
                              <span className="text-gray-300 hover:text-cyber-red">Block Contact</span>
                            </button>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteChat(chat.id);
                              }}
                              className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg hover:bg-cyber-red/10 text-left text-[10px] font-bold text-cyber-red transition-all border-t border-white/5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Chat</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center select-none">
                  <MessageSquare className="w-10 h-10 text-gray-600 mb-3" />
                  <h3 className="text-sm font-semibold text-gray-400">No chats found</h3>
                  <p className="text-xs text-gray-600 mt-1">Initialize a safe E2E connection to start chatting.</p>
                </div>
              )}
            </div>
          </div>
        );

      case "CHAT_ROOM":
        if (!activeChat) return null;
        return (
          <ChatRoomView
            chat={activeChat}
            onBack={() => setScreen("CHATS")}
            onLaunchCall={handleLaunchCall}
          />
        );

      case "CALLS":
        return <CallsView onLaunchCall={handleLaunchCall} />;

      case "CALL_SCREEN":
        if (!callSession) return null;
        return (
          <CallScreen
            type={callSession.type}
            partnerName={callSession.partnerName}
            partnerAvatar={callSession.partnerAvatar}
            onEndCall={() => {
              setCallSession(null);
              setScreen("CALLS");
            }}
          />
        );

      case "AI_HUB":
        return <AIHubView />;

      case "SETTINGS":
        return (
          <SettingsView
            onNavigateToPrivacy={() => setScreen("PRIVACY_CENTER")}
            onNavigateToSecurity={() => setScreen("SECURITY_DASHBOARD")}
            onNavigateToSOS={() => setScreen("EMERGENCY_CENTER")}
            onNavigateToSandbox={() => setScreen("SCHEMA_SANDBOX")}
            onNavigateToAdmin={() => setScreen("ADMIN_DASHBOARD")}
          />
        );

      case "SCHEMA_SANDBOX":
        return <SchemaSandboxView onBack={() => setScreen("SETTINGS")} />;

      case "ADMIN_DASHBOARD":
        return <AdminDashboardView onBack={() => setScreen("SETTINGS")} />;

      case "PRIVACY_CENTER":
        return (
          <PrivacyCenterView
            onBack={() => setScreen("SETTINGS")}
            secretMode={secretMode}
            setSecretMode={setSecretMode}
          />
        );

      case "EMERGENCY_CENTER":
        return <EmergencyCenterView onBack={() => setScreen("CHATS")} />;

      case "SECURITY_DASHBOARD":
        return (
          <SecurityDashboardView
            securityState={securityState}
            setSecurityState={setSecurityState}
            onBack={() => setScreen("SETTINGS")}
          />
        );

      case "COMMUNITIES":
        return <CommunitiesView />;

      case "WORKSPACE_HUB":
        return <WorkspaceHubView onBack={() => setScreen("CHATS")} />;

      case "DEVOPS_CENTER":
        return <DevOpsCenterView onBack={() => setScreen("CHATS")} />;

      default:
        return null;
    }
  };

  // Helper: check if bottom navigation should be shown
  const shouldShowBottomNav = () => {
    const hiddenInScreens: Screen[] = ["SPLASH", "ONBOARDING", "AUTH", "PROFILE_SETUP", "PIN_LOCK", "CHAT_ROOM", "CALL_SCREEN", "SCHEMA_SANDBOX", "DEVOPS_CENTER"];
    return !hiddenInScreens.includes(screen);
  };

  return (
    <div className={`min-h-screen w-full flex flex-col md:flex-row items-center justify-center p-4 transition-all duration-500 ${
      secretMode 
        ? "bg-[#030406] bg-[radial-gradient(ellipse_at_top_right,rgba(0,255,157,0.06)_0%,transparent_70%)]" 
        : "bg-cyber-black bg-[radial-gradient(ellipse_at_top_right,rgba(0,240,255,0.06)_0%,transparent_70%)]"
    }`}>
      
      {/* Interactive side controls panel on Desktop */}
      <div className="hidden md:flex flex-col max-w-xs bg-cyber-dark border border-white/5 p-6 rounded-3xl text-gray-300 font-sans mr-6 space-y-4 shadow-xl select-none">
        <div className="space-y-1.5">
          <h2 className="text-sm font-bold text-white flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-cyber-blue" />
            <span>Tactical Panel</span>
          </h2>
          <p className="text-[11px] text-gray-400 leading-relaxed">
            Simulate secure events, alerts, and bypass features to showcase Safe Home Chat capabilities.
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          {/* Action: Receive Simulated SOS */}
          <button
            onClick={() => {
              setScreen("EMERGENCY_CENTER");
            }}
            className="w-full text-left p-3 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-500 text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
            <span>Simulate SOS Distress Button</span>
          </button>

          {/* Action: Receive Simulated Incoming voice call */}
          <button
            onClick={() => {
              handleLaunchCall("voice", "Ali Khan", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80");
            }}
            className="w-full text-left p-3 rounded-xl bg-cyber-blue/10 border border-cyber-blue/20 hover:bg-cyber-blue/20 text-cyber-blue text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.05)]"
          >
            <Phone className="w-4 h-4 text-cyber-blue animate-bounce shrink-0" />
            <span>Simulate Incoming Voice Call</span>
          </button>

          {/* Action: Reset Lock status */}
          <button
            onClick={() => {
              setScreen("PIN_LOCK");
            }}
            className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer"
          >
            <Lock className="w-4 h-4 text-gray-400 shrink-0" />
            <span>Simulate Lock Application</span>
          </button>

          {/* Action: Reset entire App to Splash screen */}
          <button
            onClick={() => {
              setScreen("ADMIN_DASHBOARD");
            }}
            className="w-full text-left p-3 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-500 text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
            <span>Open Admin Dashboard Panel</span>
          </button>

          {/* Action: Open Workspace Operations Hub */}
          <button
            onClick={() => {
              setScreen("WORKSPACE_HUB");
            }}
            className="w-full text-left p-3 rounded-xl bg-cyber-blue/10 border border-cyber-blue/20 hover:bg-cyber-blue/20 text-cyber-blue text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.05)]"
          >
            <Sparkles className="w-4 h-4 text-cyber-blue shrink-0 animate-pulse" />
            <span>Open Workspace & Channels Hub</span>
          </button>

          {/* Action: Open DevOps & Diagnostics Center */}
          <button
            onClick={() => {
              setScreen("DEVOPS_CENTER");
            }}
            className="w-full text-left p-3 rounded-xl bg-cyber-blue/10 border border-cyber-blue/20 hover:bg-cyber-blue/20 text-cyber-blue text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.05)]"
          >
            <Terminal className="w-4 h-4 text-cyber-blue shrink-0 animate-pulse" />
            <span>Open DevOps & Diagnostics Center</span>
          </button>

          {/* Action: Reset entire App to Splash screen */}
          <button
            onClick={() => {
              setScreen("SPLASH");
            }}
            className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer"
          >
            <Key className="w-4 h-4 text-gray-400 shrink-0" />
            <span>Re-trigger Splash Core Loader</span>
          </button>
        </div>

        <div className="pt-3.5 border-t border-white/5 space-y-1">
          <div className="flex justify-between text-[10px] font-mono text-gray-500">
            <span>Core Uplink Status:</span>
            <span className="text-cyber-green font-bold">ONLINE</span>
          </div>
          <div className="flex justify-between text-[10px] font-mono text-gray-500">
            <span>Secure Port:</span>
            <span>3000 (E2E)</span>
          </div>
        </div>
      </div>

      {/* Primary Mobile Smartphone Simulator Canvas frame */}
      <div className={`relative w-full max-w-md h-[720px] rounded-[42px] overflow-hidden flex flex-col justify-between border-8 transition-all duration-300 shadow-2xl ${
        secretMode 
          ? "bg-[#030406] border-emerald-950/60 shadow-emerald-950/10" 
          : "bg-cyber-black border-white/5 shadow-cyber-blue/5"
      }`}>
        {/* Device camera lens notch element */}
        <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#0c0d10] rounded-b-2xl z-50 flex items-center justify-center pointer-events-none border-b border-x border-white/5">
          <div className="w-3.5 h-3.5 rounded-full bg-black border border-white/10 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-950/80" />
          </div>
        </div>

        {/* Dynamic content rendering frame */}
        <div className="flex-1 overflow-hidden relative">
          {renderScreenContent()}
        </div>

        {/* Simulated Persistent Mobile Bottom navigation bar */}
        {shouldShowBottomNav() && (
          <div className="bg-cyber-dark border-t border-white/5 py-3.5 px-3 flex items-center justify-around select-none relative z-40">
            {/* Tab 1: Emergency SOS / Home */}
            <button
              onClick={() => setScreen("EMERGENCY_CENTER")}
              className={`flex flex-col items-center justify-center transition-all cursor-pointer ${
                screen === "EMERGENCY_CENTER" ? "text-red-500 scale-105 font-bold" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
              <span className="text-[9px] font-mono mt-1 leading-none">SOS</span>
            </button>

            {/* Tab 2: Chats list */}
            <button
              onClick={() => setScreen("CHATS")}
              className={`flex flex-col items-center justify-center transition-all cursor-pointer ${
                screen === "CHATS" ? "text-cyber-blue scale-105 font-bold" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-[9px] font-mono mt-1 leading-none">Chats</span>
            </button>

            {/* Tab 3: Calls history list */}
            <button
              onClick={() => setScreen("CALLS")}
              className={`flex flex-col items-center justify-center transition-all cursor-pointer ${
                screen === "CALLS" ? "text-cyber-blue scale-105 font-bold" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Phone className="w-5 h-5" />
              <span className="text-[9px] font-mono mt-1 leading-none">Calls</span>
            </button>

            {/* Tab 4: Communities list */}
            <button
              onClick={() => setScreen("COMMUNITIES")}
              className={`flex flex-col items-center justify-center transition-all cursor-pointer ${
                screen === "COMMUNITIES" ? "text-cyber-blue scale-105 font-bold" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="text-[9px] font-mono mt-1 leading-none">Circles</span>
            </button>

            {/* Tab 5: AI Hub assistants list */}
            <button
              onClick={() => setScreen("AI_HUB")}
              className={`flex flex-col items-center justify-center transition-all cursor-pointer ${
                screen === "AI_HUB" ? "text-cyber-blue scale-105 font-bold" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <BrainCircuit className="w-5 h-5" />
              <span className="text-[9px] font-mono mt-1 leading-none">AI Hub</span>
            </button>

            {/* Tab 6: Settings panel */}
            <button
              onClick={() => setScreen("SETTINGS")}
              className={`flex flex-col items-center justify-center transition-all cursor-pointer ${
                screen === "SETTINGS" || screen === "PRIVACY_CENTER" || screen === "SECURITY_DASHBOARD"
                  ? "text-cyber-blue scale-105 font-bold" 
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <SettingsIcon className="w-5 h-5" />
              <span className="text-[9px] font-mono mt-1 leading-none">Settings</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
