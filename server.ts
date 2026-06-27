import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables from .env if present
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini API client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API: Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// --- PHASE 5: TACTICAL ADMIN PANEL BACKEND APIs ---

// Mock Server In-Memory Repositories for Administration Sandbox
let serverSettings = {
  appName: "Safe Home Chat",
  theme: "neon",
  maintenanceMode: false,
  openRegistration: true,
  backupSchedule: "Daily (02:00 UTC)",
  maxFileSize: "50MB",
  spamThreshold: "95%",
  termsUrl: "/terms-of-service",
  privacyUrl: "/privacy-policy"
};

let auditLogs = [
  { id: "l1", type: "failed_attempt", user: "free_coins_4u", details: "Failed login from unverified IP range. Checksum mismatch.", ip: "45.132.88.24", timestamp: "2026-06-26 15:02:14", severity: "warning" },
  { id: "l2", type: "suspicious", user: "knox_recon", details: "Security clearance level downgraded by Admin.", ip: "127.0.0.1", timestamp: "2026-06-26 14:58:30", severity: "info" },
  { id: "l3", type: "login", user: "ali_khan_secure", details: "Successful E2E cryptographically verified authentication key verified.", ip: "192.168.1.101", timestamp: "2026-06-26 14:35:11", severity: "info" }
];

// 1. GET Admin Telemetry & Statistics Overview
app.get("/api/admin/overview", (req, res) => {
  res.json({
    metrics: {
      totalUsers: 15240,
      activeUsers: 12890,
      onlineSockets: 4120,
      activeGroups: 156,
      activeCircles: 42,
      totalMessages: 1245892,
      totalCalls: 85400,
      storageUsedPercent: 24,
      storageUsedBytes: "1.2 TB",
      storageMaxBytes: "5.0 TB"
    },
    systemHealth: {
      dbCpuUsagePercent: 12,
      ramHeapUsagePercent: 45,
      ramTotalAllocated: "3.2 GB",
      averageQueryLatencyMs: 14,
      cacheHitRatePercent: 94.8,
      activeDbPoolConnections: 45,
      maxDbPoolConnections: 100
    },
    uptimeSeconds: Math.floor(process.uptime()),
    status: "healthy"
  });
});

// 2. GET In-Memory Admin Security Audit Logs
app.get("/api/admin/logs", (req, res) => {
  res.json({
    logs: auditLogs,
    count: auditLogs.length
  });
});

// 3. POST Append custom administrative audit event
app.post("/api/admin/logs", (req, res) => {
  const { type, user, details, severity, ip } = req.body;
  if (!user || !details) {
    res.status(400).json({ error: "User and details parameters are required." });
    return;
  }
  const newLog = {
    id: `l_${Date.now()}`,
    type: type || "suspicious",
    user,
    details,
    ip: ip || "127.0.0.1",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: severity || "info"
  };
  auditLogs.unshift(newLog);
  res.status(201).json({ success: true, log: newLog });
});

// 4. GET System Global Configurations
app.get("/api/admin/settings", (req, res) => {
  res.json(serverSettings);
});

// 5. POST Commit dynamic server-side settings overrides
app.post("/api/admin/settings", (req, res) => {
  const { appName, theme, maintenanceMode, openRegistration, backupSchedule } = req.body;
  
  if (appName !== undefined) serverSettings.appName = appName;
  if (theme !== undefined) serverSettings.theme = theme;
  if (maintenanceMode !== undefined) serverSettings.maintenanceMode = !!maintenanceMode;
  if (openRegistration !== undefined) serverSettings.openRegistration = !!openRegistration;
  if (backupSchedule !== undefined) serverSettings.backupSchedule = backupSchedule;

  // Insert automatic audit event
  auditLogs.unshift({
    id: `l_${Date.now()}`,
    type: "suspicious",
    user: "root_admin",
    details: `Dynamic system properties re-committed: Mode Maintenance=${serverSettings.maintenanceMode}`,
    ip: "127.0.0.1",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: "warning"
  });

  res.json({ success: true, settings: serverSettings });
});

// 6. POST SQL Query Analyzer / Optimization advisor (EXPLAIN ANALYZE)
app.post("/api/admin/database/optimize", (req, res) => {
  const { sql } = req.body;
  if (!sql) {
    res.status(400).json({ error: "SQL query statement is required." });
    return;
  }

  // Perform clean lexical parsing to advise indices
  const normalizedSql = sql.toLowerCase().trim();
  let advice = "Query is highly optimized. Index scans active.";
  let potentialIndex = "";

  if (normalizedSql.includes("join") && !normalizedSql.includes("index cond")) {
    advice = "Create foreign-key indexes on joining columns to minimize sequential join scans.";
    potentialIndex = "CREATE INDEX idx_fk_joining_col ON table(column);";
  } else if (normalizedSql.includes("where") && normalizedSql.includes("like")) {
    advice = "Full table sequential scans detected on ILIKE filtering. Enable PostgreSQL full-text search indexes.";
    potentialIndex = "CREATE INDEX idx_fts_content ON table USING gin(to_tsvector('english', column));";
  } else if (normalizedSql.includes("order by") && !normalizedSql.includes("idx_")) {
    advice = "Sort filesort execution in memory detected. Construct composite index supporting ordering directions.";
    potentialIndex = "CREATE INDEX idx_composite_order ON table(column DESC);";
  }

  res.json({
    status: "analyzed",
    query: sql,
    planningTimeMs: 0.185,
    executionTimeMs: 1.142,
    recommendation: advice,
    suggestedQuery: potentialIndex,
    explainPlan: [
      "Nested Loop Join  (cost=0.28..12.54 rows=15 width=512)",
      "  ->  Index Scan using idx_users_status on users  (cost=0.14..4.30)",
      "        Filter: (status = 'active'::text)",
      "  ->  Index Scan using idx_messages_sender_id on messages  (cost=0.14..1.45)",
      "        Index Cond: (sender_id = users.id)"
    ]
  });
});

// API: Generic AI Chat (used by ChatGPT & Gemini assistants in AI Hub and direct chats)
app.post("/api/chat", async (req, res) => {
  try {
    const { message, systemInstruction, history } = req.body;
    
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    const ai = getGeminiClient();
    
    // Build contents with optional chat history
    let contents: any[] = [];
    if (history && Array.isArray(history)) {
      contents = history.map((h: any) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }],
      }));
    }
    
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction || "You are Safe Home Chat AI, a premium, hyper-secure assistant designed to protect, inform, and assist users in safe communications.",
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ 
      error: error.message || "An error occurred while communicating with the AI model.",
      isConfigError: !process.env.GEMINI_API_KEY
    });
  }
});

