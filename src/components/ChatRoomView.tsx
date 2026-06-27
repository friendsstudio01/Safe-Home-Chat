import React, { useState, useEffect, useRef } from "react";
import { 
  ChevronLeft, Phone, Video, Send, Plus, Camera, Mic, MapPin, 
  MoreVertical, Loader2, Star, Pin, Reply, Forward, Copy, Edit2, 
  Trash2, Calendar, Search, FileText, Film, Image as ImageIcon, 
  Check, CheckCheck, Clock, Download, Share2, Eye, EyeOff, Ban, 
  AlertOctagon, RefreshCw, X, FolderOpen, Headphones, Link as LinkIcon, 
  Shield, Sparkles, Smile, MessageCircle, AlertCircle, User, ArrowRight, Bell
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Chat, Message } from "../types";

interface ChatRoomViewProps {
  chat: Chat;
  onBack: () => void;
  onLaunchCall: (type: "voice" | "video", partnerName: string, partnerAvatar: string) => void;
}

// Sample shared media in this chat to populate the Media Gallery
interface GalleryItem {
  id: string;
  name: string;
  type: "photo" | "video" | "doc" | "audio" | "link";
  size?: string;
  url: string;
  senderName: string;
  timestamp: string;
}

interface TransferItem {
  id: string;
  name: string;
  size: string;
  progress: number;
  speed: string;
  type: "upload" | "download";
  status: "active" | "failed" | "completed";
}

