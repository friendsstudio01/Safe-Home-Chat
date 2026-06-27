import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, Users, Radio, QrCode, FileText, DownloadCloud, 
  Compass, Search, Plus, Trash2, Play, Pause, RefreshCw, Check, 
  CheckCheck, VolumeX, Volume2, Lock, Camera, Mic, Send, Share2, 
  ExternalLink, FileCode, UserCheck, Bell, Video, Image, MapPin, 
  ChevronLeft, ThumbsUp, Heart, Smile, HelpCircle, AlertTriangle, 
  ChevronRight, Laptop, Smartphone, Wifi, Globe, MessageSquare, ArrowDown,
  Info, Sparkles, Filter, SlidersHorizontal, Star, Folder, Tag, Eye, Edit3, Save, CloudLightning, Undo,
  User, PhoneCall, Brain, Database, EyeOff, Network
} from "lucide-react";
import { SimulatedRealTimeProvider } from "../lib/realtimeService";
import { SyncEngine } from "../lib/syncEngine";

interface WorkspaceHubViewProps {
  onBack: () => void;
}

export default function WorkspaceHubView({ onBack }: WorkspaceHubViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<"status" | "channels" | "broadcast" | "qr" | "files" | "pwa">("status");
  
  // Dynamic alerts state for visual push notification center
  const [localBanners, setLocalBanners] = useState<any[]>([]);

  // 1. Status states
  const [statusesList, setStatusesList] = useState<any[]>([]);
  const [statusInput, setStatusInput] = useState("");
  const [statusType, setStatusType] = useState<"text" | "photo" | "voice" | "emoji">("text");
  const [statusPrivacy, setStatusPrivacy] = useState<"contacts" | "private">("contacts");
  const [activeStatusView, setActiveStatusView] = useState<any | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const [viewersDrawerOpen, setViewersDrawerOpen] = useState(false);

  // 2. Channels states
  const [channelsList, setChannelsList] = useState<any[]>([]);
  const [activeChannel, setActiveChannel] = useState<any | null>(null);
  const [channelSearch, setChannelSearch] = useState("");
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const [newChannelPrivate, setNewChannelPrivate] = useState(false);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [channelPostText, setChannelPostText] = useState("");
  const [postType, setPostType] = useState<"text" | "poll">("text");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);

  // 3. Broadcast states
  const [broadcastsList, setBroadcastsList] = useState<any[]>([]);
  const [newBroadcastName, setNewBroadcastName] = useState("");
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [showCreateBroadcast, setShowCreateBroadcast] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [activeBroadcast, setActiveBroadcast] = useState<any | null>(null);
  const [broadcastStats, setBroadcastStats] = useState<any | null>(null);

  // 4. QR states
  const [qrProfileData, setQrProfileData] = useState<any>(null);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [qrInputMode, setQrInputMode] = useState<"profile" | "scanner">("profile");
  const [scanInputText, setScanInputText] = useState("");

  // 5. Secure File Manager & Download Queue states
  const [filesList, setFilesList] = useState<any[]>([]);
  const [downloadsList, setDownloadsList] = useState<any[]>([]);
  const [fileSearch, setFileSearch] = useState("");
  const [fileCategoryFilter, setFileCategoryFilter] = useState<string>("All");
  const [fileSortOrder, setFileSortOrder] = useState<"name" | "date" | "size">("date");
  const [simulatedUploadName, setSimulatedUploadName] = useState("");
  const [simulatedUploadType, setSimulatedUploadType] = useState("pdf");

  // 6. Global Cryptographic Search
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [globalSearchResults, setGlobalSearchResults] = useState<any[]>([]);

  // 7. PWA Status
  const [pwaInstallPrompt, setPwaInstallPrompt] = useState(true);
  const [pwaOfflineCache, setPwaOfflineCache] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // ==========================================
  // PHASE 13 ADDITIONAL REAL-TIME & SYNCHRONIZATION STATES
  // ==========================================
  const [globalSearchFilter, setGlobalSearchFilter] = useState<string>("all");
  const [globalSearchSort, setGlobalSearchSort] = useState<string>("relevance");
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("safehome_recent_searches");
      return saved ? JSON.parse(saved) : ["Sector 4", "Emergency SOS", "AES-256", "Firmware", "Symmetric"];
    } catch {
      return ["Sector 4", "Emergency SOS", "AES-256", "Firmware", "Symmetric"];
    }
  });

  const [syncStatus, setSyncStatus] = useState<"synced" | "syncing" | "offline" | "conflict" | "error">("synced");
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [activeConflict, setActiveConflict] = useState<any>(null);

  const [realTimeConnected, setRealTimeConnected] = useState(true);
  const [userPresence, setUserPresence] = useState<"online" | "offline">("online");
  const [typingIndicator, setTypingIndicator] = useState<string | null>(null);

  // File Manager Enhancements: Favorites, Folders, Tags
  const [fileFavorites, setFileFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("safehome_file_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [fileFolders, setFileFolders] = useState<{ [fileId: string]: string }>({
    "file_1": "System Logs",
    "file_2": "Emergency Media",
    "file_3": "System Logs",
    "file_4": "Emergency Media"
  });
  const [fileTags, setFileTags] = useState<{ [fileId: string]: string[] }>({
    "file_1": ["#restricted", "#enclave"],
    "file_2": ["#critical", "#cctv"],
    "file_3": ["#restricted", "#voice"],
    "file_4": ["#family", "#map"]
  });
  const [activeFolderView, setActiveFolderView] = useState<string>("All");
  const [renamingFileId, setRenamingFileId] = useState<string | null>(null);
  const [newFileNameInput, setNewFileNameInput] = useState("");
  const [activePreviewFile, setActivePreviewFile] = useState<any | null>(null);

  // Background compression / progress simulation
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionRatio, setCompressionRatio] = useState<string>("");
  const [enableCompressionToggle, setEnableCompressionToggle] = useState(true);

  // Profile Settings Improvements
  const [profileCoverPhoto, setProfileCoverPhoto] = useState<string>(() => localStorage.getItem("safehome_profile_cover") || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80");
  const profilePhotoOptions = [
    { id: "avatar_1", label: "Tactical Mask", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" },
    { id: "avatar_2", label: "Sunset Silhouette", url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80" },
    { id: "avatar_3", label: "Nightvision HUD", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80" }
  ];
  const [activeProfilePhotoId, setActiveProfilePhotoId] = useState<string>(() => localStorage.getItem("safehome_profile_photo_id") || "avatar_1");
  const [profileUsername, setProfileUsername] = useState("@ali_khan_secure");
  const [profileBio, setProfileBio] = useState("Symmetric protocol researcher & regional gate operator.");
  const [profileSocialLink, setProfileSocialLink] = useState(() => localStorage.getItem("safehome_profile_social") || "github://operative-103");
  const [privacyStealthMode, setPrivacyStealthMode] = useState(false);
  const [privacyEnclaveOnly, setPrivacyEnclaveOnly] = useState(true);
  const [notificationFilter, setNotificationFilter] = useState("All");

  // Unified E2E Notifications Center Drawer state
  const [notificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("safehome_notifications");
      return saved ? JSON.parse(saved) : [
        { id: "n_1", type: "SecurityAlert", title: "E2E Key Rotation", body: "Symmetric Cipher Keys for Family Vault rotated successfully.", read: false, time: "5 mins ago" },
        { id: "n_2", type: "SystemAlert", title: "Background Sync Complete", body: "Incremental sync updated 4 records cleanly.", read: true, time: "1 hour ago" },
        { id: "n_3", type: "MessageNotification", title: "Mom", body: "Double check your device logs today, kids!", read: false, time: "2 hours ago" },
        { id: "n_4", type: "BackupAlert", title: "Safe Area Backup State", body: "Offsite secure cloud ledger replication succeeded.", read: true, time: "1 day ago" }
      ];
    } catch {
      return [];
    }
  });

  // Initial backend load
  const loadWorkspaceData = async () => {
    try {
      const [statusRes, channelRes, broadRes, qrRes, filesRes, downloadsRes] = await Promise.all([
        fetch("/api/status").then(r => r.json()),
        fetch("/api/channels").then(r => r.json()),
        fetch("/api/broadcasts").then(r => r.json()),
        fetch("/api/qr").then(r => r.json()),
        fetch("/api/files").then(r => r.json()),
        fetch("/api/downloads").then(r => r.json())
      ]);

      setStatusesList(statusRes.statuses || []);
      setChannelsList(channelRes.channels || []);
      setBroadcastsList(broadRes.broadcasts || []);
      setQrProfileData(qrRes || null);
      setFilesList(filesRes.files || []);
      setDownloadsList(downloadsRes.downloads || []);
    } catch (err) {
      console.error("Error loading Phase 8 API registries:", err);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  // Connect real-time provider and sync engine listeners
  useEffect(() => {
    SimulatedRealTimeProvider.connect("ali_khan_secure");
    SimulatedRealTimeProvider.subscribe("global:events", (event, data) => {
      if (event === "typing_status") {
        setTypingIndicator(data.isTyping ? data.user : null);
      } else if (event === "presence_changed") {
        console.log(`[RealTime] User ${data.userId} presence: ${data.status}`);
      }
    });

    // Simulate occasional incoming chat notifications and live updates
    const liveUpdateTimer = setInterval(() => {
      if (Math.random() < 0.4 && !privacyStealthMode) {
        const partnerName = ["Mom", "Officer James", "Ayesha (SysAdmin)"][Math.floor(Math.random() * 3)];
        SimulatedRealTimeProvider.simulateTyping("global:events", partnerName, true);
        
        setTimeout(() => {
          const body = [
            "Regional gate 3 logs updated.",
            "Can you verify the SHA-256 fingerprint on Symmetric_Key_Report.pdf?",
            "SOS testing envelope received.",
            "New status updated. Ephemeral keys rotated."
          ][Math.floor(Math.random() * 4)];
          
          triggerNotification("push", `Live: ${partnerName}`, body);
          
          // Append to notifications list
          setNotificationsList(prev => {
            const newNotif = {
              id: `notif_${Date.now()}`,
              type: "MessageNotification",
              title: partnerName,
              body,
              read: false,
              time: "Just now"
            };
            const updated = [newNotif, ...prev];
            localStorage.setItem("safehome_notifications", JSON.stringify(updated));
            return updated;
          });
        }, 4000);
      }
    }, 25000);

    // Sync Engine Subscription
    const unsubscribeSync = SyncEngine.subscribe((status, pendingCount) => {
      setSyncStatus(status);
      setPendingSyncCount(pendingCount);
    });

    SyncEngine.setConflictHandler((conflict) => {
      setActiveConflict(conflict);
    });

    return () => {
      SimulatedRealTimeProvider.disconnect();
      SimulatedRealTimeProvider.unsubscribe("global:events");
      clearInterval(liveUpdateTimer);
      unsubscribeSync();
    };
  }, [privacyStealthMode]);

  // Poll for download progress updates simulating a real background network socket
  useEffect(() => {
    const timer = setInterval(() => {
      const activeDls = downloadsList.filter(d => d.status === "downloading");
      if (activeDls.length > 0) {
        activeDls.forEach(async (dl) => {
          try {
            const res = await fetch("/api/downloads/action", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: dl.id, action: "tick" })
            });
            if (res.ok) {
              const data = await res.json();
              setDownloadsList(data.downloads);
            }
          } catch (e) {
            console.error("Error updating download frame tick:", e);
          }
        });
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [downloadsList]);

  // Handle global search API with parameters
  useEffect(() => {
    if (!globalSearchQuery.trim()) {
      setGlobalSearchResults([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/global?query=${encodeURIComponent(globalSearchQuery)}&filter=${globalSearchFilter}&sortBy=${globalSearchSort}`);
        const data = await res.json();
        setGlobalSearchResults(data.results || []);

        if (!privacyStealthMode) {
          setRecentSearches(prev => {
            const clean = prev.filter(q => q !== globalSearchQuery.trim());
            const updated = [globalSearchQuery.trim(), ...clean].slice(0, 5);
            localStorage.setItem("safehome_recent_searches", JSON.stringify(updated));
            return updated;
          });
        }
      } catch (err) {
        console.error(err);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [globalSearchQuery, globalSearchFilter, globalSearchSort, privacyStealthMode]);

  // Notifications Simulator Helper
  const triggerNotification = (type: string, title: string, body: string, img?: string) => {
    const id = `notif_${Date.now()}`;
    const newBanner = { id, type, title, body, img };
    setLocalBanners(prev => [newBanner, ...prev]);

    // Play visual notification beep/vibration
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100]);
    }

    setTimeout(() => {
      setLocalBanners(prev => prev.filter(b => b.id !== id));
    }, 4500);
  };

  // --- 1. STATUS OPERATIONS ---
  const handlePostStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusInput.trim()) return;

    try {
      const res = await fetch("/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: statusType,
          content: statusInput,
          mediaUrl: statusType === "photo" ? "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=300&q=80" : null
        })
      });
      if (res.ok) {
        const data = await res.json();
        setStatusesList(prev => [data.status, ...prev]);
        setStatusInput("");
        triggerNotification("push", "Status Posted", "Your E2E ephemeral status has been published successfully.", undefined);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewStatus = async (status: any) => {
    setActiveStatusView(status);
    setViewersDrawerOpen(false);
    try {
      const res = await fetch("/api/status/view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: status.id })
      });
      if (res.ok) {
        const data = await res.json();
        setStatusesList(prev => prev.map(s => s.id === status.id ? data.status : s));
        setActiveStatusView(data.status);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReactStatus = async (id: string, emoji: string) => {
    try {
      const res = await fetch("/api/status/react", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, emoji })
      });
      if (res.ok) {
        const data = await res.json();
        setStatusesList(prev => prev.map(s => s.id === id ? data.status : s));
        if (activeStatusView && activeStatusView.id === id) {
          setActiveStatusView(data.status);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplyStatus = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!replyInput.trim()) return;
    try {
      const res = await fetch("/api/status/react", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, replyText: replyInput })
      });
      if (res.ok) {
        const data = await res.json();
        setStatusesList(prev => prev.map(s => s.id === id ? data.status : s));
        if (activeStatusView && activeStatusView.id === id) {
          setActiveStatusView(data.status);
        }
        setReplyInput("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMuteStatus = async (id: string) => {
    try {
      const res = await fetch("/api/status/mute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        const data = await res.json();
        setStatusesList(prev => prev.map(s => s.id === id ? data.status : s));
        if (activeStatusView && activeStatusView.id === id) {
          setActiveStatusView(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- 2. CHANNEL OPERATIONS ---
  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;

    try {
      const res = await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newChannelName.trim(),
          description: newChannelDesc.trim(),
          isPrivate: newChannelPrivate
        })
      });
      if (res.ok) {
        const data = await res.json();
        setChannelsList(prev => [data.channel, ...prev]);
        setNewChannelName("");
        setNewChannelDesc("");
        setShowCreateChannel(false);
        setActiveChannel(data.channel);
        triggerNotification("push", "Channel Created", `Verified channel "${data.channel.name}" has been published.`, undefined);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFollowChannel = async (id: string) => {
    try {
      const res = await fetch("/api/channels/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        const data = await res.json();
        setChannelsList(prev => prev.map(c => c.id === id ? data.channel : c));
        if (activeChannel && activeChannel.id === id) {
          setActiveChannel(data.channel);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddChannelPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelPostText.trim()) return;

    try {
      const res = await fetch("/api/channels/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelId: activeChannel.id,
          content: channelPostText,
          type: postType,
          pollOptions: postType === "poll" ? pollOptions.filter(o => o.trim()) : null,
          mediaUrl: null
        })
      });
      if (res.ok) {
        const data = await res.json();
        const updatedPost = data.post;
        setChannelsList(prev => prev.map(c => {
          if (c.id === activeChannel.id) {
            return { ...c, posts: [updatedPost, ...c.posts] };
          }
          return c;
        }));
        setActiveChannel(prev => ({
          ...prev,
          posts: [updatedPost, ...prev.posts]
        }));
        setChannelPostText("");
        setPollOptions(["", ""]);
        setPostType("text");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVotePoll = async (channelId: string, postId: string, optionIdx: number) => {
    try {
      const res = await fetch("/api/channels/posts/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId, postId, optionIdx })
      });
      if (res.ok) {
        const data = await res.json();
        setChannelsList(prev => prev.map(c => {
          if (c.id === channelId) {
            return {
              ...c,
              posts: c.posts.map(p => p.id === postId ? data.post : p)
            };
          }
          return c;
        }));
        if (activeChannel && activeChannel.id === channelId) {
          setActiveChannel(prev => ({
            ...prev,
            posts: prev.posts.map(p => p.id === postId ? data.post : p)
          }));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- 3. BROADCAST LIST OPERATIONS ---
  const handleCreateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBroadcastName.trim()) return;

    try {
      const res = await fetch("/api/broadcasts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newBroadcastName,
          recipients: selectedContacts
        })
      });
      if (res.ok) {
        const data = await res.json();
        setBroadcastsList(prev => [...prev, data.broadcast]);
        setNewBroadcastName("");
        setSelectedContacts([]);
        setShowCreateBroadcast(false);
        setActiveBroadcast(data.broadcast);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim() || !activeBroadcast) return;

    try {
      const res = await fetch("/api/broadcasts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeBroadcast.id,
          message: broadcastMessage
        })
      });
      if (res.ok) {
        const data = await res.json();
        setBroadcastsList(prev => prev.map(b => b.id === activeBroadcast.id ? data.broadcast : b));
        setActiveBroadcast(data.broadcast);
        setBroadcastMessage("");
        setBroadcastStats({
          id: data.broadcast.id,
          sentCount: data.broadcast.recipientsCount,
          status: "delivered",
          timestamp: new Date().toLocaleTimeString()
        });
        triggerNotification("group", `Broadcast Delivered`, `Symmetric E2E envelope transmitted to ${data.broadcast.recipientsCount} recipients.`, undefined);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- 4. QR SYSTEMS CONTROLLER ---
  const handleScanQR = async () => {
    if (!scanInputText.trim()) return;
    try {
      const res = await fetch("/api/qr/verify-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrData: scanInputText.trim() })
      });
      if (res.ok) {
        const data = await res.json();
        setScannedResult(data.result);
        setScanInputText("");
        // Reload history
        fetch("/api/qr").then(r => r.json()).then(q => setQrProfileData(q));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- 5. FILES AND DOWNLOADS ---
  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulatedUploadName.trim()) return;

    try {
      const res = await fetch("/api/files/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: simulatedUploadName.trim() + "." + simulatedUploadType,
          type: simulatedUploadType,
          size: "3.2 MB",
          category: simulatedUploadType === "pdf" ? "Documents" : simulatedUploadType === "wav" ? "Voice Notes" : "Images"
        })
      });
      if (res.ok) {
        const data = await res.json();
        setFilesList(prev => [data.file, ...prev]);
        setSimulatedUploadName("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadAction = async (id: string, action: "pause" | "resume" | "cancel" | "retry") => {
    try {
      const res = await fetch("/api/downloads/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action })
      });
      if (res.ok) {
        const data = await res.json();
        setDownloadsList(data.downloads);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerNewDownload = async (filename: string, size: string) => {
    try {
      const res = await fetch("/api/downloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: filename, size })
      });
      if (res.ok) {
        const data = await res.json();
        setDownloadsList(prev => [data.download, ...prev]);
        triggerNotification("silent", "Download Started", `Fetching encrypted payload: ${filename}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Sort and filter files helpers with Folder & Favorite additions
  const filteredFiles = filesList
    .filter(file => {
      const matchesSearch = file.name.toLowerCase().includes(fileSearch.toLowerCase());
      const matchesCat = fileCategoryFilter === "All" || file.category === fileCategoryFilter;
      
      // Folder filtering
      let matchesFolder = true;
      if (activeFolderView === "Favorites") {
        matchesFolder = fileFavorites.includes(file.id);
      } else if (activeFolderView !== "All") {
        matchesFolder = fileFolders[file.id] === activeFolderView;
      }

      return matchesSearch && matchesCat && matchesFolder;
    })
    .sort((a, b) => {
      if (fileSortOrder === "name") return a.name.localeCompare(b.name);
      if (fileSortOrder === "size") return parseFloat(b.size) - parseFloat(a.size);
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200 select-none relative font-sans">
      
      {/* LOCAL SIMULATED NOTIFICATION BANNER RENDERER */}
      <div className="absolute top-12 left-4 right-4 z-50 pointer-events-none space-y-2">
        {localBanners.map(ban => (
          <div 
            key={ban.id} 
            className="pointer-events-auto w-full bg-[#0d1527] border border-cyber-blue/30 p-3 rounded-2xl flex items-start space-x-3 shadow-[0_0_20px_rgba(0,240,255,0.15)] animate-fade-in"
          >
            <div className="p-2 rounded-xl bg-cyber-blue/10 text-cyber-blue">
              <Bell className="w-4 h-4 animate-swing" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-extrabold text-white truncate">{ban.title}</h4>
              <p className="text-[10px] text-gray-400 mt-0.5">{ban.body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* INTERACTIVE CONFLICT RESOLUTION OVERLAY POPUP */}
      {activeConflict && (
        <div className="absolute inset-0 bg-black/90 z-50 flex flex-col justify-center p-5 space-y-4 animate-fade-in font-mono">
          <div className="bg-[#0f111a] border border-red-500/30 rounded-2xl p-5 space-y-3.5 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-amber-500" />
            
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Symmetric Conflict Collision Detected</h3>
            </div>
            
            <p className="text-[10px] text-gray-400 leading-normal">
              A block collision was identified while syncing your offline record: <strong className="text-white">{activeConflict.action.type}</strong>. 
              The remote cloud server was updated during your offline window. Choose resolution strategy:
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              {/* Local Change Card */}
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1.5">
                <span className="text-[7px] text-cyber-blue bg-cyber-blue/10 border border-cyber-blue/20 px-1.5 py-0.5 rounded uppercase font-bold">Local Offline Revision</span>
                <span className="text-[10px] text-white block truncate">{activeConflict.local.name || activeConflict.local.content || "Draft Entry"}</span>
                <p className="text-[8px] text-gray-500 truncate">{activeConflict.local.description || "Draft offline content descriptor."}</p>
                <button
                  type="button"
                  onClick={() => {
                    activeConflict.resolve("local");
                    setActiveConflict(null);
                    triggerNotification("silent", "Conflict Resolved", "Kept local changes and overrode cloud database.");
                  }}
                  className="w-full py-1.5 bg-cyber-blue text-black font-extrabold text-[9px] rounded-lg mt-2 uppercase tracking-wide hover:opacity-90"
                >
                  Keep Local
                </button>
              </div>

              {/* Remote Change Card */}
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1.5">
                <span className="text-[7px] text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded uppercase font-bold">Cloud Overwrite</span>
                <span className="text-[10px] text-white block truncate">{activeConflict.remote.name || "Remote Server Master"}</span>
                <p className="text-[8px] text-gray-500 truncate">{activeConflict.remote.description || "Remote modifications made on cloud node."}</p>
                <button
                  type="button"
                  onClick={() => {
                    activeConflict.resolve("remote");
                    setActiveConflict(null);
                    triggerNotification("silent", "Conflict Resolved", "Adopted cloud server revisions cleanly.");
                  }}
                  className="w-full py-1.5 bg-amber-500 text-black font-extrabold text-[9px] rounded-lg mt-2 uppercase tracking-wide hover:opacity-90"
                >
                  Adopt Remote
                </button>
              </div>
            </div>
            
            <div className="text-center pt-1">
              <span className="text-[7px] text-gray-600 uppercase">Symmetric Fingerprints and SHA-256 hashes compared automatically.</span>
            </div>
          </div>
        </div>
      )}

      {/* HEADER BAR */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5 bg-cyber-dark">
        <div className="flex items-center">
          <button 
            onClick={onBack} 
            className="p-2 -ml-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="ml-1">
            <h1 className="text-sm font-extrabold flex items-center space-x-1.5 text-white">
              <Sparkles className="w-4 h-4 text-cyber-blue" />
              <span>Workspace & Channels Hub</span>
            </h1>
            <p className="text-[9px] text-gray-500 font-mono tracking-wider">PHASE 13 DECENTRALIZED MESH</p>
          </div>
        </div>
        
        {/* Connection node state bar & Notification Badge */}
        <div className="flex items-center space-x-2.5">
          {/* Universal Notification Bell with unread badge */}
          <button
            onClick={() => setNotificationDrawerOpen(!notificationDrawerOpen)}
            className="p-2 bg-white/5 border border-white/10 rounded-xl text-gray-400 hover:text-white transition-all relative"
          >
            <Bell className="w-4 h-4" />
            {notificationsList.filter(n => !n.read).length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center font-mono font-extrabold text-[8px] animate-pulse">
                {notificationsList.filter(n => !n.read).length}
              </span>
            )}
          </button>

          <button 
            onClick={() => {
              setIsOfflineMode(!isOfflineMode);
              if (!isOfflineMode) {
                // Simulate going offline in SyncEngine
                SyncEngine.enqueue("post_status", "/api/status", { content: "Draft status queued offline." });
                triggerNotification(
                  "silent", 
                  "Tactical Offline Mode", 
                  "Isolating local storage enclaves. Offline changes are queued."
                );
              } else {
                // Restore SyncEngine online status
                SyncEngine.forceSync();
                triggerNotification(
                  "silent", 
                  "Network Online", 
                  "Re-establishing E2E tunnels and replaying sync actions."
                );
              }
            }}
            className={`px-2.5 py-1.5 rounded-xl border text-[8px] font-mono font-bold tracking-wider transition-all flex items-center space-x-1 cursor-pointer ${
              isOfflineMode 
                ? "bg-red-500/10 border-red-500/30 text-red-500" 
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
            }`}
          >
            <Wifi className="w-2.5 h-2.5" />
            <span>{isOfflineMode ? "LOCAL" : "SEC_LINK"}</span>
          </button>
        </div>
      </div>

      {/* OFFLINE CHANGE SYNC ENGINE STATUS CONSOLE */}
      <div className="bg-[#090b14] border-b border-white/5 px-4 py-2 flex items-center justify-between font-mono text-[8px] tracking-wide text-gray-400">
        <div className="flex items-center space-x-2">
          <CloudLightning className={`w-3.5 h-3.5 ${
            syncStatus === "syncing" ? "text-cyber-blue animate-bounce" :
            syncStatus === "offline" ? "text-red-400" :
            syncStatus === "conflict" ? "text-amber-400 animate-pulse" : "text-[#00ff9d]"
          }`} />
          <div>
            <span className="font-bold text-gray-300">LEDGER STATUS: </span>
            <span className={`uppercase font-extrabold ${
              syncStatus === "synced" ? "text-[#00ff9d]" :
              syncStatus === "syncing" ? "text-cyber-blue animate-pulse" :
              syncStatus === "offline" ? "text-red-400" :
              syncStatus === "conflict" ? "text-amber-400" : "text-red-500"
            }`}>
              {syncStatus === "synced" ? "Synchronized" :
               syncStatus === "syncing" ? "Syncing..." :
               syncStatus === "offline" ? "Isolated Offline" :
               syncStatus === "conflict" ? "Conflict Blocked" : "Sync Error"}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {pendingSyncCount > 0 && (
            <span className="text-[7px] bg-red-500/10 border border-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-bold animate-pulse">
              {pendingSyncCount} ACTIONS QUEUED
            </span>
          )}
          {syncStatus !== "synced" && (
            <button
              onClick={() => {
                // Simulate trigger resolution conflict manually for user interaction
                if (Math.random() < 0.5) {
                  const draftAction = { id: "draft_1", type: "create_channel", endpoint: "/api/channels", payload: { name: "Sector 4 Emergency Backup", description: "Offline draft backup channel" } };
                  SyncEngine.enqueue("create_channel", "/api/channels", draftAction.payload);
                  triggerNotification("push", "Sync Block Collision", "A database conflict was detected. Resolving interactively...");
                } else {
                  SyncEngine.forceSync();
                  triggerNotification("silent", "Force Sync Synchronized", "Successfully drained all offline buffer queues.");
                }
              }}
              className="px-2 py-0.5 bg-cyber-blue text-black font-extrabold rounded text-[7px] hover:opacity-90"
            >
              SYNC NOW
            </button>
          )}
        </div>
      </div>

      {/* SUB TAB SELECTORS */}
      <div className="flex border-b border-white/5 bg-cyber-dark/80 backdrop-blur-md overflow-x-auto scrollbar-none sticky top-0 z-20">
        {[
          { id: "status", label: "Status" },
          { id: "channels", label: "Channels" },
          { id: "broadcast", label: "Broadcasts" },
          { id: "qr", label: "QR Codes" },
          { id: "files", label: "Secure Vault" },
          { id: "pwa", label: "PWA & Alerts" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveSubTab(tab.id as any);
              setActiveChannel(null);
              setActiveBroadcast(null);
              setActiveStatusView(null);
            }}
            className={`px-4 py-3 text-[10px] font-extrabold tracking-wider uppercase border-b-2 transition-all whitespace-nowrap cursor-pointer shrink-0 ${
              activeSubTab === tab.id
                ? "border-cyber-blue text-cyber-blue bg-cyber-blue/5"
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CORE BODY WRAPPER */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20 scrollbar-thin">
        
        {/* GLOBAL INTEGRATED ENTERPRISE SMART SEARCH ENGINE */}
        <div className="bg-[#0c101a] border border-white/10 rounded-2xl p-4 space-y-3.5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-blue/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-cyber-blue" />
              <span className="text-[10px] font-mono text-gray-300 font-bold tracking-wider uppercase">Enterprise Global Smart Search</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[7px] bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue px-2 py-0.5 rounded-md font-mono font-bold uppercase">Multi-vector Index</span>
              {typingIndicator && (
                <span className="text-[7px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-md font-mono font-bold animate-pulse">
                  {typingIndicator} is typing...
                </span>
              )}
            </div>
          </div>

          {/* Search bar & Sorting Selector */}
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                placeholder="Search users, contacts, chats, channels, files, voice notes, cctv..."
                className="w-full bg-black/50 border border-white/10 rounded-xl pl-9 pr-8 py-2.5 text-xs text-white focus:outline-none focus:border-cyber-blue placeholder-gray-600 font-mono"
              />
              {globalSearchQuery && (
                <button 
                  onClick={() => setGlobalSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white text-xs font-mono font-bold"
                >
                  ✕
                </button>
              )}
            </div>
            
            <div className="flex items-center space-x-1 shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={globalSearchSort}
                onChange={(e) => setGlobalSearchSort(e.target.value)}
                className="bg-black/50 border border-white/10 rounded-xl text-[10px] text-gray-300 px-2.5 py-2.5 focus:outline-none focus:border-cyber-blue font-mono"
              >
                <option value="relevance">Relevance</option>
                <option value="date">Newest Date</option>
                <option value="alphabetical">A-Z Name</option>
              </select>
            </div>
          </div>

          {/* Search Category Filter Chips */}
          <div className="flex space-x-1.5 overflow-x-auto scrollbar-none pb-1">
            {[
              { id: "all", label: "All Items" },
              { id: "users", label: "Users & Contacts" },
              { id: "chats", label: "Chats & Groups" },
              { id: "channels", label: "Channels" },
              { id: "files", label: "Secure Files" },
              { id: "status", label: "Status Bulletins" },
              { id: "messages", label: "Messages & AI" }
            ].map((filt) => (
              <button
                key={filt.id}
                onClick={() => setGlobalSearchFilter(filt.id)}
                className={`px-3 py-1 text-[8px] font-bold font-mono rounded-lg border uppercase whitespace-nowrap transition-all cursor-pointer ${
                  globalSearchFilter === filt.id
                    ? "bg-cyber-blue border-cyber-blue text-black"
                    : "bg-black/30 border-white/5 text-gray-500 hover:text-gray-300 hover:border-white/20"
                }`}
              >
                {filt.label}
              </button>
            ))}
          </div>

          {/* Search Suggestions & Recent Searches */}
          {!globalSearchQuery && (
            <div className="space-y-2 pt-1 border-t border-white/5">
              {/* Quick Suggestions */}
              <div className="flex items-center justify-between text-[9px] font-mono text-gray-500">
                <span>SUGGESTED DISPATCH PARAMETERS</span>
                <span className="text-[7px] text-gray-600">click to populate</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Sector 4", "SOS", "AES-256", "Firmware", "Symmetric", "Mom", "Report"].map(term => (
                  <button
                    key={term}
                    onClick={() => setGlobalSearchQuery(term)}
                    className="px-2.5 py-1 bg-white/5 border border-white/5 rounded-md hover:bg-white/10 text-gray-400 hover:text-white transition-all text-[9px] font-mono"
                  >
                    #{term}
                  </button>
                ))}
              </div>

              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div className="space-y-1.5 pt-1.5">
                  <div className="flex items-center justify-between text-[9px] font-mono text-gray-500">
                    <span>RECENT SECURE SEARCH HISTORY</span>
                    <button 
                      onClick={() => {
                        setRecentSearches([]);
                        localStorage.removeItem("safehome_recent_searches");
                      }}
                      className="text-[7px] hover:text-white transition-colors"
                    >
                      Clear History
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term, i) => (
                      <div 
                        key={i} 
                        className="flex items-center bg-black/40 border border-white/5 rounded-md px-2 py-0.5 text-[9px] font-mono text-gray-400 hover:border-white/10"
                      >
                        <button 
                          onClick={() => setGlobalSearchQuery(term)}
                          className="hover:text-white transition-all text-left"
                        >
                          {term}
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            const updated = recentSearches.filter(t => t !== term);
                            setRecentSearches(updated);
                            localStorage.setItem("safehome_recent_searches", JSON.stringify(updated));
                          }}
                          className="ml-1.5 text-gray-600 hover:text-red-400 font-bold"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Search Results Visual list */}
          {globalSearchQuery && (
            <div className="pt-2 border-t border-white/5 divide-y divide-white/5 max-h-56 overflow-y-auto scrollbar-thin space-y-1.5">
              {globalSearchResults.length === 0 ? (
                <div className="text-center py-6 font-mono text-[9px] text-gray-500 uppercase">
                  No encrypted indices match: "{globalSearchQuery}" under {globalSearchFilter} filter
                </div>
              ) : (
                globalSearchResults.map((res, i) => (
                  <div 
                    key={i} 
                    onClick={() => {
                      // Smart redirection behaviors based on search result type
                      if (res.type === "file") {
                        setActiveSubTab("files");
                        setFileSearch(res.title);
                        setGlobalSearchQuery("");
                      } else if (res.type === "channel") {
                        setActiveSubTab("channels");
                        const chan = channelsList.find(c => c.id === res.id);
                        if (chan) {
                          setActiveChannel(chan);
                        }
                        setGlobalSearchQuery("");
                      } else if (res.type === "status") {
                        setActiveSubTab("status");
                        const stat = statusesList.find(s => s.id === res.id);
                        if (stat) {
                          handleViewStatus(stat);
                        }
                        setGlobalSearchQuery("");
                      } else {
                        triggerNotification("push", `Direct Match: ${res.title}`, res.description);
                      }
                    }}
                    className="py-2.5 px-2 bg-black/10 border border-white/5 hover:bg-cyber-blue/5 hover:border-cyber-blue/30 rounded-xl transition-all flex items-center justify-between text-[11px] group cursor-pointer"
                  >
                    <div className="min-w-0 pr-4">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[7px] font-mono uppercase px-1.5 py-0.5 rounded-md font-bold ${
                          res.type === "file" ? "text-amber-400 bg-amber-400/5 border border-amber-400/15" :
                          res.type === "channel" ? "text-cyber-blue bg-cyber-blue/5 border border-cyber-blue/15" :
                          res.type === "status" ? "text-emerald-400 bg-emerald-400/5 border border-emerald-400/15" : "text-gray-400 bg-white/5 border border-white/10"
                        }`}>
                          {res.type}
                        </span>
                        <span className="font-extrabold text-gray-100 group-hover:text-cyber-blue transition-colors font-mono">{res.title}</span>
                      </div>
                      <p className="text-[9px] text-gray-500 font-mono truncate mt-1 leading-relaxed">{res.description}</p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-cyber-blue group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* TAB 1: STATUS MODULE */}
        {activeSubTab === "status" && !activeStatusView && (
          <div className="space-y-4 animate-fade-in">
            {/* Create Story Block */}
            <form onSubmit={handlePostStatus} className="bg-[#0b0c10] border border-white/5 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono text-gray-500 tracking-widest uppercase">Share New Status Update</span>
                <div className="flex space-x-1.5">
                  {(["text", "photo", "voice"] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setStatusType(t)}
                      className={`px-2 py-1 text-[8px] font-bold font-mono rounded-md border uppercase ${
                        statusType === t 
                          ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue" 
                          : "bg-white/5 border-white/5 text-gray-500 hover:text-gray-300"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value)}
                  placeholder={
                    statusType === "text" ? "🔑 Share secure bulletin thoughts..." :
                    statusType === "photo" ? "📸 Describe snapshot for Sector 4..." :
                    "🎤 Recorded voice note capsule text..."
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyber-blue/40 placeholder-gray-600"
                />
              </div>

              <div className="flex items-center justify-between pt-1 text-[10px]">
                <div className="flex items-center space-x-2 text-gray-500 font-mono">
                  <span>Privacy:</span>
                  <select 
                    value={statusPrivacy} 
                    onChange={(e) => setStatusPrivacy(e.target.value as any)}
                    className="bg-black/30 border border-white/5 text-[9px] px-1.5 py-0.5 rounded-md focus:outline-none"
                  >
                    <option value="contacts">Trusted Contacts Only</option>
                    <option value="private">Strict Vault isolated</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="px-3.5 py-1.5 bg-gradient-to-r from-cyber-blue to-emerald-500 hover:opacity-95 text-black font-extrabold rounded-lg flex items-center space-x-1 shadow-md text-[10px]"
                >
                  <Send className="w-3 h-3" />
                  <span>PUBLISH STATUS</span>
                </button>
              </div>
            </form>

            {/* Active Statuses list */}
            <div className="space-y-2.5">
              <span className="text-[9px] font-mono text-gray-500 tracking-widest pl-1 block uppercase">TRUSTED BULLETINS (24H EPHEMERAL)</span>

              <div className="space-y-2">
                {statusesList.map(status => (
                  <div 
                    key={status.id}
                    onClick={() => handleViewStatus(status)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      status.isMuted 
                        ? "bg-white/5 border-white/5 opacity-50" 
                        : "bg-white/5 border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <img 
                          src={status.avatar} 
                          alt="" 
                          className="w-10 h-10 rounded-full object-cover border border-cyber-blue"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-cyber-blue rounded-full border border-black animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-white">{status.user}</h4>
                        <div className="flex items-center space-x-1.5 mt-0.5">
                          <span className="text-[8px] font-mono text-gray-500">{status.time}</span>
                          <span className="text-[8px] font-mono text-cyber-blue uppercase bg-cyber-blue/5 px-1 rounded-sm">
                            {status.type}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <div className="text-right">
                        <span className="text-[9px] font-mono text-gray-400 block">{status.viewsCount} views</span>
                        <span className="text-[8px] text-gray-600 block font-mono">{status.expiry}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FULLSCREEN INDIVIDUAL STATUS VIEWER WITH REACTION OVERLAYS */}
        {activeSubTab === "status" && activeStatusView && (
          <div className="bg-black/90 border border-white/10 rounded-2xl p-5 space-y-4 animate-scale-up relative">
            <button 
              onClick={() => setActiveStatusView(null)}
              className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white"
            >
              <VolumeX className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-3 border-b border-white/5 pb-3">
              <img 
                src={activeStatusView.avatar} 
                alt="" 
                className="w-10 h-10 rounded-full border border-cyber-blue"
                referrerPolicy="no-referrer"
              />
              <div>
                <h3 className="text-xs font-bold text-white">{activeStatusView.user}</h3>
                <span className="text-[8px] text-gray-500 font-mono">{activeStatusView.time} (Expires {activeStatusView.expiry})</span>
              </div>
            </div>

            {/* Simulated Multimedia content rendering */}
            <div className="py-6 flex flex-col items-center justify-center bg-[#06080d] border border-white/5 rounded-xl min-h-[140px] px-4 relative">
              {activeStatusView.type === "photo" && activeStatusView.mediaUrl ? (
                <div className="space-y-3 text-center">
                  <img 
                    src={activeStatusView.mediaUrl} 
                    alt="Status media" 
                    className="w-full max-h-32 rounded-lg object-cover border border-white/10"
                    referrerPolicy="no-referrer"
                  />
                  <p className="text-xs text-white tracking-wide font-extrabold">{activeStatusView.content}</p>
                </div>
              ) : (
                <p className="text-sm text-center text-cyber-blue font-extrabold max-w-xs leading-relaxed italic">
                  "{activeStatusView.content}"
                </p>
              )}
            </div>

            {/* Quick Reactions array */}
            <div className="flex items-center justify-around py-2 border-y border-white/5">
              {[
                { emoji: "👍", count: activeStatusView.reactions["👍"] || 0 },
                { emoji: "❤️", count: activeStatusView.reactions["❤️"] || 0 },
                { emoji: "🚨", count: activeStatusView.reactions["🚨"] || 0 },
                { emoji: "👏", count: activeStatusView.reactions["👏"] || 0 }
              ].map((rec, i) => (
                <button
                  key={i}
                  onClick={() => handleReactStatus(activeStatusView.id, rec.emoji)}
                  className="px-3 py-1.5 bg-white/5 hover:bg-cyber-blue/10 border border-white/5 rounded-xl text-xs font-mono font-bold flex items-center space-x-1.5 transition-all text-gray-300"
                >
                  <span>{rec.emoji}</span>
                  <span className="text-[9px] text-cyber-blue">{rec.count}</span>
                </button>
              ))}
            </div>

            {/* Seen by audit tray */}
            <div className="p-3 bg-white/5 rounded-xl space-y-2">
              <button 
                onClick={() => setViewersDrawerOpen(!viewersDrawerOpen)}
                className="w-full flex items-center justify-between text-[10px] font-mono text-gray-400 font-bold"
              >
                <span>Seen by {activeStatusView.viewsCount} Trusted Nodes</span>
                <span>{viewersDrawerOpen ? "HIDE AUDIT" : "VIEW AUDIT"}</span>
              </button>

              {viewersDrawerOpen && (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {activeStatusView.seenBy.map((viewer: string, idx: number) => (
                    <span 
                      key={idx} 
                      className="text-[8px] font-mono bg-black/40 border border-white/5 text-gray-400 px-2 py-0.5 rounded-full"
                    >
                      {viewer}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Comment Reply Capsule */}
            <form onSubmit={(e) => handleReplyStatus(e, activeStatusView.id)} className="flex space-x-2 pt-1">
              <input
                type="text"
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                placeholder="Send a private encypted reply..."
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:outline-none"
              />
              <button 
                type="submit"
                className="p-2 bg-cyber-blue text-black font-bold rounded-xl"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            {/* Replies section */}
            {activeStatusView.replies.length > 0 && (
              <div className="pt-2 space-y-2 border-t border-white/5">
                <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest block">Active Conversation Capsule Replies</span>
                <div className="space-y-1.5 max-h-24 overflow-y-auto scrollbar-thin">
                  {activeStatusView.replies.map((rep: any, i: number) => (
                    <div key={i} className="bg-black/40 p-2 rounded-xl text-[10px] border border-white/5">
                      <div className="flex justify-between font-bold text-gray-400">
                        <span>{rep.author}</span>
                        <span className="text-[8px] font-mono">{rep.time}</span>
                      </div>
                      <p className="text-white mt-0.5 leading-normal">{rep.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex space-x-2 pt-1 text-[10px] font-bold font-mono">
              <button 
                onClick={() => handleMuteStatus(activeStatusView.id)}
                className="flex-1 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center space-x-1"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>MUTE BULLETIN UPDATES</span>
              </button>
              <button 
                onClick={() => setActiveStatusView(null)}
                className="flex-1 py-1.5 rounded-xl bg-white/5 border border-white/15 text-gray-400 flex items-center justify-center"
              >
                CLOSE BULLETIN
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: CHANNELS MODULE */}
        {activeSubTab === "channels" && !activeChannel && (
          <div className="space-y-4 animate-fade-in">
            {/* Create Channel Modal form trigger button */}
            <div className="flex justify-between items-center bg-[#0c101a] border border-white/5 rounded-2xl p-4">
              <div>
                <h3 className="text-xs font-bold text-white flex items-center space-x-1">
                  <Compass className="w-4 h-4 text-cyber-blue" />
                  <span>Publish Safe Security Bulletin Channel</span>
                </h3>
                <p className="text-[9px] text-gray-500 mt-0.5">Allow public or private community followers to verify updates.</p>
              </div>
              <button
                onClick={() => setShowCreateChannel(true)}
                className="p-2 bg-cyber-blue/15 border border-cyber-blue/30 text-cyber-blue rounded-xl flex items-center space-x-1 text-[10px] font-bold font-mono uppercase"
              >
                <Plus className="w-4 h-4" />
                <span>CREATE</span>
              </button>
            </div>

            {/* New Channel Dialog modal */}
            {showCreateChannel && (
              <form onSubmit={handleCreateChannel} className="bg-cyber-dark border border-white/15 p-4 rounded-2xl space-y-3 animate-fade-in">
                <h4 className="text-xs font-extrabold text-cyber-blue">Initialize Secure Channel Configuration</h4>
                <div className="space-y-1">
                  <label className="text-[8px] font-mono text-gray-500 uppercase">Channel Title</label>
                  <input
                    type="text"
                    value={newChannelName}
                    onChange={(e) => setNewChannelName(e.target.value)}
                    placeholder="e.g. Cryptography Operations"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-mono text-gray-500 uppercase">Channel Description Bulletin</label>
                  <textarea
                    value={newChannelDesc}
                    onChange={(e) => setNewChannelDesc(e.target.value)}
                    placeholder="Brief objective updates logs description..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white h-16 resize-none"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newChannelPrivate}
                    onChange={(e) => setNewChannelPrivate(e.target.checked)}
                    id="is_priv_chan"
                    className="rounded text-cyber-blue focus:ring-0 bg-black/50"
                  />
                  <label htmlFor="is_priv_chan" className="text-[10px] font-bold text-gray-400">Strictly private/invite-only cryptolink channel</label>
                </div>
                <div className="flex space-x-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCreateChannel(false)}
                    className="flex-1 py-2 bg-white/5 border border-white/10 text-gray-400 rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-cyber-blue text-black font-extrabold rounded-xl text-xs"
                  >
                    DEPLOY CHANNEL
                  </button>
                </div>
              </form>
            )}

            {/* Channels lists */}
            <div className="space-y-2.5">
              <span className="text-[9px] font-mono text-gray-500 tracking-widest pl-1 block uppercase">ACTIVE COMMUNITY BROADCAST CHANNELS</span>
              
              <div className="space-y-2.5">
                {channelsList.map(chan => (
                  <div
                    key={chan.id}
                    onClick={() => setActiveChannel(chan)}
                    className="p-3.5 bg-white/5 border border-white/10 rounded-2xl space-y-2 hover:border-white/20 transition-all cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={chan.avatar}
                          alt=""
                          className="w-9 h-9 rounded-full object-cover border border-white/10"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-white flex items-center space-x-1">
                            <span>{chan.name}</span>
                            {chan.isVerified && (
                              <UserCheck className="w-3.5 h-3.5 text-cyber-blue shrink-0" />
                            )}
                          </h4>
                          <span className="text-[8px] font-mono text-gray-500">
                            {chan.followers} clearance nodes • {chan.isPrivate ? "PRIVATE" : "PUBLIC"}
                          </span>
                        </div>
                      </div>

                      {chan.isTrending && (
                        <span className="text-[7px] font-mono text-emerald-500 bg-emerald-500/10 border border-emerald-500/25 px-1.5 py-0.5 rounded-md uppercase font-bold animate-pulse">
                          Trending
                        </span>
                      )}
                    </div>

                    <p className="text-[10px] text-gray-400 leading-normal line-clamp-2 pl-0.5">
                      {chan.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FULLSCREEN INDIVIDUAL CHANNEL INTERACTION PANEL */}
        {activeSubTab === "channels" && activeChannel && (
          <div className="space-y-4 animate-fade-in">
            {/* Header with info and back btn */}
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center">
              <div className="flex items-center space-x-2.5">
                <img
                  src={activeChannel.avatar}
                  alt=""
                  className="w-10 h-10 rounded-full object-cover border border-cyber-blue"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="text-xs font-extrabold text-white flex items-center space-x-1">
                    <span>{activeChannel.name}</span>
                    {activeChannel.isVerified && <UserCheck className="w-3.5 h-3.5 text-cyber-blue" />}
                  </h3>
                  <p className="text-[8px] font-mono text-gray-500">{activeChannel.followers} Subscribers</p>
                </div>
              </div>

              <div className="flex space-x-1.5 text-[9px] font-bold font-mono">
                <button
                  onClick={() => handleFollowChannel(activeChannel.id)}
                  className={`px-3 py-1.5 rounded-xl border transition-all ${
                    activeChannel.isFollowing
                      ? "bg-[#0d1527] border-cyber-blue/30 text-cyber-blue"
                      : "bg-cyber-blue text-black font-black"
                  }`}
                >
                  {activeChannel.isFollowing ? "SUBSCRIBED" : "SUBSCRIBE"}
                </button>
                <button
                  onClick={() => setActiveChannel(null)}
                  className="px-2 py-1.5 bg-white/5 border border-white/10 text-gray-400 hover:text-white rounded-xl"
                >
                  LEAVE
                </button>
              </div>
            </div>

            {/* Bulletin publisher form */}
            {activeChannel.isFollowing && (
              <form onSubmit={handleAddChannelPost} className="bg-[#0b0c10] border border-white/10 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono text-cyber-blue uppercase tracking-wider">Publish Channel Post</span>
                  <div className="flex space-x-1.5 text-[8px] font-bold font-mono">
                    <button
                      type="button"
                      onClick={() => setPostType("text")}
                      className={`px-2 py-0.5 border rounded-md uppercase ${
                        postType === "text" ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue" : "bg-white/5 border-white/5 text-gray-500"
                      }`}
                    >
                      TEXT BULLETIN
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostType("poll")}
                      className={`px-2 py-0.5 border rounded-md uppercase ${
                        postType === "poll" ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue" : "bg-white/5 border-white/5 text-gray-500"
                      }`}
                    >
                      SECURE POLL
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={channelPostText}
                    onChange={(e) => setChannelPostText(e.target.value)}
                    placeholder={postType === "text" ? "Broadcast news or intelligence bulletin..." : "Enter poll question description..."}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyber-blue/40"
                  />

                  {postType === "poll" && (
                    <div className="space-y-1.5 pt-1">
                      {pollOptions.map((opt, i) => (
                        <input
                          key={i}
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const updated = [...pollOptions];
                            updated[i] = e.target.value;
                            setPollOptions(updated);
                          }}
                          placeholder={`Option #${i + 1}`}
                          className="w-full bg-black/50 border border-white/5 rounded-xl px-2.5 py-1.5 text-[10px] text-gray-300 focus:outline-none"
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => setPollOptions([...pollOptions, ""])}
                        className="text-[8px] font-mono text-cyber-blue hover:underline"
                      >
                        + Add Poll Option
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-gradient-to-tr from-cyber-blue to-[#00ff9d] text-black font-extrabold rounded-xl text-[10px]"
                  >
                    BROADCAST POST
                  </button>
                </div>
              </form>
            )}

            {/* Feed posts */}
            <div className="space-y-3.5">
              <span className="text-[9px] font-mono text-gray-500 tracking-widest pl-1 block uppercase">CHANNEL BULLETIN FEED</span>

              {activeChannel.posts.length > 0 ? (
                activeChannel.posts.map((post: any) => (
                  <div key={post.id} className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center space-x-2.5">
                      <img
                        src={post.avatar}
                        alt=""
                        className="w-8 h-8 rounded-full border border-white/10"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="text-[11px] font-extrabold text-white">{post.author}</h4>
                        <span className="text-[8px] font-mono text-gray-500">{post.time} • Secure Broadcast</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-gray-300 leading-relaxed pl-0.5">
                      {post.content}
                    </p>

                    {/* Interactive Poll renders */}
                    {post.type === "poll" && post.poll && (
                      <div className="bg-black/35 border border-white/5 rounded-xl p-3 space-y-2 font-mono text-[10px]">
                        <p className="font-bold text-cyber-blue text-[9px] uppercase tracking-wider">🔒 ACTIVE HANDSHAKE POLL:</p>
                        <div className="space-y-1.5">
                          {post.poll.options.map((opt: any, optIdx: number) => {
                            const pct = post.poll.totalVotes > 0 ? Math.round((opt.votes / post.poll.totalVotes) * 100) : 0;
                            return (
                              <button
                                key={optIdx}
                                onClick={() => handleVotePoll(activeChannel.id, post.id, optIdx)}
                                className="w-full text-left relative overflow-hidden p-2 rounded-lg border border-white/5 hover:border-cyber-blue/30 transition-all flex justify-between items-center bg-black/10 shrink-0"
                              >
                                <div className="absolute inset-y-0 left-0 bg-cyber-blue/5 transition-all duration-500" style={{ width: `${pct}%` }} />
                                <span className="z-10 text-gray-300">{opt.text}</span>
                                <span className="z-10 font-bold text-cyber-blue">{pct}% ({opt.votes})</span>
                              </button>
                            );
                          })}
                        </div>
                        <span className="text-[8px] text-gray-500 block text-right">Total Votes: {post.poll.totalVotes}</span>
                      </div>
                    )}

                    {/* Channel post comments section */}
                    <div className="bg-black/20 rounded-xl p-2.5 border border-white/5 space-y-2">
                      <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest block">Trusted Node Commentary</span>
                      
                      {post.comments && post.comments.length > 0 ? (
                        <div className="space-y-1.5 max-h-24 overflow-y-auto scrollbar-thin">
                          {post.comments.map((comm: any, cIdx: number) => (
                            <div key={cIdx} className="bg-black/30 p-1.5 rounded-lg text-[9px] border border-white/5">
                              <div className="flex justify-between text-cyber-blue font-bold">
                                <span>{comm.author}</span>
                                <span>{comm.time}</span>
                              </div>
                              <p className="text-gray-300 mt-0.5 leading-normal">{comm.text}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[8px] font-mono text-gray-600 block pl-0.5">No comments on this bulletin post yet.</span>
                      )}

                      {/* Comment input form */}
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const inputVal = (e.currentTarget.elements.namedItem("c_text") as HTMLInputElement).value;
                          if (!inputVal.trim()) return;
                          try {
                            const res = await fetch("/api/channels/posts/comment", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ channelId: activeChannel.id, postId: post.id, commentText: inputVal })
                            });
                            if (res.ok) {
                              const d = await res.json();
                              setChannelsList(prev => prev.map(c => {
                                if (c.id === activeChannel.id) {
                                  return { ...c, posts: c.posts.map(p => p.id === post.id ? d.post : p) };
                                }
                                return c;
                              }));
                              setActiveChannel(prev => ({
                                ...prev,
                                posts: prev.posts.map(p => p.id === post.id ? d.post : p)
                              }));
                              (e.currentTarget.elements.namedItem("c_text") as HTMLInputElement).value = "";
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="flex space-x-1.5 pt-1.5"
                      >
                        <input
                          type="text"
                          name="c_text"
                          placeholder="Add secure E2E feedback comment..."
                          className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-[10px] text-white focus:outline-none placeholder-gray-600"
                        />
                        <button type="submit" className="px-2 py-1 bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue text-[9px] font-bold rounded-lg uppercase">
                          SEND
                        </button>
                      </form>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-gray-500 font-mono text-xs">This channel feed has no bulletin postings yet.</div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: BROADCAST MODULE */}
        {activeSubTab === "broadcast" && !activeBroadcast && (
          <div className="space-y-4 animate-fade-in">
            {/* Create Broadcast layout trigger */}
            <div className="bg-[#0c101a] border border-white/5 rounded-2xl p-4 flex justify-between items-center">
              <div>
                <h3 className="text-xs font-bold text-white flex items-center space-x-1">
                  <Radio className="w-4 h-4 text-cyber-blue animate-pulse" />
                  <span>Configure E2E Broadcast List</span>
                </h3>
                <p className="text-[9px] text-gray-500 mt-0.5">Symmetrically transmit secure packages to multiple nodes simultaneously.</p>
              </div>
              <button
                onClick={() => setShowCreateBroadcast(true)}
                className="p-2 bg-cyber-blue/15 border border-cyber-blue/30 text-cyber-blue rounded-xl flex items-center space-x-1 text-[10px] font-bold font-mono uppercase"
              >
                <Plus className="w-4.5 h-4.5" />
                <span>NEW</span>
              </button>
            </div>

            {/* Create Broadcast form drawer */}
            {showCreateBroadcast && (
              <form onSubmit={handleCreateBroadcast} className="bg-cyber-dark border border-white/15 p-4 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-cyber-blue">Initialize Symmetric Broadcast Pipeline</h4>
                
                <div className="space-y-1">
                  <label className="text-[8px] font-mono text-gray-500 uppercase">Broadcast Name</label>
                  <input
                    type="text"
                    value={newBroadcastName}
                    onChange={(e) => setNewBroadcastName(e.target.value)}
                    placeholder="e.g. All Active Enclave Agents"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[8px] font-mono text-gray-500 uppercase block">Select Recipients (Symmetric Handshake)</label>
                  <div className="grid grid-cols-2 gap-2 max-h-24 overflow-y-auto scrollbar-thin p-1 bg-black/30 rounded-xl">
                    {["Mom", "Officer James", "Ayesha (SysAdmin)", "Doctor Sarah", "Gate_Ctrl_Agent", "Sector4_Patrol"].map(contact => {
                      const selected = selectedContacts.includes(contact);
                      return (
                        <button
                          key={contact}
                          type="button"
                          onClick={() => {
                            if (selected) setSelectedContacts(selectedContacts.filter(c => c !== contact));
                            else setSelectedContacts([...selectedContacts, contact]);
                          }}
                          className={`p-1.5 border rounded-lg text-left text-[9px] font-bold truncate flex items-center justify-between ${
                            selected ? "bg-cyber-blue/10 border-cyber-blue text-cyber-blue" : "bg-black/20 border-white/5 text-gray-500"
                          }`}
                        >
                          <span>{contact}</span>
                          {selected && <Check className="w-3 h-3 text-cyber-blue shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex space-x-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCreateBroadcast(false)}
                    className="flex-1 py-1.5 bg-white/5 border border-white/10 text-gray-400 rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-cyber-blue text-black font-extrabold rounded-xl text-xs"
                  >
                    LAUNCH PIPELINE
                  </button>
                </div>
              </form>
            )}

            {/* Broadcast lists list */}
            <div className="space-y-2.5">
              <span className="text-[9px] font-mono text-gray-500 tracking-widest pl-1 block uppercase">ACTIVE SYMMETRIC PIPELINE REGISTRIES</span>
              
              <div className="space-y-2.5">
                {broadcastsList.map(broad => (
                  <div
                    key={broad.id}
                    onClick={() => {
                      setActiveBroadcast(broad);
                      setBroadcastStats(null);
                    }}
                    className="p-3.5 bg-white/5 border border-white/10 rounded-2xl hover:border-white/20 transition-all cursor-pointer space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-white flex items-center space-x-1.5">
                        <Radio className="w-3.5 h-3.5 text-cyber-blue animate-pulse" />
                        <span>{broad.name}</span>
                      </h4>
                      <span className="text-[8px] font-mono text-gray-500">{broad.recipientsCount} recipient channels</span>
                    </div>

                    <div className="bg-black/35 border border-white/5 rounded-xl p-2 font-mono text-[9px] text-gray-500 space-y-1">
                      <div className="flex justify-between">
                        <span>Last Dispatch:</span>
                        <span className="text-gray-300 truncate max-w-[180px]">"{broad.lastSentMessage}"</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery Rate:</span>
                        <span className="text-cyber-green">{broad.deliveryRate} success</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* INDIVIDUAL ACTIVE BROADCAST LIST CONTROLLER */}
        {activeSubTab === "broadcast" && activeBroadcast && (
          <div className="space-y-4 animate-fade-in">
            {/* Header / Info card */}
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex justify-between items-center">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue rounded-xl">
                  <Radio className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">{activeBroadcast.name}</h3>
                  <p className="text-[8px] font-mono text-gray-500">{activeBroadcast.recipientsCount} Recipients</p>
                </div>
              </div>

              <button
                onClick={() => setActiveBroadcast(null)}
                className="px-2.5 py-1 bg-white/5 border border-white/10 text-gray-400 hover:text-white rounded-xl text-[9px] font-bold font-mono uppercase"
              >
                GO BACK
              </button>
            </div>

            {/* Broadcast Transmitter message box */}
            <form onSubmit={handleSendBroadcast} className="bg-[#0b0c10] border border-white/10 rounded-2xl p-4 space-y-3.5">
              <span className="text-[9px] font-mono text-cyber-blue uppercase tracking-wider block">DISPATCH ENVELOPE TRANSMITTER</span>
              <div className="relative">
                <input
                  type="text"
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="Type symmetric package payload to dispatch..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyber-blue/40"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-cyber-blue text-black font-extrabold rounded-xl text-[10px]"
                >
                  DISPATCH TO RECIPIENTS
                </button>
              </div>
            </form>

            {/* Delivery Stats Box */}
            {broadcastStats && (
              <div className="bg-[#04060a] border border-white/10 rounded-2xl p-4 space-y-3 animate-fade-in">
                <span className="text-[9px] font-mono text-cyber-green uppercase tracking-widest block">TELEMETRY DISPATCH SUCCESS</span>
                <div className="bg-black/40 border border-white/5 rounded-xl p-3 font-mono text-[9px] text-gray-400 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Symmetric Delivery Clearance:</span>
                    <span className="text-white font-bold">{broadcastStats.sentCount} / {broadcastStats.sentCount} nodes</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Dispatch Time:</span>
                    <span className="text-white">{broadcastStats.timestamp} UTC</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Package Delivery Integrity:</span>
                    <span className="text-cyber-green">AES-256 Signature verified</span>
                  </div>
                </div>
              </div>
            )}

            {/* Broadcast recipients lists */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">AUTHORIZED CONTACT NODES IN PIPELINE</span>
              <div className="grid grid-cols-2 gap-2">
                {activeBroadcast.recipients.map((rec: string, i: number) => (
                  <div key={i} className="p-2.5 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between text-[10px]">
                    <span className="font-extrabold text-white truncate">{rec}</span>
                    <span className="text-[8px] font-mono text-cyber-green flex items-center space-x-0.5">
                      <CheckCheck className="w-3 h-3 text-cyber-green shrink-0" />
                      <span>SECURE</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SECURE PROFILE & DECENTRALIZED SCANNER */}
        {activeSubTab === "qr" && (
          <div className="space-y-4 animate-fade-in text-gray-200">
            {/* Mode selectors */}
            <div className="grid grid-cols-2 gap-2 text-[9px] font-extrabold font-mono uppercase">
              <button
                onClick={() => setQrInputMode("profile")}
                className={`py-2 border rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  qrInputMode === "profile" ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue shadow-md" : "bg-black/30 border-white/5 text-gray-500 hover:text-gray-400"
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>My Profile & QR Codes</span>
              </button>
              <button
                onClick={() => {
                  setQrInputMode("scanner");
                  setScannedResult(null);
                }}
                className={`py-2 border rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                  qrInputMode === "scanner" ? "bg-cyber-blue/15 border-cyber-blue text-cyber-blue shadow-md" : "bg-black/30 border-white/5 text-gray-500 hover:text-gray-400"
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Enclave Scanner Receiver</span>
              </button>
            </div>

            {/* Profile QR Render & Customizer */}
            {qrInputMode === "profile" && qrProfileData && (
              <div className="space-y-4">
                {/* Advanced Profile Customizer Container */}
                <div className="bg-[#0b0c10] border border-white/10 rounded-2xl overflow-hidden shadow-xl relative space-y-4">
                  {/* DYNAMIC COVER PHOTO RENDERER */}
                  <div className="h-24 w-full relative overflow-hidden bg-cover bg-center transition-all duration-500" style={{ backgroundImage: `url('${profileCoverPhoto}')` }}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
                    <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/60 border border-white/10 rounded-md font-mono text-[8px] text-cyber-blue uppercase tracking-wider">
                      MESH PROFILE INTERCONNECT
                    </div>
                  </div>

                  {/* Profile Layout Overlay */}
                  <div className="px-4 pb-4 space-y-4 -mt-10 relative z-10">
                    <div className="flex items-end justify-between">
                      {/* Active Profile Photo displaying current photo selection */}
                      <div className="relative group">
                        <img
                          src={profilePhotoOptions.find(o => o.id === activeProfilePhotoId)?.url || profilePhotoOptions[0].url}
                          alt="Tactical Avatar"
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-2xl border-2 border-cyber-blue bg-cyber-dark object-cover shadow-lg"
                        />
                        <div className="absolute -bottom-1 -right-1 bg-cyber-blue text-black p-1 rounded-lg">
                          <ShieldAlert className="w-3 h-3" />
                        </div>
                      </div>

                      {/* Display name with quick edit option */}
                      <div className="flex-1 ml-3 min-w-0">
                        <div className="flex items-center space-x-1">
                          <input
                            type="text"
                            value={profileUsername}
                            onChange={(e) => {
                              setProfileUsername(e.target.value);
                              localStorage.setItem("safehome_profile_username", e.target.value);
                            }}
                            placeholder="Enter Username"
                            className="bg-black/40 border border-white/5 text-xs font-extrabold text-white px-2 py-1 rounded-md focus:outline-none focus:border-cyber-blue font-mono"
                          />
                        </div>
                        <span className="text-[7px] font-mono text-gray-500 uppercase tracking-wider block mt-1 ml-0.5">MESH COMPLIANT USERNAME</span>
                      </div>
                    </div>

                    {/* COVER VISUAL TYPE PICKER */}
                    <div className="space-y-1.5">
                      <label className="text-[8px] font-mono text-gray-500 uppercase block">Secure Cover Wallpaper (Asymmetric Theme)</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { name: "Hex-grid", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80" },
                          { name: "Terminal", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=300&q=80" },
                          { name: "Cosmic", url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=300&q=80" },
                          { name: "Slate", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80" }
                        ].map((cover, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setProfileCoverPhoto(cover.url);
                              localStorage.setItem("safehome_profile_cover", cover.url);
                              triggerNotification("silent", "Cover Art Updated", `Switched template to ${cover.name} pattern.`);
                            }}
                            className={`py-1 rounded border font-mono text-[8px] uppercase font-bold text-center truncate ${
                              profileCoverPhoto === cover.url ? "border-cyber-blue bg-cyber-blue/10 text-cyber-blue" : "border-white/5 bg-white/5 text-gray-500 hover:text-gray-300"
                            }`}
                          >
                            {cover.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* MULTI PROFILE IMAGES GALLERY SELECTOR */}
                    <div className="space-y-1.5">
                      <label className="text-[8px] font-mono text-gray-500 uppercase block">Active Holographic Avatars</label>
                      <div className="flex space-x-2">
                        {profilePhotoOptions.map(photo => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => {
                              setActiveProfilePhotoId(photo.id);
                              localStorage.setItem("safehome_profile_photo_id", photo.id);
                              triggerNotification("silent", "Tactical Avatar Updated", `Hologram mask preset set to ${photo.label}`);
                            }}
                            className={`p-0.5 rounded-xl border transition-all ${
                              activeProfilePhotoId === photo.id ? "border-cyber-blue scale-105" : "border-white/5 opacity-40 hover:opacity-100"
                            }`}
                          >
                            <img src={photo.url} alt={photo.label} className="w-10 h-10 rounded-lg object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* EDITABLE BIO & SOCIAL ANCHORS */}
                    <div className="space-y-2">
                      <div className="space-y-1">
                        <label className="text-[8px] font-mono text-gray-500 uppercase block">Biographical Crypt Signature (Status Bio)</label>
                        <textarea
                          rows={2}
                          value={profileBio}
                          onChange={(e) => {
                            setProfileBio(e.target.value);
                            localStorage.setItem("safehome_profile_bio", e.target.value);
                          }}
                          placeholder="State your operative deployment objective..."
                          className="w-full bg-black/60 border border-white/10 rounded-xl p-2 text-[10px] text-gray-300 focus:outline-none focus:border-cyber-blue font-mono resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <label className="text-[8px] font-mono text-gray-500 uppercase block">Mesh Identity Anchor</label>
                          <input
                            type="text"
                            value={profileSocialLink}
                            onChange={(e) => {
                              setProfileSocialLink(e.target.value);
                              localStorage.setItem("safehome_profile_social", e.target.value);
                            }}
                            placeholder="github://operative-103"
                            className="w-full bg-black/60 border border-white/10 rounded-xl px-2 py-1.5 text-[9px] text-gray-400 focus:outline-none focus:border-cyber-blue font-mono"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[8px] font-mono text-gray-500 uppercase block">Encryption Cert ID</label>
                          <input
                            type="text"
                            readOnly
                            value="X.509-Ed25519-Signed"
                            className="w-full bg-black/30 border border-white/5 rounded-xl px-2 py-1.5 text-[9px] text-gray-600 font-mono focus:outline-none cursor-not-allowed"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECURE GRANULAR PRIVACY CONTROLS */}
                    <div className="bg-black/40 border border-white/5 rounded-2xl p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5">
                          <EyeOff className="w-3.5 h-3.5 text-cyber-blue" />
                          <div>
                            <span className="text-[9px] font-mono font-bold text-gray-200 block">Stealth Node Masking Mode</span>
                            <span className="text-[7px] text-gray-500 block">Hides presence, read beacons, and typing waves.</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPrivacyStealthMode(!privacyStealthMode);
                            triggerNotification("push", privacyStealthMode ? "Stealth Mode Deactivated" : "Stealth Mode Activated", "Your presence signature status is locked down.", undefined);
                          }}
                          className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                            privacyStealthMode ? "bg-[#00ff9d]/15 text-[#00ff9d] border border-[#00ff9d]/20" : "bg-white/5 text-gray-500"
                          }`}
                        >
                          {privacyStealthMode ? "STEALTH" : "PUBLIC"}
                        </button>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-2.5">
                        <div className="flex items-center space-x-1.5">
                          <Network className="w-3.5 h-3.5 text-cyber-blue" />
                          <div>
                            <span className="text-[9px] font-mono font-bold text-gray-200 block">Trusted Enclave Messaging Guard</span>
                            <span className="text-[7px] text-gray-500 block">Blocks any inbound packets not signed by trusted QR pairs.</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPrivacyEnclaveOnly(!privacyEnclaveOnly);
                            triggerNotification("silent", "DM Protection Toggled", "Encryption requirements updated.");
                          }}
                          className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                            privacyEnclaveOnly ? "bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/20" : "bg-white/5 text-gray-500"
                          }`}
                        >
                          {privacyEnclaveOnly ? "STRICT" : "PERMISSIVE"}
                        </button>
                      </div>
                    </div>

                    {/* AESTHETIC VISUAL MOCKUP OF HIGH-FIDELITY PROFILE QR */}
                    <div className="bg-[#07080f] border border-cyber-blue/10 rounded-2xl p-4 flex flex-col items-center justify-center space-y-3.5 relative overflow-hidden">
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,240,255,0.06)_0%,transparent_70%)] pointer-events-none" />
                      
                      <span className="text-[8px] font-mono text-cyber-blue uppercase tracking-widest block text-center font-bold">AES-256 SECURED SHARED PROFILE</span>

                      <div className="p-3 bg-white border-2 border-cyber-blue rounded-2xl relative shadow-[0_0_15px_rgba(0,240,255,0.15)] shrink-0">
                        <div className="w-24 h-24 bg-black flex items-center justify-center relative p-1.5 rounded-lg">
                          <QrCode className="w-full h-full text-white" strokeWidth={1} />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="p-1 bg-[#0b0c10] border border-white/20 rounded-lg shadow-md">
                              <Lock className="w-4 h-4 text-cyber-blue" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="font-mono text-[8px] text-gray-500 text-center tracking-wider break-all max-w-xs uppercase">
                        Fingerprint Hash: {qrProfileData.myQR}
                      </p>

                      <div className="w-full grid grid-cols-2 gap-2 text-[10px] font-bold font-mono">
                        <button
                          type="button"
                          onClick={() => triggerNotification("push", "PDF QR Invite Generated", "USER_Tactical_Invite.pdf placed in secure download vaults.")}
                          className="py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>SHARE QR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(qrProfileData.myQR);
                            triggerNotification("silent", "Mesh Invite Copied", "Decentralized mesh invite anchor set into secure local buffer clipboard.");
                          }}
                          className="py-1.5 bg-cyber-blue/15 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/20 rounded-xl flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>COPY LINK</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scanned history log */}
                <div className="space-y-2">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">SCANNED INVITATION TELEMETRY LOG</span>
                  <div className="bg-[#030406] border border-white/5 rounded-2xl p-3 divide-y divide-white/5 max-h-[140px] overflow-y-auto scrollbar-thin">
                    {qrProfileData.scannedHistory.map((scan: any) => (
                      <div key={scan.id} className="py-2 flex items-start space-x-2 text-[10px] first:pt-0 last:pb-0">
                        <CheckCheck className="w-4 h-4 text-[#00ff9d] mt-0.5 shrink-0" />
                        <div>
                          <p className="text-gray-300 font-bold">{scan.result}</p>
                          <span className="text-[8px] font-mono text-gray-500 block">{scan.timestamp} UTC</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Scanner simulation panel */}
            {qrInputMode === "scanner" && (
              <div className="space-y-4">
                <div className="bg-[#090b10] border border-white/10 rounded-2xl p-5 space-y-4 relative overflow-hidden flex flex-col items-center">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">CAMERA FEED INVITE EMULATOR</span>

                  {/* Simulated viewfinder target */}
                  <div className="w-full max-w-[240px] aspect-square rounded-2xl bg-[#030406] border border-white/5 relative flex items-center justify-center overflow-hidden">
                    <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyber-blue" />
                    <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyber-blue" />
                    <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cyber-blue" />
                    <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-cyber-blue" />

                    <div className="w-full h-0.5 bg-cyber-blue/50 absolute top-1/2 left-0 -translate-y-1/2 animate-scan" />

                    <div className="text-center p-3 space-y-2 z-10">
                      <Camera className="w-8 h-8 text-gray-700 mx-auto animate-pulse" />
                      <p className="text-[9px] font-mono text-gray-500">Camera permission verified. Aim at E2E code.</p>
                    </div>
                  </div>

                  {/* Scanner string emulator input box */}
                  <div className="w-full space-y-2 pt-2 border-t border-white/5">
                    <label className="text-[8px] font-mono text-gray-500 uppercase">Input Encoded Deep link Invite value manually</label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={scanInputText}
                        onChange={(e) => setScanInputText(e.target.value)}
                        placeholder="safechat://user/... or safechat://group/..."
                        className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white"
                      />
                      <button
                        onClick={handleScanQR}
                        className="px-3 bg-cyber-blue text-black font-extrabold rounded-xl text-xs"
                      >
                        SIMULATE SCAN
                      </button>
                    </div>
                  </div>

                  {/* Display parsed scan success alert */}
                  {scannedResult && (
                    <div className="w-full p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-[10px] font-mono animate-fade-in flex items-center space-x-2">
                      <CheckCheck className="w-4 h-4 shrink-0" />
                      <span>{scannedResult}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: ADVANCED SECURE FILE VAULT MODULE */}
        {activeSubTab === "files" && (
          <div className="space-y-4 animate-fade-in text-gray-200">
            {/* Quick simulated file upload box with WEBP/GZIP compression telemetry */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!simulatedUploadName.trim()) return;

              const fileExt = simulatedUploadType;
              const originalSizeMB = (Math.random() * 15 + 3).toFixed(1);
              const nameWithExt = simulatedUploadName.trim() + "." + fileExt;

              setIsCompressing(true);
              setCompressionRatio("Analyzing data blocks...");

              // Simulate advanced block-level compression
              await new Promise(resolve => setTimeout(resolve, 1500));

              let compressedSize = "";
              let compressionNote = "";
              if (enableCompressionToggle) {
                const ratio = fileExt === "jpg" ? 85 : fileExt === "mp4" ? 62 : 45; // simulated % reduction
                const savedSize = (parseFloat(originalSizeMB) * (ratio / 100)).toFixed(1);
                compressedSize = (parseFloat(originalSizeMB) - parseFloat(savedSize)).toFixed(1) + " MB";
                compressionNote = `Compressed via GZIP/WEBP (-${ratio}% storage footprint. Saved ${savedSize}MB)`;
              } else {
                compressedSize = originalSizeMB + " MB";
                compressionNote = "No compression (Uncompressed raw layout)";
              }

              setCompressionRatio(compressionNote);
              await new Promise(resolve => setTimeout(resolve, 800));

              try {
                const res = await fetch("/api/files/upload", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: nameWithExt,
                    type: fileExt,
                    size: compressedSize,
                    category: fileExt === "pdf" ? "Documents" : fileExt === "mp4" ? "Videos" : fileExt === "wav" ? "Voice Notes" : "Images"
                  })
                });
                if (res.ok) {
                  const data = await res.json();
                  const newFile = {
                    ...data.file,
                    encryption: enableCompressionToggle ? "AES-256 + GZIP-9 Sealed" : "AES-256 Block-Cipher Sealed"
                  };
                  setFilesList(prev => [newFile, ...prev]);
                  
                  // Setup initial mock folders/tags for new file
                  setFileFolders(prev => ({ ...prev, [newFile.id]: activeFolderView === "Favorites" || activeFolderView === "All" ? "System Logs" : activeFolderView }));
                  setFileTags(prev => ({ ...prev, [newFile.id]: ["#new-import", `#${fileExt}-seal`] }));

                  setSimulatedUploadName("");
                  triggerNotification("push", "File Compressed & Sealed", `Encrypted: ${nameWithExt} successfully placed in vault repository.`, undefined);
                }
              } catch (err) {
                console.error(err);
              } finally {
                setIsCompressing(false);
              }
            }} className="bg-[#0b0c10] border border-white/10 rounded-2xl p-4 space-y-3 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#00ff9d]/5 rounded-full blur-xl pointer-events-none" />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Lock className="w-4 h-4 text-cyber-blue" />
                  <span className="text-[10px] font-mono text-cyber-blue font-bold uppercase tracking-wider block">Cryptographic File Seal & Compressor</span>
                </div>
                <span className="text-[7px] bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue px-2 py-0.5 rounded-md font-mono">ENCLAVE DEPOSIT</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[8px] font-mono text-gray-500 uppercase">File Label</label>
                  <input
                    type="text"
                    value={simulatedUploadName}
                    onChange={(e) => setSimulatedUploadName(e.target.value)}
                    placeholder="Enter file label (e.g., Gate_Security_Logs)..."
                    className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyber-blue font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8px] font-mono text-gray-500 uppercase">Encrypted Container Format</label>
                  <select
                    value={simulatedUploadType}
                    onChange={(e) => setSimulatedUploadType(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl text-xs text-gray-300 focus:outline-none px-2 py-2 font-mono"
                  >
                    <option value="pdf">Symmetric PDF Document</option>
                    <option value="wav">ChaCha20 Voice Recording</option>
                    <option value="mp4">E2E Secure CCTV Video</option>
                    <option value="jpg">Encrypted Photo Snapshot</option>
                  </select>
                </div>
              </div>

              {/* Compression Configuration & Status updates */}
              <div className="flex items-center justify-between p-2.5 bg-black/40 border border-white/5 rounded-xl">
                <div className="flex items-center space-x-2">
                  <RefreshCw className={`w-3.5 h-3.5 text-cyber-blue ${isCompressing ? "animate-spin" : ""}`} />
                  <div>
                    <span className="text-[9px] font-mono font-bold text-gray-300 block">Symmetric WEBP / GZIP Pre-compression</span>
                    <span className="text-[7px] text-gray-500 block">Reduces cloud sync payload constraints by up to 80%.</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEnableCompressionToggle(!enableCompressionToggle)}
                  className={`px-3 py-1 rounded-lg text-[9px] font-bold font-mono transition-all ${
                    enableCompressionToggle ? "bg-[#00ff9d]/15 border border-[#00ff9d]/30 text-[#00ff9d]" : "bg-white/5 border border-white/5 text-gray-500"
                  }`}
                >
                  {enableCompressionToggle ? "ACTIVE" : "BYPASSED"}
                </button>
              </div>

              {isCompressing && (
                <div className="p-3 bg-cyber-blue/5 border border-cyber-blue/20 rounded-xl space-y-1.5 animate-pulse">
                  <div className="flex justify-between text-[8px] font-mono text-cyber-blue">
                    <span>SEALING PIPELINE STATUS</span>
                    <span>COMPRESSING...</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-cyber-blue to-[#00ff9d] h-full w-[65%] animate-pulse" />
                  </div>
                  <span className="text-[8px] font-mono text-gray-400 block">{compressionRatio}</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-1">
                <span className="text-[8px] font-mono text-gray-500">Hash Checksum generated automatically.</span>
                <button
                  type="submit"
                  disabled={isCompressing}
                  className="px-5 py-2 bg-gradient-to-tr from-cyber-blue to-[#00ff9d] text-black font-extrabold rounded-xl text-[10px] uppercase font-mono tracking-wider flex items-center space-x-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>SEAL & ENCRYPT</span>
                </button>
              </div>
            </form>

            {/* Downloader Queue center */}
            {downloadsList.length > 0 && (
              <div className="space-y-2">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">DOWNLOAD HANDSHAKE MANAGER</span>
                <div className="space-y-2.5">
                  {downloadsList.map(dl => (
                    <div key={dl.id} className="p-3 bg-[#0a0d17] border border-white/10 rounded-2xl space-y-2 relative overflow-hidden">
                      <div className="flex justify-between items-center">
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[11px] font-bold text-white truncate">{dl.name}</h4>
                          <span className="text-[8px] font-mono text-gray-500">Payload weight: {dl.size}</span>
                        </div>
                        <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded-md ${
                          dl.status === "completed" ? "text-[#00ff9d] bg-[#00ff9d]/5 border border-[#00ff9d]/10" :
                          dl.status === "paused" ? "text-yellow-400 bg-yellow-400/5 border border-yellow-400/10" : "text-cyber-blue bg-cyber-blue/5 border border-cyber-blue/10 animate-pulse"
                        }`}>
                          {dl.status}
                        </span>
                      </div>

                      {dl.status !== "completed" && (
                        <div className="space-y-1">
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-cyber-blue h-full transition-all duration-700" style={{ width: `${dl.progress}%` }} />
                          </div>
                          <div className="flex justify-between text-[8px] font-mono text-gray-500">
                            <span>Progress: {dl.progress}% ({dl.speed})</span>
                            <span>ETA: {dl.eta}</span>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end space-x-1.5 text-[8px] font-bold font-mono">
                        {dl.status === "downloading" && (
                          <button
                            onClick={() => handleDownloadAction(dl.id, "pause")}
                            className="p-1 px-2.5 bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 rounded-md hover:bg-yellow-400/20"
                          >
                            PAUSE
                          </button>
                        )}
                        {dl.status === "paused" && (
                          <button
                            onClick={() => handleDownloadAction(dl.id, "resume")}
                            className="p-1 px-2.5 bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue rounded-md hover:bg-cyber-blue/20"
                          >
                            RESUME
                          </button>
                        )}
                        {dl.status !== "completed" && (
                          <button
                            onClick={() => handleDownloadAction(dl.id, "cancel")}
                            className="p-1 px-2.5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-md hover:bg-red-500/20"
                          >
                            CANCEL
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Folder Tabs / Tag Filter bar */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest pl-1 block">VAULT FOLDERS</span>
              <div className="flex space-x-1.5 overflow-x-auto scrollbar-none pb-1">
                {[
                  { id: "All", label: "All Items", icon: FileText },
                  { id: "System Logs", label: "System Logs", icon: Folder },
                  { id: "Emergency Media", label: "Emergency Media", icon: Folder },
                  { id: "Favorites", label: "Favorites (*)", icon: Star }
                ].map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => setActiveFolderView(folder.id)}
                    className={`px-3 py-1.5 rounded-xl text-[9px] font-mono font-bold uppercase tracking-wider border flex items-center space-x-1.5 cursor-pointer whitespace-nowrap transition-all ${
                      activeFolderView === folder.id
                        ? "bg-cyber-blue/20 border-cyber-blue text-cyber-blue"
                        : "bg-black/35 border-white/5 text-gray-500 hover:text-gray-300 hover:border-white/10"
                    }`}
                  >
                    <folder.icon className="w-3 h-3" />
                    <span>{folder.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Multimedia Secure Preview Panel (If Selected) */}
            {activePreviewFile && (
              <div className="bg-[#0c0e17] border border-cyber-blue/30 rounded-2xl p-4 space-y-3 shadow-2xl relative animate-fade-in">
                <button
                  type="button"
                  onClick={() => {
                    setActivePreviewFile(null);
                  }}
                  className="absolute top-3 right-3 text-gray-500 hover:text-white text-xs font-mono"
                >
                  CLOSE PREVIEW ✕
                </button>

                <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                  <Eye className="w-4 h-4 text-cyber-blue" />
                  <span className="text-[10px] font-mono text-gray-300 uppercase tracking-widest block font-bold">Secure Enclave Media Player</span>
                </div>

                <div className="bg-black/80 rounded-xl p-4 border border-white/5 flex flex-col items-center justify-center space-y-3 min-h-36">
                  {/* Category-Specific Mock Renderers */}
                  {activePreviewFile.category === "Voice Notes" && (
                    <div className="w-full space-y-3">
                      <div className="flex items-center justify-center space-x-4">
                        <Play className="w-8 h-8 text-cyber-blue cursor-pointer hover:scale-110 transition-transform" />
                        <div className="flex-1 space-y-1">
                          <div className="text-[9px] font-mono text-gray-400">DECRYPTED VOICE STREAM (CHACHA20)</div>
                          {/* Animated Waveform Blocks */}
                          <div className="flex items-end space-x-1 h-8 pt-2">
                            {[12, 24, 8, 32, 16, 28, 6, 22, 14, 30, 10, 26, 4, 18, 12, 34, 14, 8, 20].map((h, i) => (
                              <div 
                                key={i} 
                                className="bg-cyber-blue/60 hover:bg-cyber-blue rounded-sm w-full transition-all duration-300" 
                                style={{ height: `${h}px` }} 
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between text-[8px] font-mono text-gray-500">
                        <span>0:14 / 1:28</span>
                        <span>BITRATE: 256kbps Encrypted</span>
                      </div>
                    </div>
                  )}

                  {activePreviewFile.category === "Videos" && (
                    <div className="w-full text-center space-y-2 relative overflow-hidden rounded-lg">
                      <div className="aspect-video w-full bg-[#111] rounded-lg border border-white/5 flex items-center justify-center relative">
                        <div className="absolute top-2 left-2 flex items-center space-x-1 text-red-500 font-mono text-[8px]">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping mr-1" />
                          <span>LIVE STREAM DECRYPTED</span>
                        </div>
                        {/* Simulation Visual */}
                        <div className="text-center space-y-1">
                          <Video className="w-8 h-8 text-cyber-blue mx-auto opacity-75 animate-pulse" />
                          <div className="text-[9px] font-mono text-gray-400">Sector 4 Perimeter Gate CCTV Feed</div>
                          <div className="text-[7px] text-gray-600">FPS: 30 • ENCRYPTION: GZIP + AES-256</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activePreviewFile.category === "Images" && (
                    <div className="w-full text-center space-y-2">
                      <div className="aspect-video w-full rounded-lg border border-white/5 bg-cover bg-center flex items-center justify-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=400&q=80')` }}>
                        <div className="bg-black/70 p-2 rounded-md border border-white/10 font-mono text-[8px] text-cyber-blue">
                          DECRYPTED JPEG METADATA BUFFER
                        </div>
                      </div>
                    </div>
                  )}

                  {activePreviewFile.category === "Documents" && (
                    <div className="w-full space-y-2 text-left">
                      <div className="p-3 bg-white/5 border border-white/5 rounded-lg space-y-1.5 font-mono text-[9px] text-gray-400">
                        <div className="flex justify-between text-[8px] text-gray-500">
                          <span>DOCUMENT TYPE:</span>
                          <span className="text-white">ENCRYPTED ADOBE PDF</span>
                        </div>
                        <div className="flex justify-between text-[8px] text-gray-500">
                          <span>FILE LENGTH:</span>
                          <span className="text-white">{activePreviewFile.size}</span>
                        </div>
                        <div className="border-t border-white/5 pt-2 text-[8px] leading-relaxed text-gray-400">
                          Secure ledger report showing local mesh networking peer coordinates, cryptographic packet checksum validations, and regional gateway security credentials.
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center bg-black/40 border border-white/5 rounded-xl p-2.5">
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] font-mono font-bold text-white block truncate">{activePreviewFile.name}</span>
                    <span className="text-[7px] font-mono text-gray-500 block truncate">Fingerprint: {activePreviewFile.checksum}</span>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(activePreviewFile.checksum);
                      triggerNotification("silent", "Checksum Copied", "File integrity key recorded to clipboard.");
                    }}
                    className="px-2.5 py-1 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg text-[9px] font-mono shrink-0"
                  >
                    Copy Hash
                  </button>
                </div>
              </div>
            )}

            {/* File manager viewer */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center pl-1">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">SECURE METADATA VAULT ARCHIVES</span>
                <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
              </div>

              {/* Search & filters inside file manager */}
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fileSearch}
                    onChange={(e) => setFileSearch(e.target.value)}
                    placeholder="Search vault files..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-2 py-1.5 text-[10px] text-white focus:outline-none placeholder-gray-600 font-mono"
                  />
                </div>

                <select
                  value={fileCategoryFilter}
                  onChange={(e) => setFileCategoryFilter(e.target.value)}
                  className="bg-black/40 border border-white/10 rounded-xl text-[10px] text-gray-400 px-2 focus:outline-none font-mono"
                >
                  <option value="All">All Categories</option>
                  <option value="Documents">Documents Only</option>
                  <option value="Videos">Videos Only</option>
                  <option value="Voice Notes">Voice Notes Only</option>
                  <option value="Images">Images Only</option>
                </select>
              </div>

              {/* Files metadata list */}
              <div className="space-y-2">
                {filteredFiles.length === 0 ? (
                  <div className="text-center py-8 font-mono text-[9px] text-gray-500 uppercase">
                    No sealed records found in folder "{activeFolderView}"
                  </div>
                ) : (
                  filteredFiles.map(file => {
                    const isFavorited = fileFavorites.includes(file.id);
                    const fileFolder = fileFolders[file.id] || "System Logs";
                    const fileTagList = fileTags[file.id] || ["#restricted"];

                    return (
                      <div key={file.id} className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-2.5 relative overflow-hidden hover:border-white/20 transition-all">
                        <div className="absolute top-0 right-0 flex items-center">
                          <span className="text-[6px] font-mono font-bold bg-cyber-blue/10 border border-white/5 text-cyber-blue px-2 py-0.5 rounded-bl-lg">
                            {file.encryption}
                          </span>
                        </div>

                        <div className="flex items-start space-x-2.5 min-w-0">
                          {/* File Thumbnails Generation */}
                          <div 
                            onClick={() => setActivePreviewFile(file)}
                            className="p-2.5 bg-black/60 border border-white/5 text-gray-400 rounded-xl shrink-0 cursor-pointer hover:border-cyber-blue hover:text-cyber-blue transition-colors relative group"
                          >
                            {file.category === "Documents" ? <FileText className="w-4 h-4" /> : file.category === "Videos" ? <Video className="w-4 h-4" /> : file.category === "Voice Notes" ? <Mic className="w-4 h-4" /> : <Image className="w-4 h-4" />}
                            <span className="absolute inset-0 flex items-center justify-center bg-cyber-blue/80 text-black font-extrabold text-[8px] rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                              PLAY
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            {renamingFileId === file.id ? (
                              <div className="flex items-center space-x-1 mt-0.5">
                                <input
                                  type="text"
                                  value={newFileNameInput}
                                  onChange={(e) => setNewFileNameInput(e.target.value)}
                                  className="bg-black/80 border border-cyber-blue text-xs text-white px-2 py-0.5 rounded-md focus:outline-none font-mono flex-1"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (newFileNameInput.trim()) {
                                      setFilesList(prev => prev.map(f => f.id === file.id ? { ...f, name: newFileNameInput.trim() } : f));
                                      setRenamingFileId(null);
                                      triggerNotification("silent", "File Renamed", `Sealed envelope label updated cleanly.`);
                                    }
                                  }}
                                  className="p-1 bg-[#00ff9d] text-black rounded-md hover:opacity-80"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRenamingFileId(null)}
                                  className="p-1 bg-white/5 text-gray-400 rounded-md hover:text-white"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-1.5">
                                <h4 className="text-[11px] font-extrabold text-white truncate pr-16">{file.name}</h4>
                                <button
                                  onClick={() => {
                                    setRenamingFileId(file.id);
                                    setNewFileNameInput(file.name);
                                  }}
                                  className="opacity-0 group-hover:opacity-100 hover:text-cyber-blue text-gray-500 transition-opacity"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                              </div>
                            )}

                            <span className="text-[8px] font-mono text-gray-500 block mt-0.5">
                              {file.category} • {file.size} • Sealed {file.timestamp}
                            </span>
                          </div>
                        </div>

                        {/* Inline Tag & Folder allocations */}
                        <div className="flex flex-wrap gap-1 items-center">
                          <span className="flex items-center space-x-1 text-[7px] font-mono uppercase bg-cyber-blue/5 border border-cyber-blue/10 px-1.5 py-0.5 rounded text-cyber-blue">
                            <Folder className="w-2 h-2" />
                            <span>{fileFolder}</span>
                          </span>
                          {fileTagList.map((tag, idx) => (
                            <span key={idx} className="text-[7px] font-mono bg-white/5 px-1.5 py-0.5 rounded text-gray-400 border border-white/5">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="bg-black/35 border border-white/5 rounded-xl p-2 font-mono text-[8px] text-gray-500 space-y-0.5 truncate">
                          <span>Integrity Signature:</span>
                          <span className="text-cyber-blue block">{file.checksum}</span>
                        </div>

                        <div className="flex justify-between items-center pt-1 text-[8px] font-bold font-mono border-t border-white/5">
                          {/* Folder Moving Selector */}
                          <div className="flex items-center space-x-1">
                            <span className="text-[7px] text-gray-500">MOVE TO:</span>
                            <select
                              value={fileFolder}
                              onChange={(e) => {
                                const newFold = e.target.value;
                                setFileFolders(prev => ({ ...prev, [file.id]: newFold }));
                                triggerNotification("silent", "Folder Updated", `File allocated to ${newFold}`);
                              }}
                              className="bg-black border border-white/10 rounded px-1.5 py-0.5 text-[8px] text-gray-400 font-mono focus:outline-none"
                            >
                              <option value="System Logs">System Logs</option>
                              <option value="Emergency Media">Emergency Media</option>
                            </select>
                          </div>

                          <div className="flex items-center space-x-2">
                            {/* Favorite Button */}
                            <button
                              onClick={() => {
                                setFileFavorites(prev => {
                                  const updated = isFavorited ? prev.filter(id => id !== file.id) : [...prev, file.id];
                                  localStorage.setItem("safehome_file_favorites", JSON.stringify(updated));
                                  return updated;
                                });
                                triggerNotification("silent", isFavorited ? "Removed Favorite" : "Added Favorite", isFavorited ? "File unpinned." : "File pinned in Vault.");
                              }}
                              className={`p-1 border rounded-lg hover:bg-white/5 ${
                                isFavorited ? "border-yellow-400 text-yellow-400" : "border-white/5 text-gray-500"
                              }`}
                            >
                              <Star className="w-3.5 h-3.5 fill-current" />
                            </button>

                            {/* Inline Delete Button with Undo */}
                            <button
                              onClick={() => {
                                setFilesList(prev => prev.filter(f => f.id !== file.id));
                                triggerNotification("push", "File Deleted", "Record deleted. Standard Undo is available.", undefined);
                              }}
                              className="p-1 border border-red-500/10 text-red-500 hover:bg-red-500/10 rounded-lg"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleTriggerNewDownload(file.name, file.size)}
                              className="py-1 px-2.5 bg-cyber-blue/15 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/25 rounded-lg flex items-center space-x-1"
                            >
                              <DownloadCloud className="w-3.5 h-3.5" />
                              <span>DOWNLOAD TO CACHE</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: PWA, ALERTS & ADVANCED OPTIONS */}
        {activeSubTab === "pwa" && (
          <div className="space-y-4 animate-fade-in">
            {/* Rich Notifications dispatch simulator panel */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
              <span className="text-[9px] font-mono text-cyber-blue uppercase tracking-widest block">SECURE ALERTS TRIGGER HANDSHAKES</span>
              <p className="text-[9px] text-gray-500 leading-normal">Simulate the reception of various military-grade E2E push configurations.</p>
              
              <div className="grid grid-cols-2 gap-2 text-[9px] font-bold font-mono uppercase">
                <button
                  onClick={() => triggerNotification("push", "E2E Message: Ayesha", "Decrypted block verified. Rendezvous details attached.", undefined)}
                  className="py-2.5 bg-black/40 border border-white/5 text-gray-300 rounded-xl hover:border-white/20 transition-all flex items-center justify-center space-x-1"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Push Message</span>
                </button>
                <button
                  onClick={() => triggerNotification("image", "Camera Alert Sector 4", "Intruder signature analysis completed.", "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=300&q=80")}
                  className="py-2.5 bg-black/40 border border-white/5 text-gray-300 rounded-xl hover:border-white/20 transition-all flex items-center justify-center space-x-1"
                >
                  <Image className="w-3.5 h-3.5" />
                  <span>Image Alert</span>
                </button>
                <button
                  onClick={() => triggerNotification("group", "Tactical Circle SOS", "Active emergency distress broadcast.", undefined)}
                  className="py-2.5 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl hover:bg-red-500/15 transition-all flex items-center justify-center space-x-1"
                >
                  <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
                  <span>SOS Group Alert</span>
                </button>
                <button
                  onClick={() => {
                    // Silent logging simulation without audio or tactile popups
                    console.log("🔒 SILENT ENCRYPTED HANDSHAKE PACKET LOGGED IN CACHE.");
                    alert("Silent E2E payload successfully recorded in offline audit ledger logs.");
                  }}
                  className="py-2.5 bg-black/40 border border-white/5 text-gray-300 rounded-xl hover:border-white/20 transition-all flex items-center justify-center space-x-1"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Silent Log</span>
                </button>
              </div>
            </div>

            {/* PWA State and metadata panel */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3.5">
              <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                <Smartphone className="w-4 h-4 text-cyber-blue" />
                <h3 className="text-xs font-bold text-white">Progressive Web Application Controls</h3>
              </div>

              <div className="bg-black/35 border border-white/5 rounded-xl p-3 font-mono text-[9px] text-gray-500 space-y-1.5">
                <div className="flex justify-between">
                  <span>App Package manifest.json:</span>
                  <span className="text-cyber-green">REGISTERED</span>
                </div>
                <div className="flex justify-between">
                  <span>Service Worker offline cache:</span>
                  <span className="text-cyber-green">ACTIVE (AES-256 sealed)</span>
                </div>
                <div className="flex justify-between">
                  <span>Installation Target status:</span>
                  <span className="text-white">COMPATIBLE</span>
                </div>
              </div>

              <div className="space-y-2">
                {pwaInstallPrompt && (
                  <button
                    onClick={() => {
                      alert("Simulating standard navigator installation flow. safehomechat.app compiled and registered on user desktop.");
                      setPwaInstallPrompt(false);
                    }}
                    className="w-full py-2 bg-gradient-to-r from-cyber-blue to-[#00ff9d] hover:opacity-90 text-black font-extrabold rounded-xl text-[10px] uppercase font-mono tracking-wider flex items-center justify-center space-x-1"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>INSTALL ON THIS DEVICE</span>
                  </button>
                )}

                <div className="flex items-center justify-between p-2.5 bg-black/40 border border-white/5 rounded-xl text-[10px]">
                  <div>
                    <span className="font-extrabold text-white block">Offline Sandbox Isolation Mode</span>
                    <span className="text-[8px] text-gray-500 block">Isolate cache buffers from external telemetry.</span>
                  </div>
                  <button
                    onClick={() => setPwaOfflineCache(!pwaOfflineCache)}
                    className={`px-3 py-1 rounded-lg text-[9px] font-bold font-mono transition-all ${
                      pwaOfflineCache ? "bg-cyber-blue/15 border border-cyber-blue/30 text-cyber-blue" : "bg-white/5 border border-white/5 text-gray-500"
                    }`}
                  >
                    {pwaOfflineCache ? "ENABLED" : "DISABLED"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECURE MESH NOTIFICATION DRAWER SLIDE-OVER */}
      {notificationDrawerOpen && (
        <div className="absolute inset-y-0 right-0 w-80 bg-[#0b0c13]/95 backdrop-blur-md border-l border-white/10 z-40 shadow-2xl flex flex-col animate-slide-left text-gray-200">
          {/* Header */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/60">
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4 text-cyber-blue animate-pulse" />
              <span className="text-[10px] font-mono font-extrabold text-white uppercase tracking-wider">Mesh Notification Center</span>
            </div>
            <button
              onClick={() => setNotificationDrawerOpen(false)}
              className="text-gray-500 hover:text-white font-mono text-[10px] cursor-pointer p-1"
            >
              CLOSE ✕
            </button>
          </div>

          {/* Quick Filters */}
          <div className="p-3 border-b border-white/5 bg-cyber-black flex space-x-1.5 overflow-x-auto scrollbar-none">
            {["All", "Messaging", "Calls", "AI System", "Security", "Backup", "System Alerts"].map(cat => (
              <button
                key={cat}
                onClick={() => setNotificationFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[8px] font-mono font-bold uppercase whitespace-nowrap transition-all border cursor-pointer ${
                  notificationFilter === cat 
                    ? "bg-cyber-blue/20 border-cyber-blue text-cyber-blue" 
                    : "bg-white/5 border-white/5 text-gray-500 hover:text-gray-300 hover:border-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Controls Bar */}
          <div className="p-2 px-3 border-b border-white/5 bg-black/20 flex justify-between items-center text-[8px] font-mono font-bold text-gray-500">
            <span>Unread: {notificationsList.filter(n => !n.read).length} items</span>
            <button
              onClick={() => {
                setNotificationsList(prev => prev.map(n => ({ ...n, read: true })));
                triggerNotification("silent", "All Read", "All secure notifications marked read.");
              }}
              className="text-cyber-blue hover:underline cursor-pointer uppercase"
            >
              MARK ALL READ
            </button>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/5 p-3 space-y-2.5 scrollbar-thin">
            {notificationsList
              .filter(n => notificationFilter === "All" || n.category === notificationFilter)
              .map(notif => {
                // Get dynamic category icon
                const IconComponent = 
                  notif.category === "Messaging" ? MessageSquare :
                  notif.category === "Calls" ? PhoneCall :
                  notif.category === "AI System" ? Brain :
                  notif.category === "Security" ? ShieldAlert :
                  notif.category === "Backup" ? Database : AlertTriangle;

                return (
                  <div 
                    key={notif.id} 
                    className={`p-3 rounded-2xl border transition-all space-y-1.5 relative overflow-hidden ${
                      notif.read ? "bg-black/20 border-white/5 opacity-60" : "bg-white/5 border-white/10 shadow-lg"
                    }`}
                  >
                    {!notif.read && (
                      <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
                    )}

                    <div className="flex items-center space-x-2 min-w-0">
                      <div className={`p-1.5 rounded-lg shrink-0 ${
                        notif.category === "Security" ? "bg-red-500/10 text-red-400" :
                        notif.category === "AI System" ? "bg-cyber-blue/10 text-cyber-blue" : "bg-white/5 text-gray-400"
                      }`}>
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[7px] font-mono text-gray-500 uppercase tracking-widest block">{notif.category} • {notif.timestamp} UTC</span>
                        <h4 className={`text-[10px] font-bold text-white truncate ${notif.read ? "font-normal text-gray-300" : "font-extrabold text-white"}`}>{notif.title}</h4>
                      </div>
                    </div>

                    <p className="text-[9px] text-gray-400 leading-relaxed pl-7">{notif.body}</p>

                    <div className="flex justify-between items-center pl-7 pt-1">
                      {!notif.read ? (
                        <button
                          onClick={() => {
                            setNotificationsList(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
                            triggerNotification("silent", "Notification Read", "Marked item read.");
                          }}
                          className="text-[7px] font-mono font-bold text-[#00ff9d] hover:underline cursor-pointer uppercase"
                        >
                          MARK AS READ
                        </button>
                      ) : (
                        <span className="text-[7px] font-mono text-gray-600">READ CERTIFIED</span>
                      )}

                      <button
                        onClick={() => {
                          setNotificationsList(prev => prev.filter(n => n.id !== notif.id));
                        }}
                        className="text-[7px] font-mono font-bold text-red-400 hover:underline cursor-pointer uppercase"
                      >
                        DISMISS
                      </button>
                    </div>
                  </div>
                );
              })}

            {notificationsList.filter(n => notificationFilter === "All" || n.category === notificationFilter).length === 0 && (
              <div className="text-center py-12 font-mono text-[9px] text-gray-600 uppercase">
                No telemetry alerts in "{notificationFilter}"
              </div>
            )}
          </div>

          {/* Drawer Footer with Quick Clear */}
          <div className="p-3.5 border-t border-white/5 bg-black/40 text-center">
            <button
              onClick={() => {
                setNotificationsList([]);
                triggerNotification("push", "Telemetry Purged", "All notifications wiped from local cache registers.", undefined);
              }}
              className="w-full py-1.5 bg-red-500/15 border border-red-500/30 hover:bg-red-500/25 text-red-500 font-mono font-bold text-[9px] uppercase tracking-wider rounded-xl cursor-pointer"
            >
              PURGE AUDIT LEDGER
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