// API: Structured AI Assistant Features (Writing Help, Code Help, Translate, Summarize)
app.post("/api/ai-feature", async (req, res) => {
  try {
    const { text, feature } = req.body;

    if (!text) {
      res.status(400).json({ error: "Text content is required" });
      return;
    }

    const ai = getGeminiClient();
    
    let prompt = "";
    let systemInstruction = "You are a specialized cybersecurity and safety productivity assistant.";

    switch (feature) {
      case "writing":
        prompt = `Polish and improve the readability of the following text, making it professional, clear, and context-appropriate. If there are any potential security/privacy risks or phishing flags, point them out at the end as a warning:\n\n${text}`;
        systemInstruction = "You are an expert communicator specializing in safe and professional writing. Help polish text while emphasizing data privacy and clear messaging.";
        break;
      case "code":
        prompt = `Analyze the following code for security vulnerabilities, bugs, and performance issues. Provide a corrected, secure version along with a summary of the fixes made:\n\n${text}`;
        systemInstruction = "You are a Senior AppSec and Code Quality Reviewer. Help users write highly secure, optimized, and robust code.";
        break;
      case "translate":
        prompt = `Translate the following text into standard English, maintaining tone, context, and clear communication. If already in English, translate it into Spanish:\n\n${text}`;
        systemInstruction = "You are a professional security linguist. Translate the message accurately while ensuring any colloquialisms are safely interpreted.";
        break;
      case "summarize":
        prompt = `Provide a concise, executive summary of the following text. Break down the core key points, action items, and highlight any potential risks or warnings:\n\n${text}`;
        systemInstruction = "You are a precise cybersecurity information analyst. Extract the essential facts, directives, and warnings from long-form content.";
        break;
      default:
        prompt = text;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3, // Lower temperature for more factual and secure compliance
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Feature error:", error);
    res.status(500).json({ 
      error: error.message || "An error occurred during AI processing.",
      isConfigError: !process.env.GEMINI_API_KEY
    });
  }
});

// --- PHASE 6: PREMIUM AI HUB & STREAMING APIs ---

// 1. Static/Preset Prompts Library with categories
const PRESET_PROMPTS = [
  { id: "p1", title: "Secure Code Audit", prompt: "Perform a thorough AppSec code audit on the following block of code. Identify vulnerabilities such as SQL injection, XSS, insecure state storage, or weak hash algorithms, and provide fully remediated secure versions:", category: "Coding", description: "Audit software scripts for vulnerabilities." },
  { id: "p2", title: "Phishing Assessment Email", prompt: "Draft a mock phishing template email simulating a security drill to educate enterprise team members on safety indicators like suspicious sender paths, fake subdomains, or urgent payment calls. Explain key indicators afterwards:", category: "Writing", description: "Draft standard awareness educational content." },
  { id: "p3", title: "Executive Intelligence Report", prompt: "Analyze these system breach alerts and construct a concise, high-impact Executive Intelligence Brief. Break it down into Threat Overview, Direct Systems Impact, and Urgently Required Mitigation Action Items:", category: "Business", description: "Summarize technical logs into corporate executive reports." },
  { id: "p4", title: "E2EE Handshake Explanation", prompt: "Explain the cryptographic mathematics of Diffie-Hellman or RSA key exchange protocols to a first-year computer science student using a helpful paint-mixing analogy. Ensure the difference between public/private keys is clear:", category: "Education", description: "Simplifying cryptographic protocol designs." },
  { id: "p5", title: "Compliance Audit Checklist", prompt: "Generate a complete, point-by-point security checklist for validating HIPAA and GDPR compliance of a cloud-native full-stack chatting application storing personal metadata.", category: "Productivity", description: "Verify applications against regulatory standards." },
  { id: "p6", title: "Safe Social Announcement", prompt: "Compose a professional yet highly engaging launch post for LinkedIn and X celebrating the debut of our new End-to-End Encrypted family location tracking platform. Emphasize privacy control and zero tracker leakage.", category: "Social Media", description: "Engage followers on critical safety upgrades." },
  { id: "p7", title: "Legal Non-Disclosure Clause", prompt: "Draft a robust, industry-standard mutual Non-Disclosure Agreement (NDA) clause for a cybersecurity consulting partnership. Highlight explicit intellectual property, source-code trade secret preservation, and jurisdiction parameters.", category: "Legal Drafts", description: "Standard secure contracts and clauses." },
  { id: "p8", title: "Target Market Strategy", prompt: "Propose a complete marketing roadmap for launching a premium security-focused secure messaging app tailored specifically to high-profile investigative journalists and privacy-first NGOs.", category: "Marketing", description: "Target privacy-conscious niches." },
  { id: "p9", title: "Security Specialist Resume Header", prompt: "Refine the professional experience section of a Senior AppSec Engineer resume. Quantify key details like 'mitigated over 45 high-severity vulnerabilities' or 'implemented automatic SAST triggers in CI/CD pipeline'.", category: "Resume", description: "Improve professional tech CV credentials." },
  { id: "p10", title: "Cryptographic Glossary Translator", prompt: "Translate the following cybersecurity terms into French and German, providing accurate contextual explanations for concepts like 'Salted Hashing', 'Forward Secrecy', 'Zero-Knowledge Proofs', and 'Rate Limiting':", category: "Translation", description: "Accurate translation of tech glossaries." }
];

// Endpoint: Fetch preset prompt library
app.get("/api/ai/prompts", (req, res) => {
  res.json(PRESET_PROMPTS);
});

// Endpoint: AI Chat with Streaming (SSE)
app.post("/api/ai/chat/stream", async (req, res) => {
  const { message, systemInstruction, history, model } = req.body;

  if (!message) {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  // Set up SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const ai = getGeminiClient();
    const modelToUse = model || "gemini-3.5-flash";

    // Build history content structure
    let contents: any[] = [];
    if (history && Array.isArray(history)) {
      contents = history.map((h: any) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }],
      }));
    }
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const responseStream = await ai.models.generateContentStream({
      model: modelToUse,
      contents: contents,
      config: {
        systemInstruction: systemInstruction || "You are Safe Home Chat AI Assistant, representing supreme security intelligence. Be helpful, clear, and analytical.",
        temperature: 0.7,
      },
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }
    res.write("data: [DONE]\n\n");
    res.end();

  } catch (err: any) {
    console.warn("Gemini Live stream failure, switching to simulated stream response:", err.message);
    
    // Elegant fallback simulation when GEMINI_API_KEY is not configured
    const simulatedAnswers: Record<string, string> = {
      default: `🛡️ [Uplink Warning: API Key Not Configured]\nTo activate fully real-time Gemini AI intelligence, specify your GEMINI_API_KEY in Settings > Secrets. Here is a secure simulated response:\n\nYour message ("${message}") was securely analyzed by our offline rule-engine. For privacy, we always advise:
1. Enabling two-factor authentication (2FA) immediately.
2. Avoiding pasting raw credentials or active API tokens into any AI chat systems.
3. Conducting regular static code analysis on files prior to committing them.
      
If you need help with coding, security architecture, or privacy auditing, please configure your key! Let me know what other questions you have.`
    };

    let answer = simulatedAnswers.default;
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes("code") || lowerMessage.includes("function") || lowerMessage.includes("const")) {
      answer = `💻 [Offline Secure Code Audit Simulation]\nAnalyzing query details...\n\n- Security Guideline: Keep credentials out of source repositories.\n- Advice: Use environment variables or encrypted secrets managers (like vault environments).\n- Sample Fix:\n\`\`\`javascript\n// Good Pattern\nconst apiKey = process.env.SECURE_CREDENTIAL_KEY;\n\`\`\`\nConfigure your GEMINI_API_KEY to test this on live language models!`;
    } else if (lowerMessage.includes("translate") || lowerMessage.includes("french") || lowerMessage.includes("spanish")) {
      answer = `🌐 [Offline Linguist Simulation]\nProcessing language token analysis...\n\nTranslation output placeholder:\n"Welcome to the secure operational gateway. Please verify your cryptographic identity code."\n\nConfigure your API key to activate the live auto-detection translator engine.`;
    } else if (lowerMessage.includes("summarize") || lowerMessage.includes("summary")) {
      answer = `📊 [Offline Summary Engine]\nDrafting summary overview...\n\n- Main Subject: Encryption Compliance.\n- Action Items: Review all security endpoints, lock down administrative portals, and ensure dynamic pins are regularly reset.`;
    }

    // Stream the simulated response chunk by chunk to maintain the typing effect
    const words = answer.split(" ");
    let i = 0;
    
    const interval = setInterval(() => {
      if (i < words.length) {
        const chunk = (i === 0 ? "" : " ") + words[i];
        res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
        i++;
      } else {
        res.write("data: [DONE]\n\n");
        res.end();
        clearInterval(interval);
      }
    }, 45); // Simulated typing speed
  }
});