export default function ChatRoomView({
  chat,
  onBack,
  onLaunchCall,
}: ChatRoomViewProps) {
  const [messages, setMessages] = useState<Message[]>(chat.messages);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Advanced Chat States
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [pinnedMessage, setPinnedMessage] = useState<Message | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [scheduledDelay, setScheduledDelay] = useState<boolean>(false);
  const [scheduledTimer, setScheduledTimer] = useState<number | null>(null);

  // Interactive Attachment States
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<{
    type: "image" | "video" | "pdf" | "audio" | "doc";
    name: string;
    size: string;
    url: string;
  } | null>(null);

  // Dedicated Media Gallery Panel State
  const [showGallery, setShowGallery] = useState(false);
  const [galleryTab, setGalleryTab] = useState<"all" | "photo" | "doc" | "audio" | "link">("all");
  const [gallerySearch, setGallerySearch] = useState("");
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([
    { id: "g1", name: "home_security_plan.pdf", type: "doc", size: "1.8 MB", url: "#", senderName: "Ali Khan", timestamp: "Yesterday" },
    { id: "g2", name: "gate_camera_feed.mp4", type: "video", size: "14.2 MB", url: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=300&q=80", senderName: "Ali Khan", timestamp: "Yesterday" },
    { id: "g3", name: "biometrics_screenshot.jpg", type: "photo", url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80", senderName: "Me", timestamp: "2 days ago" },
    { id: "g4", name: "firmware_update_instructions.txt", type: "doc", size: "15 KB", url: "#", senderName: "Ali Khan", timestamp: "3 days ago" },
    { id: "g5", name: "voice_memo_001.mp3", type: "audio", size: "1.1 MB", url: "#", senderName: "Ali Khan", timestamp: "4 days ago" },
    { id: "g6", name: "https://github.com/safehome/security-core", type: "link", url: "https://github.com/safehome/security-core", senderName: "Ali Khan", timestamp: "5 days ago" }
  ]);

  // Download & Upload Manager States
  const [showQueue, setShowQueue] = useState(false);
  const [transferQueue, setTransferQueue] = useState<TransferItem[]>([
    { id: "t1", name: "cctv_backup_june_26.mp4", size: "115 MB", progress: 68, speed: "3.4 MB/s", type: "download", status: "active" },
    { id: "t2", name: "security_hashes.txt", size: "45 KB", progress: 0, speed: "0 KB/s", type: "upload", status: "failed" },
    { id: "t3", name: "family_emergency_details.pdf", size: "940 KB", progress: 100, speed: "0 KB/s", type: "upload", status: "completed" }
  ]);

  // Contact States
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isMuted, setIsMuted] = useState(chat.isMuted || false);
  const [isArchived, setIsArchived] = useState(chat.isArchived || false);
  const [isBlocked, setIsBlocked] = useState(chat.isBlocked || false);

  const [notification, setNotification] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const triggerToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !mediaPreview) return;

    const textToSend = inputText.trim() || `Shared a ${mediaPreview?.type}`;
    const previewToAttach = mediaPreview ? { ...mediaPreview } : undefined;

    // Reset attachments
    setInputText("");
    setMediaPreview(null);

    // Check if scheduled
    if (scheduledDelay) {
      triggerToast("⏳ Message scheduled to be transmitted in 5 seconds.");
      let timeLeft = 5;
      setScheduledTimer(timeLeft);
      
      const countdown = setInterval(() => {
        timeLeft -= 1;
        if (timeLeft <= 0) {
          clearInterval(countdown);
          setScheduledTimer(null);
          deliverMessage(textToSend, previewToAttach);
        } else {
          setScheduledTimer(timeLeft);
        }
      }, 1000);

      setScheduledDelay(false);
      return;
    }

    deliverMessage(textToSend, previewToAttach);
  };

  const deliverMessage = (text: string, attachment?: any) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    
    // Check if we are editing an existing message
    if (editingMessage) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === editingMessage.id
            ? { ...m, text: text + " (edited)", isEdited: true }
            : m
        )
      );
      setEditingMessage(null);
      triggerToast("✓ Message edited successfully.");
      return;
    }

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      sender: "user",
      senderName: "Me",
      text: text,
      timestamp,
      status: "sent",
      replyToId: replyingTo?.id,
      replyToText: replyingTo?.text,
      fileAttachment: attachment ? {
        name: attachment.name,
        size: attachment.size,
        type: attachment.type,
        url: attachment.url
      } : undefined
    };

    setMessages((prev) => [...prev, userMessage]);
    setReplyingTo(null);

    // Simulate E2E delivery state ticks
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === userMessage.id ? { ...m, status: "delivered" } : m))
      );
    }, 500);

    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === userMessage.id ? { ...m, status: "read" } : m))
      );
    }, 1000);

    // Simulate Partner replies
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `reply_${Date.now()}`,
          sender: "partner",
          senderName: chat.name,
          text: `Roger that. End-to-end checksum of your package is confirmed.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }, 2000);
  };

  // Quick reactions logic
  const handleReact = (messageId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id === messageId) {
          const currentReactions = m.reactions || {};
          const currentCount = currentReactions[emoji] || 0;
          return {
            ...m,
            reactions: {
              ...currentReactions,
              [emoji]: currentCount > 0 ? 0 : 1, // Toggle reaction
            },
          };
        }
        return m;
      })
    );
    setSelectedMessage(null);
  };

  // Copy Message text
  const handleCopy = (msg: Message) => {
    navigator.clipboard.writeText(msg.text);
    triggerToast("✓ Copied message to secure clip storage.");
    setSelectedMessage(null);
  };

  // Delete message for me
  const handleDeleteForMe = (messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    triggerToast("✓ Message removed from your local console.");
    setSelectedMessage(null);
  };

  // Delete for everyone
  const handleDeleteForEveryone = (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, text: "🔒 This message was deleted.", fileAttachment: undefined, isEdited: true }
          : m
      )
    );
    triggerToast("✓ Message deleted for everyone.");
    setSelectedMessage(null);
  };

  // Toggle star status
  const handleToggleStar = (msg: Message) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, isStarred: !m.isStarred } : m))
    );
    triggerToast(msg.isStarred ? "Removed star." : "Message starred securely.");
    setSelectedMessage(null);
  };

  // Pin a message to the top
  const handlePinMessage = (msg: Message) => {
    setPinnedMessage(msg);
    triggerToast("📌 Message pinned to room workspace.");
    setSelectedMessage(null);
  };

  // Forward message logic
  const handleForward = (msg: Message) => {
    triggerToast(`Forwarding payload: "${msg.text.slice(0, 20)}..." to other active channels.`);
    setSelectedMessage(null);
  };

  // Edit message loader
  const handleEditInitiate = (msg: Message) => {
    setEditingMessage(msg);
    setInputText(msg.text.replace(" (edited)", ""));
    setSelectedMessage(null);
  };

  // Attach simulated media files
  const handleAttachMock = (type: "image" | "video" | "pdf" | "audio" | "doc") => {
    setShowAttachMenu(false);
    if (type === "image") {
      setMediaPreview({
        type: "image",
        name: "gate_scan_2026.png",
        size: "2.4 MB",
        url: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=300&q=80"
      });
    } else if (type === "video") {
      setMediaPreview({
        type: "video",
        name: "patrol_clip.mp4",
        size: "18.5 MB",
        url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=300&q=80"
      });
    } else if (type === "pdf") {
      setMediaPreview({
        type: "pdf",
        name: "evacuation_protocol.pdf",
        size: "940 KB",
        url: "#"
      });
    } else if (type === "audio") {
      setMediaPreview({
        type: "audio",
        name: "voice_note_recon.mp3",
        size: "3.2 MB",
        url: "#"
      });
    } else if (type === "doc") {
      setMediaPreview({
        type: "doc",
        name: "secure_keypair.txt",
        size: "45 KB",
        url: "#"
      });
    }
  };

  // Download / Upload queue manager trigger
  const handleRetryTransfer = (id: string) => {
    setTransferQueue((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          return { ...t, status: "active", progress: 12, speed: "1.2 MB/s" };
        }
        return t;
      })
    );
    triggerToast("Retrying file chunk transmission...");
  };

  // Handle simulated progress ticker for download manager
  useEffect(() => {
    const interval = setInterval(() => {
      setTransferQueue((prev) =>
        prev.map((t) => {
          if (t.status === "active" && t.progress < 100) {
            const nextProgress = t.progress + Math.floor(Math.random() * 8) + 2;
            return {
              ...t,
              progress: nextProgress >= 100 ? 100 : nextProgress,
              status: nextProgress >= 100 ? "completed" : "active",
              speed: nextProgress >= 100 ? "0 KB/s" : t.speed
            };
          }
          return t;
        })
      );
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Filter messages based on global search queries
  const filteredMessages = messages.filter((m) =>
    m.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Gallery items filtered
  const filteredGallery = galleryItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(gallerySearch.toLowerCase());
    const matchesTab = galleryTab === "all" || item.type === galleryTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200 font-sans relative">
      
      {/* 1. Header Segment with search triggers */}
      <div className="flex items-center justify-between px-4 py-3 bg-cyber-dark border-b border-white/5 sticky top-0 z-40">
        <div className="flex items-center space-x-2">
          <button onClick={onBack} className="p-1.5 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="relative cursor-pointer" onClick={() => setShowGallery(true)}>
            <img src={chat.avatar} alt={chat.name} className="w-9 h-9 rounded-full object-cover border border-white/5" />
            {chat.isOnline && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-cyber-green rounded-full border-2 border-cyber-black animate-pulse" />
            )}
          </div>
          
          <div className="ml-1 select-none" onClick={() => setShowGallery(true)}>
            <h2 className="text-xs font-bold text-gray-200 leading-tight flex items-center space-x-1">
              <span>{chat.name}</span>
              {isMuted && <Bell className="w-3 h-3 text-gray-500 shrink-0" />}
            </h2>
            <p className="text-[9px] font-mono text-cyber-green leading-tight">
              {isTyping ? "decrypting replies..." : isBlocked ? "BLOCKED" : chat.statusText || (chat.isOnline ? "online" : "offline")}
            </p>
          </div>
        </div>

        {/* Header Options */}
        <div className="flex items-center space-x-1">
          {/* Global search trigger */}
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={`p-2 rounded-full hover:bg-white/5 transition-colors cursor-pointer ${showSearch ? "text-cyber-blue" : "text-gray-300"}`}
            title="Search Messages"
          >
            <Search className="w-4.5 h-4.5" />
          </button>

          {/* Download Manager Monitor Queue */}
          <button
            onClick={() => setShowQueue(!showQueue)}
            className={`p-2 rounded-full hover:bg-white/5 transition-colors relative cursor-pointer ${showQueue ? "text-orange-400" : "text-gray-300"}`}
            title="Background Transfer Queue"
          >
            <Download className="w-4.5 h-4.5" />
            {transferQueue.some(t => t.status === "active") && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-400 animate-ping" />
            )}
          </button>

          <button
            onClick={() => onLaunchCall("voice", chat.name, chat.avatar)}
            className="p-2 rounded-full hover:bg-white/5 text-gray-300 hover:text-white transition-colors cursor-pointer"
            title="Secure Voice Call"
          >
            <Phone className="w-4.5 h-4.5" />
          </button>
          
          <button
            onClick={() => onLaunchCall("video", chat.name, chat.avatar)}
            className="p-2 rounded-full hover:bg-white/5 text-gray-300 hover:text-white transition-colors cursor-pointer"
            title="Secure Video Call"
          >
            <Video className="w-4.5 h-4.5" />
          </button>

          <div className="relative">
            <button 
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4.5 h-4.5" />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {showMoreMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2.5 w-48 bg-cyber-dark border border-white/10 rounded-2xl p-2.5 shadow-2xl z-50 text-xs select-none"
                >
                  <button
                    onClick={() => { setShowGallery(true); setShowMoreMenu(false); }}
                    className="w-full text-left p-2 rounded-xl hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                  >
                    <FolderOpen className="w-4 h-4 text-cyber-blue" />
                    <span>Media Library</span>
                  </button>

                  <button
                    onClick={() => { setIsMuted(!isMuted); setShowMoreMenu(false); triggerToast(isMuted ? "Channel unmuted." : "Channel muted successfully."); }}
                    className="w-full text-left p-2 rounded-xl hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                  >
                    <Bell className="w-4 h-4 text-cyber-green" />
                    <span>{isMuted ? "Unmute Alerts" : "Mute Alerts"}</span>
                  </button>

                  <button
                    onClick={() => { setIsArchived(!isArchived); setShowMoreMenu(false); triggerToast(isArchived ? "Unarchived chat." : "Chat archived securely."); }}
                    className="w-full text-left p-2 rounded-xl hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                  >
                    <FolderOpen className="w-4 h-4 text-purple-400" />
                    <span>{isArchived ? "Unarchive Chat" : "Archive Chat"}</span>
                  </button>

                  <button
                    onClick={() => { setIsBlocked(!isBlocked); setShowMoreMenu(false); triggerToast(isBlocked ? "Unblocked user." : "User blocked from contacting you."); }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-red-500/10 flex items-center space-x-2 text-cyber-red border-t border-white/5 mt-1.5"
                  >
                    <Ban className="w-4 h-4 text-cyber-red" />
                    <span>{isBlocked ? "Unblock User" : "Block User"}</span>
                  </button>

                  <button
                    onClick={() => { setShowMoreMenu(false); triggerToast("Report submitted with cryptographically signed logs."); }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-red-500/10 flex items-center space-x-2 text-cyber-red"
                  >
                    <AlertOctagon className="w-4 h-4 text-cyber-red" />
                    <span>Report User</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Interactive Global Search input bar */}
      <AnimatePresence>
        {showSearch && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-cyber-dark/80 border-b border-white/5 px-4 py-2.5 flex items-center space-x-2.5 z-30"
          >
            <Search className="w-4 h-4 text-cyber-blue shrink-0" />
            <input
              type="text"
              placeholder="Search secure message payloads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyber-blue/40"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="text-gray-500 hover:text-white">
                <X className="w-4.5 h-4.5" />
              </button>
            )}
            <button
              onClick={() => {
                // Simulate jump to date
                const dateSelected = prompt("Enter simulated jump date (YYYY-MM-DD):", "2026-06-26");
                if (dateSelected) triggerToast(`Jumped console view to ${dateSelected}`);
              }}
              className="p-1.5 rounded-lg bg-cyber-blue/10 text-cyber-blue hover:bg-cyber-blue hover:text-black transition-colors"
              title="Jump to date logs"
            >
              <Calendar className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating System-level Encrypted Warning toasts */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-16 left-4 right-4 z-50 p-3 bg-cyber-dark border border-cyber-green rounded-xl flex items-center space-x-2 shadow-[0_0_15px_rgba(0,255,157,0.2)]"
          >
            <Shield className="w-4.5 h-4.5 text-cyber-green shrink-0 animate-pulse" />
            <span className="text-[10px] font-mono text-gray-200">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Pinned Message bar */}
      {pinnedMessage && (
        <div className="bg-cyber-blue/5 border-b border-cyber-blue/20 px-4 py-2 flex items-center justify-between select-none z-30">
          <div className="flex items-center space-x-2 overflow-hidden">
            <Pin className="w-3.5 h-3.5 text-cyber-blue shrink-0" />
            <div className="text-left leading-none">
              <span className="text-[9px] font-mono text-cyber-blue font-bold tracking-wider block uppercase">Pinned Workspace</span>
              <span className="text-[10px] text-gray-300 truncate block max-w-md">{pinnedMessage.text}</span>
            </div>
          </div>
          <div className="flex items-center space-x-1 shrink-0">
            <button
              onClick={() => {
                // Jump/Highlight
                triggerToast("Highlighting pinned console message.");
              }}
              className="p-1 rounded hover:bg-white/5 text-[9px] font-mono text-cyber-blue cursor-pointer"
            >
              VIEW
            </button>
            <button onClick={() => setPinnedMessage(null)} className="p-1 rounded hover:bg-white/5 text-gray-500 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Simulated timer for Scheduled messages countdown */}
      {scheduledTimer !== null && (
        <div className="bg-orange-500/10 border-b border-orange-500/20 px-4 py-1.5 flex items-center justify-between select-none z-30 font-mono text-[9px] text-orange-400">
          <div className="flex items-center space-x-2">
            <Clock className="w-3.5 h-3.5 animate-spin" />
            <span>ENCRYPTED MESSAGE TRANSMISSION DELAY COUNTDOWN: {scheduledTimer}S</span>
          </div>
        </div>
      )}

      {/* 3. Message Log Stream view */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-cyber-black/95 scrollbar-thin scrollbar-thumb-slate-800">
        {filteredMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center select-none space-y-2">
            <MessageCircle className="w-8 h-8 text-gray-700" />
            <p className="text-xs text-gray-500 font-mono">No matching secure message logs found.</p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div 
                key={msg.id} 
                className={`flex flex-col ${isUser ? "items-end" : "items-start"} relative group`}
              >
                {/* Reply info anchor */}
                {msg.replyToText && (
                  <div className={`flex items-center space-x-1.5 mb-1 text-[9px] font-mono text-gray-500 ${isUser ? "justify-end" : "justify-start"}`}>
                    <Reply className="w-3 h-3 text-cyber-blue transform scale-x-[-1]" />
                    <span>Replied to: "{msg.replyToText.slice(0, 25)}..."</span>
                  </div>
                )}

                {/* Sender label for Family circles */}
                {!isUser && chat.category === "family" && (
                  <span className="text-[9px] font-mono text-gray-400 mb-1 pl-1">{msg.senderName}</span>
                )}

                {/* Message bubble */}
                <div 
                  onClick={() => setSelectedMessage(selectedMessage?.id === msg.id ? null : msg)}
                  className={`max-w-[78%] rounded-2xl p-3.5 text-xs leading-relaxed transition-all cursor-pointer relative ${
                    isUser
                      ? "bg-cyber-blue/10 border border-cyber-blue/30 text-gray-200 rounded-br-none hover:border-cyber-blue/50"
                      : "bg-white/5 border border-white/10 text-gray-300 rounded-bl-none hover:border-white/20"
                  }`}
                >
                  {/* File attachments renderer inside Bubble */}
                  {msg.fileAttachment && (
                    <div className="mb-2 p-2 rounded-xl bg-black/40 border border-white/5 flex items-center space-x-2.5">
                      {msg.fileAttachment.type === "image" && (
                        <div className="relative rounded overflow-hidden w-12 h-12 bg-gray-900 shrink-0">
                          <img src={msg.fileAttachment.url} className="w-full h-full object-cover" />
                        </div>
                      )}
                      {msg.fileAttachment.type === "video" && (
                        <div className="relative rounded overflow-hidden w-12 h-12 bg-gray-900 shrink-0 flex items-center justify-center">
                          <Film className="w-5 h-5 text-orange-400" />
                        </div>
                      )}
                      {msg.fileAttachment.type === "pdf" && (
                        <div className="w-12 h-12 rounded bg-cyber-red/10 border border-cyber-red/20 shrink-0 flex items-center justify-center text-cyber-red font-mono font-bold text-[9px]">
                          PDF
                        </div>
                      )}
                      {msg.fileAttachment.type === "audio" && (
                        <div className="w-12 h-12 rounded bg-cyber-green/10 border border-cyber-green/20 shrink-0 flex items-center justify-center text-cyber-green">
                          <Headphones className="w-5 h-5" />
                        </div>
                      )}
                      {msg.fileAttachment.type === "doc" && (
                        <div className="w-12 h-12 rounded bg-cyber-blue/10 border border-cyber-blue/20 shrink-0 flex items-center justify-center text-cyber-blue">
                          <FileText className="w-5 h-5" />
                        </div>
                      )}

                      <div className="text-left select-none overflow-hidden flex-1">
                        <span className="text-[10px] font-bold text-gray-200 block truncate">{msg.fileAttachment.name}</span>
                        <span className="text-[8px] font-mono text-gray-500 block uppercase">{msg.fileAttachment.size} • ATTACHED</span>
                      </div>
                    </div>
                  )}

                  {/* Message body text */}
                  <span className="break-words select-all">{msg.text}</span>

                  {/* Reactions display bubble */}
                  {msg.reactions && Object.keys(msg.reactions).some(k => msg.reactions![k] > 0) && (
                    <div className="flex items-center space-x-1 mt-1.5">
                      {Object.entries(msg.reactions).map(([emoji, val]) => {
                        if (val === 0) return null;
                        return (
                          <span key={emoji} className="bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-full text-[9px] leading-none">
                            {emoji} {val}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Meta Details row */}
                  <div className="flex items-center justify-end space-x-1.5 mt-1 select-none">
                    {msg.isStarred && <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
                    {msg.isEdited && <span className="text-[8px] text-gray-500 font-mono italic">edited</span>}
                    <span className="text-[8px] font-mono text-gray-500">{msg.timestamp}</span>
                    {isUser && (
                      <span className="text-[10px] leading-none font-bold">
                        {msg.status === "sending" && <span className="text-gray-600 animate-pulse">...</span>}
                        {msg.status === "sent" && <span className="text-gray-500">✓</span>}
                        {msg.status === "delivered" && <span className="text-gray-500">✓✓</span>}
                        {msg.status === "read" && <span className="text-cyber-blue font-bold">✓✓</span>}
                      </span>
                    )}
                  </div>
                </div>

                {/* 4. Overlay context menu next to selected message */}
                <AnimatePresence>
                  {selectedMessage?.id === msg.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 5 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 5 }}
                      className={`absolute top-full mt-1.5 z-40 bg-cyber-dark border border-white/10 rounded-2xl p-2 shadow-2xl flex flex-col space-y-1 w-44 text-[11px] ${
                        isUser ? "right-0" : "left-0"
                      }`}
                    >
                      {/* Emojis row */}
                      <div className="flex items-center justify-between pb-1.5 border-b border-white/5 mb-1 px-1">
                        {["👍", "❤️", "😂", "😮", "😢", "🙏"].map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => handleReact(msg.id, emoji)}
                            className="hover:scale-125 transition-transform text-xs cursor-pointer"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                      {/* Reply */}
                      <button
                        onClick={() => { setReplyingTo(msg); setSelectedMessage(null); }}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                      >
                        <Reply className="w-3.5 h-3.5 text-cyber-blue" />
                        <span>Reply</span>
                      </button>

                      {/* Edit (only Me) */}
                      {isUser && (
                        <button
                          onClick={() => handleEditInitiate(msg)}
                          className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-cyber-green" />
                          <span>Edit</span>
                        </button>
                      )}

                      {/* Forward */}
                      <button
                        onClick={() => handleForward(msg)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                      >
                        <Forward className="w-3.5 h-3.5 text-purple-400" />
                        <span>Forward</span>
                      </button>

                      {/* Pin */}
                      <button
                        onClick={() => handlePinMessage(msg)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                      >
                        <Pin className="w-3.5 h-3.5 text-orange-400" />
                        <span>Pin Message</span>
                      </button>

                      {/* Starred Toggle */}
                      <button
                        onClick={() => handleToggleStar(msg)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                      >
                        <Star className="w-3.5 h-3.5 text-yellow-500" />
                        <span>{msg.isStarred ? "Unstar" : "Star"}</span>
                      </button>

                      {/* Copy */}
                      <button
                        onClick={() => handleCopy(msg)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-gray-300"
                      >
                        <Copy className="w-3.5 h-3.5 text-teal-400" />
                        <span>Copy Code/Text</span>
                      </button>

                      {/* Delete For Me */}
                      <button
                        onClick={() => handleDeleteForMe(msg.id)}
                        className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-cyber-red border-t border-white/5 mt-1"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-cyber-red" />
                        <span>Delete For Me</span>
                      </button>

                      {/* Delete For Everyone (only Me) */}
                      {isUser && (
                        <button
                          onClick={() => handleDeleteForEveryone(msg.id)}
                          className="w-full text-left p-1.5 rounded-lg hover:bg-white/5 flex items-center space-x-2 text-cyber-red"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-cyber-red" />
                          <span>Delete For Everyone</span>
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}

        {/* typing indicator bubble */}
        {isTyping && (
          <div className="flex flex-col items-start select-none">
            <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-none px-3.5 py-2 text-xs text-gray-400 flex items-center space-x-1.5">
              <Loader2 className="w-3 h-3 text-cyber-blue animate-spin" />
              <span className="font-mono text-[9px] tracking-wider uppercase">DECRYPTING INCOMING CHUNKS...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 5. Pre-send Media Preview Area Panel right above the input bar */}
      <AnimatePresence>
        {mediaPreview && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-cyber-dark border-t border-cyber-blue/30 p-3.5 z-30"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyber-blue animate-pulse" />
                <span className="text-[10px] font-mono text-cyber-blue font-bold tracking-widest uppercase">ENCRYPTED MEDIA PREVIEW</span>
              </div>
              <button 
                onClick={() => setMediaPreview(null)}
                className="p-1 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center space-x-3 bg-cyber-black p-3 rounded-2xl border border-white/10">
              {mediaPreview.type === "image" && (
                <div className="relative rounded overflow-hidden w-16 h-16 bg-gray-900 border border-white/5">
                  <img src={mediaPreview.url} className="w-full h-full object-cover" />
                </div>
              )}
              {mediaPreview.type === "video" && (
                <div className="relative rounded overflow-hidden w-16 h-16 bg-gray-900 border border-white/5 flex items-center justify-center">
                  <Film className="w-6 h-6 text-orange-400" />
                </div>
              )}
              {mediaPreview.type === "pdf" && (
                <div className="w-16 h-16 rounded bg-cyber-red/10 border border-cyber-red/20 flex flex-col items-center justify-center text-cyber-red font-mono font-bold text-[10px]">
                  <span>PDF</span>
                </div>
              )}
              {mediaPreview.type === "audio" && (
                <div className="w-16 h-16 rounded bg-cyber-green/10 border border-cyber-green/20 flex flex-col items-center justify-center text-cyber-green">
                  <Headphones className="w-6 h-6" />
                </div>
              )}
              {mediaPreview.type === "doc" && (
                <div className="w-16 h-16 rounded bg-cyber-blue/10 border border-cyber-blue/20 flex flex-col items-center justify-center text-cyber-blue">
                  <FileText className="w-6 h-6" />
                </div>
              )}

              <div className="flex-1 text-left min-w-0">
                <span className="text-xs font-bold text-gray-200 block truncate">{mediaPreview.name}</span>
                <span className="text-[9px] font-mono text-gray-500 block uppercase mt-0.5">{mediaPreview.size} • SECURE FILE HASH CONFIRMED</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reply-to preview bar right above input */}
      <AnimatePresence>
        {replyingTo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-cyber-blue/5 border-t border-cyber-blue/30 px-4 py-2 flex items-center justify-between select-none z-30"
          >
            <div className="flex items-center space-x-2 overflow-hidden text-left leading-none">
              <Reply className="w-3.5 h-3.5 text-cyber-blue shrink-0 transform scale-x-[-1]" />
              <div>
                <span className="text-[9px] font-mono text-cyber-blue font-bold uppercase tracking-wider block">Replying to {replyingTo.senderName}</span>
                <span className="text-[10px] text-gray-300 truncate block max-w-sm">{replyingTo.text}</span>
              </div>
            </div>
            <button onClick={() => setReplyingTo(null)} className="p-1 text-gray-500 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editing indication preview bar right above input */}
      <AnimatePresence>
        {editingMessage && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-cyber-green/5 border-t border-cyber-green/30 px-4 py-2 flex items-center justify-between select-none z-30"
          >
            <div className="flex items-center space-x-2 overflow-hidden text-left leading-none">
              <Edit2 className="w-3.5 h-3.5 text-cyber-green shrink-0" />
              <div>
                <span className="text-[9px] font-mono text-cyber-green font-bold uppercase tracking-wider block">Editing message payload</span>
                <span className="text-[10px] text-gray-300 truncate block max-w-sm">{editingMessage.text}</span>
              </div>
            </div>
            <button 
              onClick={() => { setEditingMessage(null); setInputText(""); }} 
              className="p-1 text-gray-500 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blocked block banner */}
      {isBlocked ? (
        <div className="p-4 bg-cyber-red/5 border-t border-cyber-red/20 text-center flex flex-col items-center justify-center space-y-1">
          <Ban className="w-6 h-6 text-cyber-red" />
          <span className="text-xs font-semibold text-cyber-red">This channel is currently blocked.</span>
          <button
            onClick={() => { setIsBlocked(false); triggerToast("Unblocked channel."); }}
            className="text-[10px] font-mono text-cyber-blue hover:underline cursor-pointer"
          >
            TAP TO UNBLOCK PROTOCOL
          </button>
        </div>
      ) : (
        /* 6. Message Input Segment with interactive attachments drawer */
        <div className="bg-cyber-dark border-t border-white/5 relative">
          
          {/* Attachment list expander */}
          <AnimatePresence>
            {showAttachMenu && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="absolute bottom-full left-3 mb-2 bg-cyber-dark border border-white/10 rounded-2xl p-2.5 shadow-2xl grid grid-cols-4 gap-2 w-72 z-50 text-[10px] select-none"
              >
                <button
                  onClick={() => handleAttachMock("image")}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <ImageIcon className="w-5 h-5 text-cyber-blue mb-1" />
                  <span>Gallery</span>
                </button>

                <button
                  onClick={() => handleAttachMock("video")}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <Film className="w-5 h-5 text-orange-400 mb-1" />
                  <span>Video</span>
                </button>

                <button
                  onClick={() => handleAttachMock("pdf")}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <FileText className="w-5 h-5 text-cyber-red mb-1" />
                  <span>PDF Doc</span>
                </button>

                <button
                  onClick={() => handleAttachMock("audio")}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <Headphones className="w-5 h-5 text-cyber-green mb-1" />
                  <span>Audio File</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachMenu(false);
                    setInputText("👤 Ali's Friend Contact details: Mom • +971 50 111 2222");
                  }}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <User className="w-5 h-5 text-teal-400 mb-1" />
                  <span>Contact</span>
                </button>

                <button
                  onClick={() => handleAttachMock("doc")}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <FileText className="w-5 h-5 text-purple-400 mb-1" />
                  <span>Text Doc</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachMenu(false);
                    triggerToast("Live GPS tracking simulation activated inside message thread.");
                    setInputText("📍 Live Location Tracking (Continuous GPS Feed Enabled)");
                  }}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <MapPin className="w-5 h-5 text-cyber-green mb-1" />
                  <span>Live Location</span>
                </button>

                <button
                  onClick={() => {
                    setShowAttachMenu(false);
                    triggerToast("Opened secure system camera scan module.");
                    handleAttachMock("image");
                  }}
                  className="flex flex-col items-center p-2 rounded-xl hover:bg-white/5 text-gray-300 cursor-pointer"
                >
                  <Camera className="w-5 h-5 text-cyber-blue mb-1" />
                  <span>Camera</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSend} className="p-3 flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setShowAttachMenu(!showAttachMenu)}
              className={`p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors shrink-0 cursor-pointer ${
                showAttachMenu ? "text-cyber-blue border-cyber-blue" : "text-gray-400"
              }`}
              title="Add encrypted attachments"
            >
              <Plus className="w-4.5 h-4.5" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type a secure message..."
              className="flex-1 bg-white/5 text-xs text-gray-200 placeholder-gray-600 border border-white/10 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-cyber-blue/40"
            />

            {/* Toggle scheduled message sender */}
            <button
              type="button"
              onClick={() => {
                setScheduledDelay(!scheduledDelay);
                triggerToast(scheduledDelay ? "Instant transmit enabled." : "Scheduled transmit activated: 5-second countdown.");
              }}
              className={`p-2.5 transition-colors cursor-pointer ${scheduledDelay ? "text-orange-400 animate-pulse" : "text-gray-400 hover:text-white"}`}
              title="Schedule transmission delay (5 seconds)"
            >
              <Clock className="w-4.5 h-4.5" />
            </button>

            <button
              type="button"
              className="p-2.5 text-gray-400 hover:text-white transition-colors cursor-pointer"
              title="Acoustic Voice record"
              onClick={() => {
                setInputText("🎙️ [Secure Voice Memo Chunk - 12 Seconds]");
              }}
            >
              <Mic className="w-4.5 h-4.5" />
            </button>

            <button
              type="submit"
              disabled={!inputText.trim() && !mediaPreview}
              className="p-2.5 rounded-xl bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-bold hover:opacity-90 disabled:opacity-40 shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-all flex items-center justify-center shrink-0 cursor-pointer animate-pulse"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* 7. Dedicated Sliding Media Gallery Drawer */}
      <AnimatePresence>
        {showGallery && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute inset-y-0 right-0 w-80 bg-cyber-dark border-l border-white/10 z-50 shadow-2xl flex flex-col"
          >
            {/* Gallery Header */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-cyber-black">
              <div className="flex items-center space-x-2">
                <FolderOpen className="w-4.5 h-4.5 text-cyber-blue" />
                <span className="text-sm font-bold text-white">Media Library Vault</span>
              </div>
              <button 
                onClick={() => setShowGallery(false)}
                className="p-1 rounded-full hover:bg-white/5 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search items */}
            <div className="px-4 pt-4 pb-2">
              <div className="flex items-center space-x-2 bg-white/5 rounded-xl px-2.5 py-1.5 border border-white/10">
                <Search className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <input
                  type="text"
                  placeholder="Search files, logs..."
                  value={gallerySearch}
                  onChange={(e) => setGallerySearch(e.target.value)}
                  className="bg-transparent text-[11px] focus:outline-none text-white w-full placeholder-gray-600"
                />
              </div>
            </div>

            {/* Filter tabs */}
            <div className="px-4 pb-3 flex space-x-1 overflow-x-auto scrollbar-none border-b border-white/5">
              {[
                { id: "all", label: "All" },
                { id: "photo", label: "Photos" },
                { id: "doc", label: "Docs" },
                { id: "audio", label: "Audio" },
                { id: "link", label: "Links" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setGalleryTab(tab.id as any)}
                  className={`px-3 py-1 rounded-lg text-[9px] font-mono shrink-0 transition-colors cursor-pointer ${
                    galleryTab === tab.id 
                      ? "bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/30" 
                      : "bg-white/5 text-gray-400 border border-transparent hover:border-white/10"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Items scroll stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-slate-800">
              {filteredGallery.length === 0 ? (
                <div className="text-center py-12 text-gray-600 font-mono text-[10px]">
                  No shared items match this filter.
                </div>
              ) : (
                filteredGallery.map((item) => (
                  <div key={item.id} className="p-3 rounded-2xl bg-white/5 border border-white/5 space-y-2.5 hover:border-white/10 transition-all select-none">
                    <div className="flex items-start space-x-2.5">
                      {/* Thumbnail or Icon */}
                      {item.type === "photo" && (
                        <img src={item.url} className="w-10 h-10 object-cover rounded" />
                      )}
                      {item.type === "video" && (
                        <div className="w-10 h-10 rounded bg-orange-500/10 flex items-center justify-center text-orange-400 shrink-0">
                          <Film className="w-4 h-4" />
                        </div>
                      )}
                      {item.type === "doc" && (
                        <div className="w-10 h-10 rounded bg-cyber-red/10 flex items-center justify-center text-cyber-red shrink-0 font-mono font-bold text-[8px]">
                          PDF
                        </div>
                      )}
                      {item.type === "audio" && (
                        <div className="w-10 h-10 rounded bg-cyber-green/10 flex items-center justify-center text-cyber-green shrink-0">
                          <Headphones className="w-4 h-4" />
                        </div>
                      )}
                      {item.type === "link" && (
                        <div className="w-10 h-10 rounded bg-cyber-blue/10 flex items-center justify-center text-cyber-blue shrink-0">
                          <LinkIcon className="w-4 h-4" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-bold text-gray-200 block truncate leading-tight" title={item.name}>
                          {item.name}
                        </span>
                        <span className="text-[9px] font-mono text-gray-500 block leading-none mt-1">
                          {item.senderName} • {item.timestamp} {item.size && `• ${item.size}`}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end space-x-1.5 pt-1.5 border-t border-white/5">
                      <button
                        onClick={() => {
                          // Insert into transfer queue
                          const isExist = transferQueue.some(t => t.name === item.name);
                          if (isExist) {
                            triggerToast("File already present in transfer queue.");
                            return;
                          }
                          const newTransfer: TransferItem = {
                            id: `transfer_${Date.now()}`,
                            name: item.name,
                            size: item.size || "4.5 MB",
                            progress: 0,
                            speed: "1.4 MB/s",
                            type: "download",
                            status: "active"
                          };
                          setTransferQueue(prev => [newTransfer, ...prev]);
                          setShowQueue(true);
                          triggerToast("Queued file for secure background download.");
                        }}
                        className="p-1 px-2 rounded bg-cyber-blue/10 text-cyber-blue hover:bg-cyber-blue hover:text-black transition-colors text-[9px] font-mono cursor-pointer flex items-center space-x-1"
                      >
                        <Download className="w-3 h-3" />
                        <span>GET</span>
                      </button>

                      <button
                        onClick={() => triggerToast("Sharing payload link securely...")}
                        className="p-1 px-2 rounded bg-white/5 text-gray-400 hover:text-white transition-colors text-[9px] font-mono cursor-pointer flex items-center space-x-1"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>SHARE</span>
                      </button>

                      <button
                        onClick={() => {
                          setGalleryItems(prev => prev.filter(g => g.id !== item.id));
                          triggerToast("Wiped file from media registry.");
                        }}
                        className="p-1 px-2 rounded bg-cyber-red/15 text-cyber-red hover:bg-cyber-red hover:text-black transition-colors text-[9px] font-mono cursor-pointer flex items-center space-x-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>PURGE</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 8. Background Download / Upload Queue Drawer */}
      <AnimatePresence>
        {showQueue && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="absolute inset-y-0 right-0 w-80 bg-cyber-dark border-l border-white/10 z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-cyber-black">
              <div className="flex items-center space-x-2">
                <Download className="w-4.5 h-4.5 text-orange-400 animate-pulse" />
                <span className="text-sm font-bold text-white">Transfer Queue Manager</span>
              </div>
              <button 
                onClick={() => setShowQueue(false)}
                className="p-1 rounded-full hover:bg-white/5 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
              <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 border-b border-white/5 pb-2">
                <span>ENCRYPTED FLOW MONITORS</span>
                <button 
                  onClick={() => {
                    setTransferQueue(prev => prev.map(t => t.status === "failed" ? { ...t, status: "active", progress: 5, speed: "1.5 MB/s" } : t));
                    triggerToast("Re-queueing all failed payloads.");
                  }}
                  className="text-cyber-blue hover:underline cursor-pointer"
                >
                  RETRY ALL FAILED
                </button>
              </div>

              {transferQueue.map((t) => (
                <div key={t.id} className="p-3 bg-white/5 rounded-2xl border border-white/5 space-y-2.5">
                  <div className="flex items-start justify-between">
                    <div className="overflow-hidden mr-2 text-left">
                      <span className="text-[11px] font-bold text-gray-200 block truncate" title={t.name}>{t.name}</span>
                      <span className="text-[9px] font-mono text-gray-500 uppercase block mt-1">
                        {t.type === "download" ? "📥 INCOMING" : "📤 OUTGOING"} • {t.size}
                      </span>
                    </div>

                    {/* Status badge */}
                    <div>
                      {t.status === "completed" && (
                        <span className="px-2 py-0.5 rounded-full bg-cyber-green/10 text-cyber-green text-[8px] font-mono font-bold border border-cyber-green/20">
                          VERIFIED
                        </span>
                      )}
                      {t.status === "failed" && (
                        <span className="px-2 py-0.5 rounded-full bg-cyber-red/10 text-cyber-red text-[8px] font-mono font-bold border border-cyber-red/20">
                          FAILED
                        </span>
                      )}
                      {t.status === "active" && (
                        <span className="px-2 py-0.5 rounded-full bg-cyber-blue/10 text-cyber-blue text-[8px] font-mono font-bold border border-cyber-blue/20 animate-pulse">
                          {t.speed}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="h-1.5 w-full bg-black/60 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          t.status === "failed" 
                            ? "bg-cyber-red" 
                            : t.status === "completed" 
                              ? "bg-cyber-green" 
                              : "bg-gradient-to-r from-cyber-blue to-cyber-green"
                        }`} 
                        style={{ width: `${t.progress}%` }} 
                      />
                    </div>

                    <div className="flex justify-between items-center text-[9px] font-mono text-gray-500">
                      <span>{t.progress}% TRANSFERRED</span>
                      {t.status === "failed" ? (
                        <button
                          onClick={() => handleRetryTransfer(t.id)}
                          className="text-cyber-blue hover:underline cursor-pointer flex items-center space-x-1"
                        >
                          <RefreshCw className="w-2.5 h-2.5" />
                          <span>RETRY</span>
                        </button>
                      ) : t.status === "active" ? (
                        <button
                          onClick={() => {
                            setTransferQueue(prev => prev.map(item => item.id === t.id ? { ...item, status: "failed", speed: "0 KB/s" } : item));
                            triggerToast("Interrupted transfer.");
                          }}
                          className="text-cyber-red hover:underline"
                        >
                          CANCEL
                        </button>
                      ) : (
                        <span className="text-cyber-green">DONE</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
