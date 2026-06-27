export type Screen =
  | "SPLASH"
  | "ONBOARDING"
  | "AUTH"
  | "PROFILE_SETUP"
  | "PIN_LOCK"
  | "CHATS"
  | "CHAT_ROOM"
  | "CALLS"
  | "AI_HUB"
  | "SETTINGS"
  | "PRIVACY_CENTER"
  | "EMERGENCY_CENTER"
  | "SECURITY_DASHBOARD"
  | "COMMUNITIES"
  | "CALL_SCREEN"
  | "SCHEMA_SANDBOX"
  | "ADMIN_DASHBOARD"
  | "WORKSPACE_HUB"
  | "DEVOPS_CENTER";

export interface Message {
  id: string;
  sender: "user" | "partner" | "system";
  senderName: string;
  text: string;
  timestamp: string;
  status?: "sending" | "sent" | "delivered" | "read";
  isMapLocation?: boolean;
  latitude?: number;
  longitude?: number;
  replyToId?: string;
  replyToText?: string;
  isStarred?: boolean;
  reactions?: { [emoji: string]: number };
  isEdited?: boolean;
  fileAttachment?: {
    name: string;
    size: string;
    type: "image" | "video" | "pdf" | "audio" | "doc";
    url: string;
  };
}

export interface Chat {
  id: string;
  name: string;
  avatar: string;
  statusText?: string;
  unreadCount: number;
  category: "all" | "unread" | "groups" | "family";
  isOnline: boolean;
  lastMessageText: string;
  lastMessageTime: string;
  messages: Message[];
  isPinned?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
  isBlocked?: boolean;
}

export interface CallLog {
  id: string;
  name: string;
  avatar: string;
  type: "voice" | "video";
  status: "incoming" | "outgoing" | "missed";
  timestamp: string;
}

export interface SecurityState {
  endToEndEncryption: boolean;
  twoFactorAuth: boolean;
  loginAlerts: boolean;
  deviceProtection: boolean;
  secureBackup: boolean;
}

export interface SOSState {
  isActive: boolean;
  countdown: number;
  stage: "idle" | "countdown" | "active";
  alertsSent: string[];
}