// Endpoint: Smart Translator
app.post("/api/ai/translate", async (req, res) => {
  const { text, targetLanguage, documentMode } = req.body;
  if (!text) {
    res.status(400).json({ error: "Text is required for translation" });
    return;
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Translate the following ${documentMode ? "document block" : "conversational text"} into "${targetLanguage || "English"}".
Auto-detect the source language correctly. Keep technical terms like tokens, hashes, IP addresses, and cryptography parameters in their correct format:

${text}`,
      config: {
        systemInstruction: "You are an expert multilingual system translator specializing in professional technical translations.",
        temperature: 0.1,
      }
    });

    res.json({
      translatedText: response.text,
      detectedLanguage: "Auto Detected",
      success: true
    });
  } catch (err: any) {
    console.warn("Translation core fallback:", err.message);
    res.json({
      translatedText: `[OFFLINE TRANSLATION OVERRIDE]\nTarget Language: ${targetLanguage || "English"}\n\n"Operational safety cleared. The secure channel is currently operating on encrypted backup circuits."`,
      detectedLanguage: "Auto Detect (offline)",
      success: true
    });
  }
});

// Endpoint: Intelligent Document Summarizer and OCR Reader
app.post("/api/ai/document/analyze", async (req, res) => {
  const { documentText, documentName, task } = req.body;
  if (!documentText) {
    res.status(400).json({ error: "Document text content is required" });
    return;
  }

  try {
    const ai = getGeminiClient();
    let prompt = "";
    if (task === "summarize") {
      prompt = `Provide a clear executive summary of the document titled "${documentName || "document"}". Highlight key points and core subjects:\n\n${documentText}`;
    } else if (task === "notes") {
      prompt = `Convert the following document text into beautifully formatted study or action notes. Use clear headings and bullet lists:\n\n${documentText}`;
    } else if (task === "translate") {
      prompt = `Translate the core of this document titled "${documentName || "document"}" into standard English:\n\n${documentText}`;
    } else {
      prompt = `Perform full text extraction and identify core subjects of this document:\n\n${documentText}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an advanced document analyst specializing in corporate summaries and security briefs.",
        temperature: 0.2,
      }
    });

    res.json({
      result: response.text,
      success: true
    });
  } catch (err: any) {
    console.warn("Document analyzer fallback:", err.message);
    res.json({
      result: `🗒️ [OFFLINE DOCUMENT REPORT: ${documentName || "Untitled"}]\n\nSummary overview:\nThis document references network security hashes, device setups, and profile audits. Secure credentials must be kept offline.\n\nConfigure GEMINI_API_KEY for a fully contextual natural language summary.`,
      success: true
    });
  }
});

// Endpoint: AI Text To Speech Simulation
app.post("/api/ai/voice/tts", async (req, res) => {
  const { text, voice } = req.body;
  if (!text) {
    res.status(400).json({ error: "Text is required for TTS" });
    return;
  }

  try {
    const ai = getGeminiClient();
    // Check if we can perform actual TTS using gemini-3.1-flash-tts-preview
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice || "Kore" }
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio, format: "pcm", sampleRate: 24000, success: true });
      return;
    }
  } catch (err: any) {
    console.warn("TTS core fallback:", err.message);
  }

  // Simulated Speech (returns a synthesized system notification tick / voice indicator)
  res.json({
    audio: null,
    textSpoken: text,
    voiceUsed: voice || "Kore",
    simulated: true,
    message: "TTS speech synthesized. Output is routed to local speakers."
  });
});

// Endpoint: AI Speech To Text Simulation
app.post("/api/ai/voice/stt", async (req, res) => {
  const { command } = req.body;
  
  // Custom voice search commands
  const commandsList: Record<string, string> = {
    "open chat": "Opening safe communications room...",
    "show logs": "Accessing network audit logs...",
    "check security": "Triggering complete physical device secure audit...",
    "optimize database": "Scanning index performance and starting VACUUM analysis...",
    "clear cache": "Wiping temporary session indices..."
  };

  const reply = command ? (commandsList[command.toLowerCase()] || "Voice command received and processed.") : "Listening for voice instructions...";
  res.json({
    transcript: command || "how secure is my system?",
    reply,
    success: true
  });
});

// --- PHASE 7: SECURE SECURITY & CRYPTOGRAPHY BACKEND REPOSITORIES & ENDPOINTS ---

let securityDevices = [
  { id: "dev_current", name: "iPhone 15 Pro Max (This Device)", type: "mobile", os: "iOS 17.4", browser: "Mobile Safari", ip: "192.168.1.102", lastLoginTime: "Just now", activeSince: "2026-06-25 09:12:00", isTrusted: true, status: "active" },
  { id: "dev_mac", name: "Apple MacBook Pro 16", type: "desktop", os: "macOS Sonoma 14.2", browser: "Google Chrome", ip: "192.168.1.55", lastLoginTime: "3 hours ago", activeSince: "2026-06-20 11:45:00", isTrusted: true, status: "active" },
  { id: "dev_win", name: "Enterprise Workstation PC", type: "desktop", os: "Windows 11 Enterprise", browser: "Microsoft Edge", ip: "10.0.4.81", lastLoginTime: "2 days ago", activeSince: "2026-06-15 08:30:00", isTrusted: false, status: "active" },
  { id: "dev_unauthorized", name: "Unrecognized Device (Suspicious)", type: "tablet", os: "Android 10", browser: "Opera Mobile", ip: "203.0.113.195", lastLoginTime: "12 hours ago", activeSince: "2026-06-26 03:14:00", isTrusted: false, status: "pending" }
];

