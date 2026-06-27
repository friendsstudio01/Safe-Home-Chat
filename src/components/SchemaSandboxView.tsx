import React, { useState } from "react";
import { ChevronLeft, Database, Terminal, Globe, Send, Play, Cpu, Code, ShieldCheck, HelpCircle } from "lucide-react";

interface SchemaSandboxViewProps {
  onBack: () => void;
}

export default function SchemaSandboxView({ onBack }: SchemaSandboxViewProps) {
  const [activeTab, setActiveTab] = useState<"db" | "api" | "ws">("db");
  const [selectedTable, setSelectedTable] = useState("users");
  const [selectedEndpoint, setSelectedEndpoint] = useState("POST /register");
  const [selectedEvent, setSelectedEvent] = useState("message.sent");

  // Console output log
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "[SYSTEM] Cryptographic sandbox initialized.",
    "[SYSTEM] Local database client ready on memory adapter."
  ]);
  const [isRunningSimulation, setIsRunningSimulation] = useState(false);

  const addLog = (msg: string) => {
    setConsoleLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const clearLogs = () => {
    setConsoleLogs(["[SYSTEM] Logs cleared."]);
  };

  // Database Schema Data Definitions
  const tables: Record<string, { desc: string; columns: { name: string; type: string; key?: string; desc: string }[] }> = {
    users: {
      desc: "Primary operator credentials & registration identities.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Unique user identifier." },
        { name: "full_name", type: "VARCHAR(128)", desc: "Operator's legal or specified name." },
        { name: "username", type: "VARCHAR(64)", key: "UNIQUE", desc: "Unique alpha-numeric handle." },
        { name: "email", type: "VARCHAR(255)", key: "UNIQUE", desc: "Encrypted email signature address." },
        { name: "phone_number", type: "VARCHAR(32)", key: "UNIQUE", desc: "Validated mobile voice network number." },
        { name: "password_hash", type: "VARCHAR(255)", desc: "Argon2id cryptographic hash string." },
        { name: "country", type: "VARCHAR(64)", desc: "Primary geographical registry country." },
        { name: "system_language", type: "VARCHAR(16)", desc: "Client UI display language setting." },
        { name: "created_at", type: "TIMESTAMP", desc: "Record instantiation UTC date." }
      ]
    },
    profiles: {
      desc: "Extended public and private profile configurations.",
      columns: [
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Owner ID reference." },
        { name: "avatar_url", type: "TEXT", desc: "Secure CDN profile picture link." },
        { name: "about_text", type: "VARCHAR(255)", desc: "Custom operator bio message." },
        { name: "online_indicator", type: "BOOLEAN", desc: "If true, displays active online status." },
        { name: "last_seen_epoch", type: "BIGINT", desc: "Last active heartbeat epoch timestamp." }
      ]
    },
    devices: {
      desc: "Registered secure devices authorized for login.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Device index key." },
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Authorized operator user." },
        { name: "hardware_uuid", type: "VARCHAR(255)", desc: "Hardware security signature ID." },
        { name: "device_name", type: "VARCHAR(128)", desc: "E.g., iPhone 15 Pro, Samsung S24." },
        { name: "operating_system", type: "VARCHAR(64)", desc: "iOS/Android/Linux and major version." },
        { name: "is_trusted", type: "BOOLEAN", desc: "Indicates remember/bypass validation." }
      ]
    },
    sessions: {
      desc: "Active authenticated crypto tokens and sessions.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Session token index." },
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Operator associated." },
        { name: "bearer_token_hash", type: "TEXT", desc: "Sha-256 hash of active session token." },
        { name: "ip_address", type: "VARCHAR(45)", desc: "Client IPv4/IPv6 source address." },
        { name: "expires_at", type: "TIMESTAMP", desc: "Strict session expiration UTC deadline." }
      ]
    },
    otp_codes: {
      desc: "Simulated short-lived secure verification tokens.",
      columns: [
        { name: "id", type: "BIGSERIAL", key: "PRIMARY KEY", desc: "Internal index." },
        { name: "phone_or_email", type: "VARCHAR(255)", desc: "Target channel address." },
        { name: "crypt_token", type: "VARCHAR(8)", desc: "Highly secure 4-6 digit numeric challenge." },
        { name: "verified", type: "BOOLEAN", desc: "Set to true once validated." },
        { name: "valid_until", type: "TIMESTAMP", desc: "Expires in exactly 5 minutes." }
      ]
    },
    contacts: {
      desc: "Hashed local address handshakes establishing circles.",
      columns: [
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Initiating operator." },
        { name: "contact_hash", type: "VARCHAR(64)", desc: "Sha-256 of contact's phone/email for zero-knowledge discovery." },
        { name: "created_at", type: "TIMESTAMP", desc: "Association date." }
      ]
    },
    friend_requests: {
      desc: "Circle handshake verification invitation files.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Handshake reference." },
        { name: "sender_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Initiator." },
        { name: "receiver_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Target operator." },
        { name: "status", type: "VARCHAR(16)", desc: "E.g., PENDING, ACCEPTED, REJECTED." }
      ]
    },
    private_chats: {
      desc: "One-on-one encrypted direct channels index.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Unique channel identifier." },
        { name: "participant_a", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Operator Alpha." },
        { name: "participant_b", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Operator Beta." },
        { name: "created_at", type: "TIMESTAMP", desc: "Handshake completion date." }
      ]
    },
    group_chats: {
      desc: "Multi-party end-to-end encrypted chats.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Group ID." },
        { name: "title", type: "VARCHAR(128)", desc: "Group title." },
        { name: "avatar_url", type: "TEXT", desc: "Group icon photo." },
        { name: "description", type: "VARCHAR(255)", desc: "Purpose and rules info." },
        { name: "admin_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Owner admin ID." }
      ]
    },
    community_chats: {
      desc: "Large communities organizing multiple subgroup networks.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Community key." },
        { name: "name", type: "VARCHAR(128)", desc: "Community brand name." },
        { name: "description", type: "TEXT", desc: "Core objective summary." },
        { name: "logo_url", type: "TEXT", desc: "Asset link." }
      ]
    },
    messages: {
      desc: "Encrypted secure payload payloads index.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Message reference." },
        { name: "channel_id", type: "UUID", desc: "Target private_chat, group_chat, or community_chat ID." },
        { name: "sender_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Author ID." },
        { name: "aes_payload", type: "TEXT", desc: "AES-256-GCM symmetric key encrypted text." },
        { name: "sent_at", type: "TIMESTAMP", desc: "Instantiated transmission time." }
      ]
    },
    message_status: {
      desc: "Read receipts tracking state.",
      columns: [
        { name: "message_id", type: "UUID", key: "FOREIGN KEY REFERENCES messages(id)", desc: "Target message." },
        { name: "recipient_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Target recipient." },
        { name: "status", type: "VARCHAR(16)", desc: "SENT, DELIVERED, READ." },
        { name: "updated_at", type: "TIMESTAMP", desc: "Status transition timestamp." }
      ]
    },
    attachments: {
      desc: "Encrypted files associated with messages.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Attachment reference." },
        { name: "message_id", type: "UUID", key: "FOREIGN KEY REFERENCES messages(id)", desc: "Parent message." },
        { name: "file_type", type: "VARCHAR(32)", desc: "E.g., PDF, Doc, Zip, Location." },
        { name: "encrypted_key", type: "TEXT", desc: "RSA wrapped key decryptable by chat participants." }
      ]
    },
    media: {
      desc: "Encrypted photo/video vault indexes.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Media item reference." },
        { name: "attachment_id", type: "UUID", key: "FOREIGN KEY REFERENCES attachments(id)", desc: "Parent link." },
        { name: "vault_path", type: "TEXT", desc: "Encrypted binary chunk location on block storage." }
      ]
    },
    voice_notes: {
      desc: "Encrypted audio and waveform parameters.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Voice log reference." },
        { name: "attachment_id", type: "UUID", key: "FOREIGN KEY REFERENCES attachments(id)", desc: "Parent link." },
        { name: "duration_ms", type: "INT", desc: "Recording exact millisecond count." },
        { name: "waveform_json", type: "TEXT", desc: "Decibels amplitude floating array." }
      ]
    },
    stickers: {
      desc: "Secured graphic expression packs.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Sticker item reference." },
        { name: "image_url", type: "TEXT", desc: "Sticker design link." }
      ]
    },
    polls: {
      desc: "Interactive encrypted community query surveys.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Poll reference." },
        { name: "message_id", type: "UUID", key: "FOREIGN KEY REFERENCES messages(id)", desc: "Message containing poll." },
        { name: "question_text", type: "VARCHAR(255)", desc: "Encrypted question." },
        { name: "options_json", type: "TEXT", desc: "JSON array of possible encrypted answers." }
      ]
    },
    reactions: {
      desc: "Micro-emoji actions linked to messages.",
      columns: [
        { name: "id", type: "BIGSERIAL", key: "PRIMARY KEY", desc: "Reaction reference." },
        { name: "message_id", type: "UUID", key: "FOREIGN KEY REFERENCES messages(id)", desc: "Target." },
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Operator reacting." },
        { name: "emoji", type: "VARCHAR(8)", desc: "Reaction emoji representation." }
      ]
    },
    blocked_users: {
      desc: "Blocked cryptographic identities preventing handshakes.",
      columns: [
        { name: "blocker_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Initiating block." },
        { name: "blocked_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Identity blocked." },
        { name: "blocked_at", type: "TIMESTAMP", desc: "Creation date." }
      ]
    },
    muted_chats: {
      desc: "Suppresses sound signals and alert banners.",
      columns: [
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Operator." },
        { name: "chat_id", type: "UUID", desc: "Chat target muted." },
        { name: "muted_until", type: "TIMESTAMP", desc: "NULL for permanent mute, or specific deadline." }
      ]
    },
    archived_chats: {
      desc: "Hides channels from primary active navigation lists.",
      columns: [
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Operator." },
        { name: "chat_id", type: "UUID", desc: "Chat target archived." }
      ]
    },
    notifications: {
      desc: "Encrypted system-level telemetry signals.",
      columns: [
        { name: "id", type: "UUID", key: "PRIMARY KEY", desc: "Alert ID." },
        { name: "recipient_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Target operator." },
        { name: "action_type", type: "VARCHAR(64)", desc: "E.g., LOGIN_ALERT, FRIEND_REQ." },
        { name: "payload_secure", type: "TEXT", desc: "Encrypted parameters payload." }
      ]
    },
    settings: {
      desc: "Client-level operational parameters.",
      columns: [
        { name: "user_id", type: "UUID", key: "PRIMARY KEY REFERENCES users(id)", desc: "Owner operator." },
        { name: "stealth_mode_enabled", type: "BOOLEAN", desc: "Bypasses system caches." },
        { name: "pin_digits", type: "INT", desc: "Supports 4 or 6 digits locks." },
        { name: "fingerprint_unlock", type: "BOOLEAN", desc: "Bypasses lock with biometric hash." }
      ]
    },
    security_logs: {
      desc: "Client security audit logging entries.",
      columns: [
        { name: "id", type: "BIGSERIAL", key: "PRIMARY KEY", desc: "Event log identifier." },
        { name: "user_id", type: "UUID", key: "FOREIGN KEY REFERENCES users(id)", desc: "Operator referenced." },
        { name: "event_type", type: "VARCHAR(64)", desc: "E.g. LOGIN_SUCCESS, DECRYPT_FAIL, SOS_SENT." },
        { name: "ip_address", type: "VARCHAR(45)", desc: "Access source." },
        { name: "severity", type: "VARCHAR(16)", desc: "INFO, WARNING, CRITICAL." },
        { name: "logged_at", type: "TIMESTAMP", desc: "UTC timestamp." }
      ]
    }
  };

  // API Endpoints Sandbox definitions
  const endpoints: Record<string, { desc: string; payload: string; response: string }> = {
    "POST /register": {
      desc: "Initiates secure operator credentials creation on database.",
      payload: `{\n  "fullName": "Ali Khan",\n  "username": "alikhan",\n  "email": "ali@secure.mesh",\n  "phone": "+971501234567",\n  "password": "••••••••",\n  "country": "United Arab Emirates",\n  "language": "English"\n}`,
      response: `{\n  "status": "success",\n  "message": "Operator profile registered successfully.",\n  "user": {\n    "id": "e0d0b0a0-0000-4000-8000-c0d0b0a0e0f0",\n    "username": "alikhan",\n    "keyring_initialized": true\n  }\n}`
    },
    "POST /login": {
      desc: "Authenticates operator credentials and requests OTP validation.",
      payload: `{\n  "identifier": "+971501234567", // Phone or Email\n  "password": "••••••••",\n  "rememberDevice": true\n}`,
      response: `{\n  "status": "mfa_required",\n  "message": "Security code triggered via channel payload.",\n  "verification_token": "otp_f98c83a7c6e0"\n}`
    },
    "POST /verify-otp": {
      desc: "Validates verification token and delivers secure JWT token.",
      payload: `{\n  "verification_token": "otp_f98c83a7c6e0",\n  "code": "1337"\n}`,
      response: `{\n  "status": "success",\n  "message": "Handshake authentic. Session established.",\n  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",\n  "deviceId": "dev_739ab82c"\n}`
    },
    "POST /chat/send": {
      desc: "Transmits highly secure cryptogram envelope payload to target channel.",
      payload: `{\n  "channel_id": "c8b4b0e0-492c-4cf2-83b5-77de91b1fa10",\n  "aes_payload": "Encrypted::g9S7xK9n1Ld2F4m8p1...",\n  "attachment_type": "text"\n}`,
      response: `{\n  "status": "transmitted",\n  "message_id": "msg_90a1b2c3d4e5",\n  "delivered_to_relays": true\n}`
    },
    "POST /group/create": {
      desc: "Spawns a new group chat channel with administrative parameters.",
      payload: `{\n  "title": "Family Shield Group",\n  "description": "Tactical coordination channel.",\n  "members": ["user_a", "user_b"]\n}`,
      response: `{\n  "status": "success",\n  "group_id": "grp_f001c002b003",\n  "invitation_link": "https://safe.chat/invite/f001"\n}`
    }
  };

  // WebSocket Emulator events definitions
  const wsEvents: Record<string, { desc: string; sample: string }> = {
    "user.online": {
      desc: "Broadcasts active handshake connection on server load.",
      sample: `{\n  "event": "user.online",\n  "payload": {\n    "user_id": "u_92a83f82",\n    "epoch": 1782372210\n  }\n}`
    },
    "typing.start": {
      desc: "Informs channel peer that decrypted reply streams are compiling.",
      sample: `{\n  "event": "typing.start",\n  "payload": {\n    "channel_id": "ch_82bc72",\n    "user_id": "u_92a83f82"\n  }\n}`
    },
    "message.sent": {
      desc: "Transmits new message payload from client to relay server.",
      sample: `{\n  "event": "message.sent",\n  "payload": {\n    "message_id": "msg_f9a8b2c",\n    "channel_id": "ch_82bc72",\n    "payload": "Encrypted..."\n  }\n}`
    },
    "file.upload.progress": {
      desc: "Real-time file chunk transfer feedback indicators.",
      sample: `{\n  "event": "file.upload.progress",\n  "payload": {\n    "file_id": "file_83b2a",\n    "progress_percent": 68.5,\n    "speed_kb": 2400\n  }\n}`
    }
  };

  const runDbSimulation = () => {
    setIsRunningSimulation(true);
    addLog(`EXPLAIN QUERY FOR TABLE [${selectedTable.toUpperCase()}]`);
    setTimeout(() => {
      addLog(`Query result: 2 records retrieved from cached state.`);
      addLog(`JSON payload decrypted safely under node client.`);
      setIsRunningSimulation(false);
    }, 800);
  };

  const runApiSimulation = () => {
    setIsRunningSimulation(true);
    addLog(`POSTING RELAY PROTOCOL TO endpoint [${selectedEndpoint}]`);
    setTimeout(() => {
      addLog(`[SERVER] Received status: 200 OK.`);
      addLog(`[DECRYPTED RESPONSE] Payload validation handshake complete.`);
      setIsRunningSimulation(false);
    }, 1000);
  };

  const runWsSimulation = () => {
    setIsRunningSimulation(true);
    addLog(`EMITTING WEBSOCKET SOCKET EVENT [${selectedEvent}]`);
    setTimeout(() => {
      addLog(`[RELAY BROADCAST] Signal sent to connected peers.`);
      addLog(`Handshake heartbeats intact.`);
      setIsRunningSimulation(false);
    }, 600);
  };

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200 font-sans">
      {/* Header */}
      <div className="flex items-center px-4 py-4 border-b border-white/5 bg-cyber-dark">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-sm font-bold ml-2">Secure Sandbox Console</h1>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 p-1.5 bg-cyber-dark border-b border-white/5 text-center">
        {(["db", "api", "ws"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 text-[10px] font-mono font-bold tracking-wider rounded-lg transition-all cursor-pointer uppercase ${
              activeTab === tab ? "bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/30" : "text-gray-500 hover:text-gray-400"
            }`}
          >
            {tab === "db" ? "Database" : tab === "api" ? "REST API" : "WebSockets"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
        {/* --- DATABASE TAB --- */}
        {activeTab === "db" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono uppercase text-gray-500 block">SELECT DATABASE SCHEMA</label>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="w-full bg-cyber-dark border border-white/10 rounded-xl px-3 py-2 text-xs text-cyber-blue focus:outline-none"
              >
                {Object.keys(tables).map((t) => (
                  <option key={t} value={t}>{t.toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* Selected table details card */}
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl space-y-2.5">
              <div>
                <h3 className="text-xs font-bold text-white uppercase flex items-center space-x-1.5">
                  <Database className="w-4 h-4 text-cyber-blue" />
                  <span>Table: {selectedTable}</span>
                </h3>
                <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">{tables[selectedTable].desc}</p>
              </div>

              {/* Table schema Columns layout list */}
              <div className="space-y-1.5 pt-1 border-t border-white/5">
                <span className="text-[8px] font-mono text-gray-500 block uppercase">COLUMNS METADATA</span>
                <div className="max-h-[160px] overflow-y-auto space-y-1.5 scrollbar-thin divide-y divide-white/5 pr-1">
                  {tables[selectedTable].columns.map((col, idx) => (
                    <div key={idx} className="flex justify-between items-start text-[10px] py-1">
                      <div>
                        <span className="font-mono text-white block">{col.name}</span>
                        <span className="text-[8px] text-gray-500">{col.desc}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-cyber-green text-[9px] bg-cyber-green/5 px-1 py-0.5 rounded-md border border-cyber-green/10">{col.type}</span>
                        {col.key && <span className="block text-[8px] text-yellow-500 font-mono mt-0.5">{col.key}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual DDL Block */}
              <div className="bg-black/40 border border-white/10 rounded-xl p-3 font-mono text-[9px] text-cyber-blue overflow-x-auto">
                <span className="text-gray-500 block mb-1">-- POSTGRESQL CREATE SCHEMAS</span>
                <span className="text-purple-400">CREATE TABLE</span> <span className="text-white">{selectedTable}</span> (<br />
                {tables[selectedTable].columns.map((col, i) => (
                  <span key={i} className="pl-4 block">
                    <span className="text-cyber-green">{col.name}</span> <span className="text-cyber-blue">{col.type}</span>
                    {col.key ? ` ${col.key}` : ""}
                    {i < tables[selectedTable].columns.length - 1 ? "," : ""}
                  </span>
                ))}
                );
              </div>

              <button
                onClick={runDbSimulation}
                disabled={isRunningSimulation}
                className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-xl bg-cyber-blue/15 border border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/20 text-[10px] font-bold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>EXECUTE MOCK QUERY PLAN</span>
              </button>
            </div>
          </div>
        )}

        {/* --- REST API TAB --- */}
        {activeTab === "api" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono uppercase text-gray-500 block">SELECT REST ROUTE</label>
              <select
                value={selectedEndpoint}
                onChange={(e) => setSelectedEndpoint(e.target.value)}
                className="w-full bg-cyber-dark border border-white/10 rounded-xl px-3 py-2 text-xs text-cyber-green focus:outline-none"
              >
                {Object.keys(endpoints).map((route) => (
                  <option key={route} value={route}>{route}</option>
                ))}
              </select>
            </div>

            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl space-y-3">
              <div>
                <span className="text-[9px] font-mono bg-cyber-green/10 text-cyber-green border border-cyber-green/20 px-2 py-0.5 rounded-md">
                  {selectedEndpoint.split(" ")[0]}
                </span>
                <span className="text-xs font-mono ml-2 font-bold text-white">{selectedEndpoint.split(" ")[1]}</span>
                <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">{endpoints[selectedEndpoint].desc}</p>
              </div>

              {/* JSON Payloads */}
              <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
                <div className="space-y-1 bg-black/40 border border-white/5 rounded-xl p-2.5">
                  <span className="text-gray-500 block">REQUEST PAYLOAD</span>
                  <pre className="text-cyber-blue overflow-x-auto select-all whitespace-pre-wrap">{endpoints[selectedEndpoint].payload}</pre>
                </div>
                <div className="space-y-1 bg-black/40 border border-white/5 rounded-xl p-2.5">
                  <span className="text-gray-500 block">SUCCESS RESPONSE</span>
                  <pre className="text-cyber-green overflow-x-auto select-all whitespace-pre-wrap">{endpoints[selectedEndpoint].response}</pre>
                </div>
              </div>

              <button
                onClick={runApiSimulation}
                disabled={isRunningSimulation}
                className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-xl bg-cyber-green/15 border border-cyber-green/30 text-cyber-green hover:bg-cyber-green/20 text-[10px] font-bold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>SIMULATE SECURE REQUEST</span>
              </button>
            </div>
          </div>
        )}

        {/* --- WEBSOCKETS TAB --- */}
        {activeTab === "ws" && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono uppercase text-gray-500 block">SELECT WEBSOCKET EVENT</label>
              <select
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
                className="w-full bg-cyber-dark border border-white/10 rounded-xl px-3 py-2 text-xs text-purple-400 focus:outline-none"
              >
                {Object.keys(wsEvents).map((ev) => (
                  <option key={ev} value={ev}>{ev}</option>
                ))}
              </select>
            </div>

            <div className="p-3.5 bg-white/5 border border-white/10 rounded-2xl space-y-3">
              <div>
                <h4 className="text-xs font-bold text-white font-mono flex items-center space-x-1.5">
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <span>Event: {selectedEvent}</span>
                </h4>
                <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed">{wsEvents[selectedEvent].desc}</p>
              </div>

              <div className="bg-black/40 border border-white/5 rounded-xl p-3 font-mono text-[9px] text-purple-300">
                <span className="text-gray-500 block mb-1">WS PAYLOAD STRUCT</span>
                <pre className="overflow-x-auto whitespace-pre-wrap select-all">{wsEvents[selectedEvent].sample}</pre>
              </div>

              <button
                onClick={runWsSimulation}
                disabled={isRunningSimulation}
                className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 hover:bg-purple-500/20 text-[10px] font-bold cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>BROADCAST INSTANT EVENT</span>
              </button>
            </div>
          </div>
        )}

        {/* Terminal logs panel */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center px-1">
            <span className="text-[9px] font-mono uppercase text-gray-500 flex items-center space-x-1">
              <Terminal className="w-3.5 h-3.5 text-cyber-blue" />
              <span>CRYPTOGRAPHIC TELEMETRY LOGS</span>
            </span>
            <button onClick={clearLogs} className="text-[8px] font-mono text-gray-500 hover:text-white">CLEAR</button>
          </div>
          <div className="bg-[#030406] border border-white/5 rounded-2xl p-3 font-mono text-[9.5px] leading-relaxed h-[130px] overflow-y-auto space-y-1.5 scrollbar-thin">
            {consoleLogs.map((log, idx) => (
              <div key={idx} className={log.includes("[SYSTEM]") ? "text-gray-500" : log.includes("Error") ? "text-cyber-red" : "text-cyber-green"}>
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