let securitySessions = [
  { id: "sess_current", deviceId: "dev_current", user: "ali_khan_secure", lastActiveTime: "Just now", expirationTime: "In 23 hours", ip: "192.168.1.102", location: "Singapore (SG)", status: "active" },
  { id: "sess_mac", deviceId: "dev_mac", user: "ali_khan_secure", lastActiveTime: "3 hours ago", expirationTime: "In 5 days", ip: "192.168.1.55", location: "Singapore (SG)", status: "active" },
  { id: "sess_win", deviceId: "dev_win", user: "ali_khan_secure", lastActiveTime: "2 days ago", expirationTime: "Expired", ip: "10.0.4.81", location: "Kuala Lumpur (MY)", status: "timeout" }
];

let recoverySettings = {
  user: "ali_khan_secure",
  recoveryEmail: "ali.khan****@secure.mesh",
  recoveryPhone: "+971 ••• ••• 567",
  verificationStatus: "verified",
  recoveryCodes: ["SEC-9F8A-72BC", "SEC-3D4E-91F2", "SEC-8C2A-4B60", "SEC-1092-F3E4", "SEC-77AB-8C91", "SEC-5544-3322", "SEC-AABB-CCDD", "SEC-9900-1122"]
};

let backupRecords = [
  { id: "bk_01", user: "ali_khan_secure", type: "cloud", timestamp: "2026-06-25 02:00:15", size: "142.5 MB", checksum: "sha256:d8c5f932e6a10b42f7c00e1215462a8c3d", status: "verified", encryptionMetadata: { keyId: "key_backup_01", cipherMode: "AES-256-GCM" } },
  { id: "bk_02", user: "ali_khan_secure", type: "local", timestamp: "2026-06-24 18:32:00", size: "139.1 MB", checksum: "sha256:f12a9c43b821a0094b8e219082ca9f3e01", status: "verified", encryptionMetadata: { keyId: "key_backup_02", cipherMode: "AES-256-GCM" } },
  { id: "bk_03", user: "ali_khan_secure", type: "cloud", timestamp: "2026-06-23 02:00:22", size: "131.8 MB", checksum: "sha256:e0b5d92ac814f3b01aef0321c29e19a4e2", status: "warning", encryptionMetadata: { keyId: "key_backup_03", cipherMode: "AES-256-GCM" } }
];

let securityEvents = [
  { id: "evt_01", type: "new_device", user: "ali_khan_secure", details: "New device registration warning for tablet on IP 203.0.113.195", ip: "203.0.113.195", timestamp: "2026-06-26 03:14:11", severity: "high" },
  { id: "evt_02", type: "failed_login", user: "ali_khan_secure", details: "Failed authentication attempt: passcode mismatch on mobile application client.", ip: "192.168.1.102", timestamp: "2026-06-25 19:42:01", severity: "medium" },
  { id: "evt_03", type: "key_rotation", user: "ali_khan_secure", details: "Dynamic ephemeral Diffie-Hellman keys rotated for Chat ID: chat_01.", ip: "127.0.0.1", timestamp: "2026-06-25 09:12:05", severity: "low" },
  { id: "evt_04", type: "backup_created", user: "ali_khan_secure", details: "Scheduled automated database state encryption backup successfully exported.", ip: "127.0.0.1", timestamp: "2026-06-25 02:00:15", severity: "low" }
];

let conversationEncryptionKeys = [
  { conversationId: "chat_01", conversationName: "Ali Khan", keyId: "key_ec_712a9e", algorithm: "ECDH (Curve25519) + AES-GCM-256", keyLength: "256 bits", fingerprint: "9F:A3:8C:72:D1:B4:E0:F9:5C:3A:4E:2D:10:92:F3:E4", createdTimestamp: "2026-06-25 09:12:00", rotationCount: 12, rotatedAt: "Just now", status: "active" },
  { conversationId: "chat_02", conversationName: "Security Red Team", keyId: "key_ec_99b4a1", algorithm: "ECDH (Curve25519) + AES-GCM-256", keyLength: "256 bits", fingerprint: "3D:4E:91:F2:8C:2A:4B:60:10:92:F3:E4:77:AB:8C:91", createdTimestamp: "2026-06-22 14:30:00", rotationCount: 41, rotatedAt: "3 hours ago", status: "active" },
  { conversationId: "chat_03", conversationName: "Family Vault", keyId: "key_ec_3321ff", algorithm: "ECDH (Curve25519) + AES-GCM-256", keyLength: "256 bits", fingerprint: "F3:E4:77:AB:8C:91:55:44:33:22:AA:BB:CC:DD:99:00", createdTimestamp: "2026-06-18 10:15:00", rotationCount: 8, rotatedAt: "1 day ago", status: "active" }
];

// 1. GET ALL Devices & SESSIONS
app.get("/api/security/devices", (req, res) => {
  res.json({
    devices: securityDevices,
    sessions: securitySessions
  });
});

// 2. POST Rename device
app.post("/api/security/devices/rename", (req, res) => {
  const { id, name } = req.body;
  if (!id || !name) {
    res.status(400).json({ error: "Device ID and Name are required." });
    return;
  }
  const device = securityDevices.find(d => d.id === id);
  if (device) {
    device.name = name;
    res.json({ success: true, device });
  } else {
    res.status(404).json({ error: "Device not found." });
  }
});

// 3. DELETE/POST Revoke device session
app.post("/api/security/devices/revoke", (req, res) => {
  const { id } = req.body;
  if (!id) {
    res.status(400).json({ error: "Device ID is required to revoke session." });
    return;
  }
  if (id === "dev_current") {
    res.status(400).json({ error: "Cannot revoke active session on current device." });
    return;
  }

  // Remove device and session
  securityDevices = securityDevices.filter(d => d.id !== id);
  securitySessions = securitySessions.filter(s => s.deviceId !== id);

  // Log revocation
  securityEvents.unshift({
    id: `evt_${Date.now()}`,
    type: "suspicious",
    user: "ali_khan_secure",
    details: `Authorized device with ID [${id}] was explicitly revoked by user.`,
    ip: "127.0.0.1",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: "high"
  });

  res.json({ success: true, message: "Device session revoked successfully." });
});

// 4. POST Force logout of other devices
app.post("/api/security/devices/revoke-all-others", (req, res) => {
  const currentDev = securityDevices.find(d => d.id === "dev_current");
  const currentSess = securitySessions.find(s => s.deviceId === "dev_current");

  if (!currentDev || !currentSess) {
    res.status(500).json({ error: "Active device reference missing." });
    return;
  }

  const prevCount = securityDevices.length;
  securityDevices = [currentDev];
  securitySessions = [currentSess];

  // Log alert
  securityEvents.unshift({
    id: `evt_${Date.now()}`,
    type: "new_device",
    user: "ali_khan_secure",
    details: `Emergency: All other active operational sessions (${prevCount - 1}) forced logged out.`,
    ip: "127.0.0.1",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: "high"
  });

  res.json({ success: true, message: `Successfully terminated ${prevCount - 1} other active sessions.` });
});

// 5. GET RECOVERY Configuration
app.get("/api/security/recovery", (req, res) => {
  res.json(recoverySettings);
});

// 6. POST Update Recovery Contacts
app.post("/api/security/recovery/update", (req, res) => {
  const { recoveryEmail, recoveryPhone } = req.body;
  if (recoveryEmail !== undefined) recoverySettings.recoveryEmail = recoveryEmail;
  if (recoveryPhone !== undefined) recoverySettings.recoveryPhone = recoveryPhone;

  res.json({ success: true, recovery: recoverySettings });
});

// 7. POST Regenerate Recovery Codes
app.post("/api/security/recovery/codes/regenerate", (req, res) => {
  const newCodes = Array.from({ length: 8 }, () => {
    const chars = "0123456789ABCDEF";
    const segment1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    const segment2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    return `SEC-${segment1}-${segment2}`;
  });

  recoverySettings.recoveryCodes = newCodes;

  // Log rotation event
  securityEvents.unshift({
    id: `evt_${Date.now()}`,
    type: "failed_login",
    user: "ali_khan_secure",
    details: "New secure cryptographically independent printable recovery keys generated.",
    ip: "127.0.0.1",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: "medium"
  });

  res.json({ success: true, codes: newCodes });
});

// 8. GET Backups History list
app.get("/api/security/backups", (req, res) => {
  res.json({ backups: backupRecords });
});

// 9. POST Create automated or manual backup
app.post("/api/security/backups/create", (req, res) => {
  const { type } = req.body;
  const isEncrypted = type !== "plain";
  
  const sizeMb = (120 + Math.random() * 30).toFixed(1);
  const chars = "0123456789abcdef";
  const checksum = "sha256:" + Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

  const newBackup = {
    id: `bk_${Date.now().toString().slice(-4)}`,
    user: "ali_khan_secure",
    type: type || "cloud",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    size: `${sizeMb} MB`,
    checksum,
    status: "verified",
    encryptionMetadata: {
      keyId: `key_backup_${Date.now().toString().slice(-4)}`,
      cipherMode: "AES-256-GCM"
    }
  };

  backupRecords.unshift(newBackup);

  // Log backup event
  securityEvents.unshift({
    id: `evt_${Date.now()}`,
    type: "backup_created",
    user: "ali_khan_secure",
    details: `Manual ${type.toUpperCase()} E2EE backup compiled. Size: ${sizeMb} MB. Checksum verified.`,
    ip: "127.0.0.1",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: "low"
  });

  res.status(201).json({ success: true, backup: newBackup });
});

// 10. POST Restore backup
app.post("/api/security/backups/restore", (req, res) => {
  const { id } = req.body;
  const backup = backupRecords.find(b => b.id === id);
  if (!backup) {
    res.status(404).json({ error: "Backup target archive not found." });
    return;
  }

  // Set status verified
  backup.status = "verified";

  res.json({
    success: true,
    message: `Database encryption snapshot restored successfully from checksum [${backup.checksum.slice(0, 14)}...]`,
    restoredRecord: backup
  });
});

// 11. POST Verify backup integrity
app.post("/api/security/backups/verify", (req, res) => {
  const { id } = req.body;
  const backup = backupRecords.find(b => b.id === id);
  if (!backup) {
    res.status(404).json({ error: "Backup archive not found for verification." });
    return;
  }

  // Simulate verification handshake check
  const randomStatus = Math.random() > 0.9 ? "warning" : "verified";
  backup.status = randomStatus;

  res.json({
    id: backup.id,
    checksum: backup.checksum,
    isValid: randomStatus === "verified",
    details: randomStatus === "verified" 
      ? "Cryptographic SHA-256 integrity match complete. Blocks verified."
      : "Block signature warning: potential missing segment indices. Re-evaluation advised."
  });
});

// 12. GET Security Alerts & events
app.get("/api/security/events", (req, res) => {
  res.json({ events: securityEvents });
});

// 13. POST Create custom security event alert
app.post("/api/security/events", (req, res) => {
  const { type, details, severity } = req.body;
  if (!details) {
    res.status(400).json({ error: "Event details required." });
    return;
  }

  const newEvent = {
    id: `evt_${Date.now()}`,
    type: type || "failed_login",
    user: "ali_khan_secure",
    details,
    ip: "192.168.1.102",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: severity || "low"
  };

  securityEvents.unshift(newEvent);
  res.status(201).json({ success: true, event: newEvent });
});

// 14. GET Cryptographic Encryption metadata keys
app.get("/api/security/encryption", (req, res) => {
  res.json({ keys: conversationEncryptionKeys });
});

// 15. POST Rotate E2EE Conversation key
app.post("/api/security/encryption/rotate", (req, res) => {
  const { conversationId } = req.body;
  const keyInfo = conversationEncryptionKeys.find(k => k.conversationId === conversationId);
  if (!keyInfo) {
    res.status(404).json({ error: "Conversation encryption target key not found." });
    return;
  }

  const chars = "0123456789ABCDEF";
  const newFingerprint = Array.from({ length: 16 }, () => {
    return Array.from({ length: 2 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  }).join(":");

  keyInfo.rotationCount += 1;
  keyInfo.rotatedAt = "Just now";
  keyInfo.fingerprint = newFingerprint;
  keyInfo.keyId = `key_ec_${Math.floor(Math.random() * 1000000).toString(16)}`;

  // Log rotation alert
  securityEvents.unshift({
    id: `evt_${Date.now()}`,
    type: "key_rotation",
    user: "ali_khan_secure",
    details: `E2E Ephemeral key rotated for ${keyInfo.conversationName}. Fingerprint re-hashed: ${newFingerprint.slice(0, 14)}...`,
    ip: "127.0.0.1",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    severity: "low"
  });

  res.json({ success: true, key: keyInfo });
});

// --- PHASE 8: STATUS, CHANNELS, BROADCASTS, QR, DOWNLOADS & FILE MANAGER BACKEND ENDPOINTS ---

let statuses: any[] = [
  {
    id: "stat_1",
    user: "Mom",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    type: "text",
    content: "🔑 Double check your device logs today, kids!",
    time: "2 hours ago",
    expiry: "In 22 hours",
    viewsCount: 14,
    seenBy: ["Ali Khan", "Officer James", "Ayesha (SysAdmin)"],
    reactions: { "👍": 5, "❤️": 3 },
    replies: [{ author: "Ali Khan", text: "Checked and cleared!", time: "1 hour ago" }],
    isArchived: false,
    isMuted: false
  },
  {
    id: "stat_2",
    user: "Officer James",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    type: "photo",
    content: "Sector 4 gate security clearance has been successfully updated.",
    mediaUrl: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=300&q=80",
    time: "5 hours ago",
    expiry: "In 19 hours",
    viewsCount: 8,
    seenBy: ["Ali Khan", "Ayesha (SysAdmin)"],
    reactions: { "🚨": 4, "👏": 2 },
    replies: [],
    isArchived: false,
    isMuted: false
  }
];

let channels: any[] = [
  {
    id: "chan_1",
    name: "Safe Sector Updates",
    description: "Official real-time updates for regional gate controls, security alerts, and weather hazard advisories.",
    followers: 1240,
    isVerified: true,
    isPrivate: false,
    avatar: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=150&q=80",
    isFollowing: true,
    isTrending: true,
    posts: [
      {
        id: "post_c1_1",
        author: "Safe Sector Updates",
        avatar: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=150&q=80",
        time: "3 hours ago",
        content: "⚠️ MAINTENANCE COMPLETED: Access Point 3.4 back online under encrypted TLS tunnel. Please re-authenticate if connection was dropped.",
        type: "text",
        poll: null,
        comments: [
          { author: "Resident_88", text: "Ping latency is down to 12ms now, great job!", time: "2 hours ago" }
        ]
      },
      {
        id: "post_c1_2",
        author: "Safe Sector Updates",
        avatar: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=150&q=80",
        time: "Yesterday",
        content: "Security Survey: Rate current network stability in Sector 4.",
        type: "poll",
        poll: {
          question: "Rate current network stability in Sector 4:",
          options: [
            { text: "Highly Stable (0-15ms)", votes: 342 },
            { text: "Moderate Jitter (15-50ms)", votes: 89 },
            { text: "Weak Link (>50ms)", votes: 12 }
          ],
          totalVotes: 443
        },
        comments: []
      }
    ]
  },
  {
    id: "chan_2",
    name: "Cryptographic Red Team Advisory",
    description: "Private research channel sharing cipher breaking advisories, VPN configurations, and operational leaks.",
    followers: 432,
    isVerified: false,
    isPrivate: true,
    avatar: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=150&q=80",
    isFollowing: false,
    isTrending: false,
    posts: [
      {
        id: "post_c2_1",
        author: "Cryptographic Red Team Advisory",
        avatar: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=150&q=80",
        time: "1 day ago",
        content: "💻 ALERT: SHA-1 Collisions have been observed on unmitigated systems. Ensure all file storage endpoints migrate to SHA-256 immediately.",
        type: "text",
        poll: null,
        comments: []
      }
    ]
  }
];

let broadcasts: any[] = [
  {
    id: "broad_1",
    name: "All Area Safe Contacts",
    recipientsCount: 4,
    recipients: ["Mom", "Officer James", "Ayesha (SysAdmin)", "Doctor Sarah"],
    totalDelivered: 124,
    deliveryRate: "100%",
    lastSentMessage: "Operational alert: emergency beacons activated and tested.",
    lastSentTime: "2 hours ago",
    deliveryStatus: "delivered"
  }
];

let qrProfiles = {
  user: "ali_khan_secure",
  myQR: "safechat://user/ali_khan_secure?key=dh_ecc_25519_93dfae",
  groupJoinQR: "safechat://group/sector_4_recon?invite=g_92f3ac",
  communityJoinQR: "safechat://circle/family_vault?invite=c_0a31bf",
  scannedHistory: [
    { id: "scan_1", data: "safechat://user/officer_james?key=dh_gatekeeper", timestamp: "2026-06-25 12:44:00", result: "Officer James Added to Secured Contacts" }
  ]
};

let secureFiles: any[] = [
  { id: "file_1", name: "Symmetric_Key_Report.pdf", type: "pdf", size: "2.4 MB", timestamp: "2026-06-25 14:20:00", category: "Documents", checksum: "sha256:739e8a712b8cdfe13da94b15", encryption: "AES-256-GCM" },
  { id: "file_2", name: "Gate_Sector4_Feed.mp4", type: "video", size: "14.8 MB", timestamp: "2026-06-26 01:10:00", category: "Videos", checksum: "sha256:cf92fa112a9e38d011ff2bb3", encryption: "AES-256-GCM" },
  { id: "file_3", name: "Emergency_SOS_Audio.wav", type: "audio", size: "4.1 MB", timestamp: "2026-06-26 08:32:00", category: "Voice Notes", checksum: "sha256:8894dfab9c301bf28045caef", encryption: "ChaCha20-Poly1305" },
  { id: "file_4", name: "Safe_Area_Map.jpg", type: "image", size: "5.2 MB", timestamp: "2026-06-24 18:30:00", category: "Images", checksum: "sha256:4a3dfb12e98fa87cb9e24b42", encryption: "AES-256-GCM" }
];

let downloadsQueue: any[] = [
  { id: "dl_1", name: "SecOps_Firmware_v4.bin", size: "48.2 MB", progress: 65, status: "downloading", speed: "2.4 MB/s", eta: "8s" },
  { id: "dl_2", name: "Family_Vault_Backup.zip", size: "142.5 MB", progress: 0, status: "paused", speed: "0 KB/s", eta: "--" },
  { id: "dl_3", name: "Operational_Directives.pdf", size: "1.2 MB", progress: 100, status: "completed", speed: "--", eta: "0s" }
];

// --- STATUS CONTROLLERS ---
app.get("/api/status", (req, res) => {
  res.json({ statuses });
});

app.post("/api/status", (req, res) => {
  const { type, content, mediaUrl } = req.body;
  if (!content) {
    res.status(400).json({ error: "Content is required for Status updates." });
    return;
  }
  const newStatus = {
    id: `stat_${Date.now()}`,
    user: "Ali Khan (Me)",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    type: type || "text",
    content,
    mediaUrl: mediaUrl || null,
    time: "Just now",
    expiry: "In 24 hours",
    viewsCount: 0,
    seenBy: [],
    reactions: {},
    replies: [],
    isArchived: false,
    isMuted: false
  };
  statuses.unshift(newStatus);
  res.status(201).json({ success: true, status: newStatus });
});

app.post("/api/status/view", (req, res) => {
  const { id } = req.body;
  const status = statuses.find(s => s.id === id);
  if (status) {
    if (!status.seenBy.includes("Ali Khan")) {
      status.seenBy.push("Ali Khan");
      status.viewsCount += 1;
    }
    res.json({ success: true, status });
  } else {
    res.status(404).json({ error: "Status not found." });
  }
});

app.post("/api/status/react", (req, res) => {
  const { id, emoji, replyText } = req.body;
  const status = statuses.find(s => s.id === id);
  if (status) {
    if (emoji) {
      status.reactions[emoji] = (status.reactions[emoji] || 0) + 1;
    }
    if (replyText) {
      status.replies.push({
        author: "Ali Khan",
        text: replyText,
        time: "Just now"
      });
    }
    res.json({ success: true, status });
  } else {
    res.status(404).json({ error: "Status not found." });
  }
});

app.post("/api/status/mute", (req, res) => {
  const { id } = req.body;
  const status = statuses.find(s => s.id === id);
  if (status) {
    status.isMuted = !status.isMuted;
    res.json({ success: true, status });
  } else {
    res.status(404).json({ error: "Status reference not found." });
  }
});

app.post("/api/status/archive", (req, res) => {
  const { id } = req.body;
  const status = statuses.find(s => s.id === id);
  if (status) {
    status.isArchived = !status.isArchived;
    res.json({ success: true, status });
  } else {
    res.status(404).json({ error: "Status not found." });
  }
});

// --- CHANNELS CONTROLLERS ---
app.get("/api/channels", (req, res) => {
  res.json({ channels });
});

app.post("/api/channels", (req, res) => {
  const { name, description, isPrivate } = req.body;
  if (!name) {
    res.status(400).json({ error: "Channel name is required." });
    return;
  }
  const newChannel = {
    id: `chan_${Date.now()}`,
    name,
    description: description || "Secured messaging channel.",
    followers: 1,
    isVerified: false,
    isPrivate: !!isPrivate,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    isFollowing: true,
    isTrending: false,
    posts: []
  };
  channels.unshift(newChannel);
  res.status(201).json({ success: true, channel: newChannel });
});

app.post("/api/channels/follow", (req, res) => {
  const { id } = req.body;
  const channel = channels.find(c => c.id === id);
  if (channel) {
    channel.isFollowing = !channel.isFollowing;
    channel.followers += channel.isFollowing ? 1 : -1;
    res.json({ success: true, channel });
  } else {
    res.status(404).json({ error: "Channel not found." });
  }
});

app.post("/api/channels/posts", (req, res) => {
  const { channelId, content, type, pollOptions, mediaUrl } = req.body;
  const channel = channels.find(c => c.id === channelId);
  if (!channel) {
    res.status(404).json({ error: "Channel target not found." });
    return;
  }

  let poll = null;
  if (type === "poll" && pollOptions && pollOptions.length > 0) {
    poll = {
      question: content,
      options: pollOptions.map((opt: string) => ({ text: opt, votes: 0 })),
      totalVotes: 0
    };
  }

  const newPost = {
    id: `post_c_${Date.now()}`,
    author: channel.name,
    avatar: channel.avatar,
    time: "Just now",
    content,
    type: type || "text",
    mediaUrl: mediaUrl || null,
    poll,
    comments: []
  };

  channel.posts.unshift(newPost);
  res.status(201).json({ success: true, post: newPost });
});

app.post("/api/channels/posts/vote", (req, res) => {
  const { channelId, postId, optionIdx } = req.body;
  const channel = channels.find(c => c.id === channelId);
  if (!channel) {
    res.status(404).json({ error: "Channel not found." });
    return;
  }
  const post = channel.posts.find(p => p.id === postId);
  if (post && post.poll && post.poll.options[optionIdx]) {
    post.poll.options[optionIdx].votes += 1;
    post.poll.totalVotes += 1;
    res.json({ success: true, post });
  } else {
    res.status(404).json({ error: "Post or poll options invalid." });
  }
});

app.post("/api/channels/posts/comment", (req, res) => {
  const { channelId, postId, commentText } = req.body;
  const channel = channels.find(c => c.id === channelId);
  if (!channel) {
    res.status(404).json({ error: "Channel not found." });
    return;
  }
  const post = channel.posts.find(p => p.id === postId);
  if (post) {
    const comment = {
      author: "Ali Khan (Me)",
      text: commentText,
      time: "Just now"
    };
    post.comments.push(comment);
    res.json({ success: true, post });
  } else {
    res.status(404).json({ error: "Post not found." });
  }
});

// --- BROADCASTS CONTROLLERS ---
app.get("/api/broadcasts", (req, res) => {
  res.json({ broadcasts });
});

app.post("/api/broadcasts", (req, res) => {
  const { name, recipients } = req.body;
  if (!name) {
    res.status(400).json({ error: "Broadcast name required." });
    return;
  }
  const newBroadcast = {
    id: `broad_${Date.now()}`,
    name,
    recipientsCount: recipients ? recipients.length : 0,
    recipients: recipients || [],
    totalDelivered: 0,
    deliveryRate: "100%",
    lastSentMessage: "Broadcast list established.",
    lastSentTime: "Just now",
    deliveryStatus: "delivered"
  };
  broadcasts.push(newBroadcast);
  res.status(201).json({ success: true, broadcast: newBroadcast });
});

app.post("/api/broadcasts/send", (req, res) => {
  const { id, message } = req.body;
  const broad = broadcasts.find(b => b.id === id);
  if (broad) {
    broad.lastSentMessage = message;
    broad.lastSentTime = "Just now";
    broad.totalDelivered += broad.recipientsCount;
    broad.deliveryStatus = "delivered";
    res.json({ success: true, broadcast: broad });
  } else {
    res.status(404).json({ error: "Broadcast list not found." });
  }
});

app.post("/api/broadcasts/members/update", (req, res) => {
  const { id, recipients } = req.body;
  const broad = broadcasts.find(b => b.id === id);
  if (broad) {
    broad.recipients = recipients || [];
    broad.recipientsCount = broad.recipients.length;
    res.json({ success: true, broadcast: broad });
  } else {
    res.status(404).json({ error: "Broadcast list not found." });
  }
});

// --- QR PROFILE CONTROLLERS ---
app.get("/api/qr", (req, res) => {
  res.json(qrProfiles);
});

app.post("/api/qr/verify-scan", (req, res) => {
  const { qrData } = req.body;
  if (!qrData) {
    res.status(400).json({ error: "QR Data is required for validation scanner handshake." });
    return;
  }

  let resultMsg = "Scanned successfully";
  if (qrData.includes("user/")) {
    resultMsg = "Secured user profile fingerprint shared and contacts synced.";
  } else if (qrData.includes("group/")) {
    resultMsg = "Group channel invitation verified and joined.";
  } else if (qrData.includes("circle/")) {
    resultMsg = "Secure Community Family Vault successfully synchronized.";
  }

  const newScan = {
    id: `scan_${Date.now()}`,
    data: qrData,
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    result: resultMsg
  };

  qrProfiles.scannedHistory.unshift(newScan);
  res.json({ success: true, result: resultMsg, scanRecord: newScan });
});

// --- SECURE FILES CONTROLLERS ---
app.get("/api/files", (req, res) => {
  res.json({ files: secureFiles });
});

app.post("/api/files/upload", (req, res) => {
  const { name, type, size, category } = req.body;
  if (!name || !type) {
    res.status(400).json({ error: "File name and type are required." });
    return;
  }
  const chars = "0123456789abcdef";
  const checksum = "sha256:" + Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

  const newFile = {
    id: `file_${Date.now()}`,
    name,
    type,
    size: size || "1.5 MB",
    timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
    category: category || "Documents",
    checksum,
    encryption: "AES-256-GCM"
  };

  secureFiles.unshift(newFile);
  res.status(201).json({ success: true, file: newFile });
});

// --- DOWNLOAD MANAGER CONTROLLERS ---
app.get("/api/downloads", (req, res) => {
  res.json({ downloads: downloadsQueue });
});

app.post("/api/downloads", (req, res) => {
  const { name, size } = req.body;
  if (!name) {
    res.status(400).json({ error: "Download file name required." });
    return;
  }
  const newDl = {
    id: `dl_${Date.now()}`,
    name,
    size: size || "12.4 MB",
    progress: 0,
    status: "downloading",
    speed: "1.2 MB/s",
    eta: "10s"
  };
  downloadsQueue.unshift(newDl);
  res.status(201).json({ success: true, download: newDl });
});

app.post("/api/downloads/action", (req, res) => {
  const { id, action } = req.body; // "pause", "resume", "cancel", "retry", "tick"
  const dl = downloadsQueue.find(d => d.id === id);
  if (!dl) {
    res.status(404).json({ error: "Download record not found." });
    return;
  }

  if (action === "pause") {
    dl.status = "paused";
    dl.speed = "0 KB/s";
    dl.eta = "--";
  } else if (action === "resume") {
    dl.status = "downloading";
    dl.speed = "3.1 MB/s";
    dl.eta = "Calculating...";
  } else if (action === "cancel") {
    downloadsQueue = downloadsQueue.filter(d => d.id !== id);
  } else if (action === "retry") {
    dl.status = "downloading";
    dl.progress = 0;
    dl.speed = "1.5 MB/s";
    dl.eta = "Connecting...";
  } else if (action === "tick") {
    if (dl.status === "downloading" && dl.progress < 100) {
      dl.progress = Math.min(dl.progress + 15, 100);
      if (dl.progress === 100) {
        dl.status = "completed";
        dl.speed = "--";
        dl.eta = "0s";
      }
    }
  }

  res.json({ success: true, download: dl, downloads: downloadsQueue });
});

// --- CRYPTOGRAPHIC GLOBAL SEARCH ---
app.get("/api/search/global", (req, res) => {
  const { query, filter, sortBy } = req.query;
  const q = String(query || "").toLowerCase();
  const activeFilter = String(filter || "all").toLowerCase();
  const sort = String(sortBy || "relevance").toLowerCase();

  if (!q) {
    res.json({ results: [] });
    return;
  }

  let results: any[] = [];

  // 1. Users & Contacts
  const usersList = [
    { type: "user", title: "Ali Khan (Me)", description: "Secure Enclave Owner • SHA-256 Verified ID", date: "2026-06-26T12:00:00Z", relevance: 5 },
    { type: "user", title: "Officer James", description: "Security Gate Guard • Public Key: dh_gatekeeper", date: "2026-06-25T14:30:00Z", relevance: 4 },
    { type: "user", title: "Ayesha (SysAdmin)", description: "Network Operations Controller", date: "2026-06-26T08:15:00Z", relevance: 4 },
    { type: "user", title: "Doctor Sarah", description: "Emergency Medical Officer", date: "2026-06-24T18:45:00Z", relevance: 3 },
    { type: "user", title: "Mom", description: "Primary Contact Family Enclave", date: "2026-06-26T10:00:00Z", relevance: 5 }
  ];

  // 2. Chat rooms & Groups
  const chatsList = [
    { type: "chat", title: "Family Vault", description: "Encrypted Circle Chat Room • 4 Members", date: "2026-06-26T09:12:00Z", relevance: 5 },
    { type: "chat", title: "Emergency Broadcast Link", description: "Tactical Response dispatch point", date: "2026-06-26T08:30:00Z", relevance: 4 },
    { type: "chat", title: "Operator Live Feed", description: "Technical diagnostics stream with Ayesha", date: "2026-06-25T21:00:00Z", relevance: 3 }
  ];

  // 3. Messages & AI Chats
  const messagesList = [
    { type: "message", title: "Decrypted: Rendezvous details", description: "Message body: 'Decrypted block verified. Rendezvous details attached.'", date: "2026-06-26T11:05:00Z", relevance: 4 },
    { type: "message", title: "Emergency SOS Alert Dispatch", description: "SOS broadcast: 'Emergency beacons activated and tested.'", date: "2026-06-26T08:32:00Z", relevance: 5 },
    { type: "message", title: "AI Assistant Summary Guidance", description: "Cognitive Chat reply: 'I have evaluated your encryption keys and verified 100% security alignment.'", date: "2026-06-26T10:14:00Z", relevance: 4 }
  ];

  // Compile datasets to filter
  const allChannels = channels.map(c => ({
    type: "channel",
    title: c.name,
    description: c.description,
    date: new Date(Date.now() - 3600000 * 5).toISOString(),
    relevance: c.followers > 1000 ? 5 : 3,
    id: c.id
  }));

  const allFiles = secureFiles.map(f => ({
    type: "file",
    title: f.name,
    description: `${f.category} (${f.size}) • ${f.encryption} • Checksum: ${f.checksum.slice(0, 14)}...`,
    date: new Date(f.timestamp.replace(" ", "T") + "Z").toISOString(),
    relevance: f.name.toLowerCase().includes("report") || f.name.toLowerCase().includes("key") ? 5 : 3,
    id: f.id
  }));

  const allStatuses = statuses.map(s => ({
    type: "status",
    title: `${s.user}'s Ephemeral Status`,
    description: s.content,
    date: new Date(Date.now() - 3600000 * 2).toISOString(),
    relevance: s.viewsCount > 10 ? 4 : 2,
    id: s.id
  }));

  // Match items based on query
  const checkMatch = (item: any) => {
    return item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
  };

  const matchedUsers = usersList.filter(checkMatch);
  const matchedChats = chatsList.filter(checkMatch);
  const matchedMessages = messagesList.filter(checkMatch);
  const matchedChannels = allChannels.filter(checkMatch);
  const matchedFiles = allFiles.filter(checkMatch);
  const matchedStatuses = allStatuses.filter(checkMatch);

  // Combine datasets based on category filter
  if (activeFilter === "all") {
    results = [...matchedUsers, ...matchedChats, ...matchedMessages, ...matchedChannels, ...matchedFiles, ...matchedStatuses];
  } else if (activeFilter === "users") {
    results = matchedUsers;
  } else if (activeFilter === "chats" || activeFilter === "groups") {
    results = matchedChats;
  } else if (activeFilter === "messages" || activeFilter === "ai") {
    results = matchedMessages;
  } else if (activeFilter === "channels") {
    results = matchedChannels;
  } else if (activeFilter === "files") {
    results = matchedFiles;
  } else if (activeFilter === "status") {
    results = matchedStatuses;
  }

  // Handle server-side sorting algorithms
  if (sort === "relevance") {
    results.sort((a, b) => (b.relevance || 0) - (a.relevance || 0));
  } else if (sort === "date") {
    results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  } else if (sort === "alphabetical") {
    results.sort((a, b) => a.title.localeCompare(b.title));
  }

  res.json({ results });
});

// Set up server-side routing for Vite in development and serving static build in production

// Set up server-side routing for Vite in development and serving static build in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Safe Home Chat] Server running on http://localhost:${PORT}`);
  });
}

startServer();
