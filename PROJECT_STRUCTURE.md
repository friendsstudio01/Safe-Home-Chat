# 📁 Project Structure & Module Mapping

This guide provides an exhaustive architectural overview of Safe Home Chat's file structure and the role each module plays in the application ecosystem.

---

## 🏛️ Comprehensive Directory Map

```text
├── assets/                    # Static branding graphics, backgrounds, and illustrations
├── public/                    # Static assets accessible to the browser client directly
├── src/                       # Frontend source directory
│   ├── components/            # Isolated React View Components
│   │   ├── AIHub/             # Specific sub-components for the Intelligent Assistant
│   │   │   ├── AudioController.tsx # Voice controls, speech transcript listeners
│   │   │   ├── PresetPrompts.tsx   # Preset prompt cards library categorizer
│   │   │   └── TranslationDoc.tsx  # Dynamic document formatting options
│   │   ├── AIHubView.tsx      # Core AI Hub View holding speech engines and Gemini inputs
│   │   ├── AdminDashboardView.tsx # System metrics overview and audit logger panel
│   │   ├── AuthView.tsx       # Authentication, identity portal, key signatures
│   │   ├── CallScreen.tsx     # Full-screen active call simulator with audio waveforms
│   │   ├── CallsView.tsx      # Historical VoIP call log view and microphone diagnostic
│   │   ├── ChatRoomView.tsx   # Encryption message thread view with helper side drawers
│   │   ├── CommunitiesView.tsx # Region status circles, regional bulletins, and notices
│   │   ├── DevOpsCenterView.tsx # Diagnostic center for backend server, performance metrics
│   │   ├── EmergencyCenterView.tsx # Physical SOS distress center, coordinate broadcasts
│   │   ├── OnboardingView.tsx # Interactive tutorial carousel
│   │   ├── PinLockView.tsx    # Secure numpad app lockout screen
│   │   ├── PrivacyCenterView.tsx # Stealth visibility controls & self-destruct timers
│   │   ├── ProfileSetupView.tsx # Custom profile metadata initialization
│   │   ├── SchemaSandboxView.tsx # Schema sandboxes, index optimizing advisors
│   │   ├── SecurityDashboardView.tsx # Device managers, backups, and key rotations
│   │   ├── SettingsView.tsx   # Settings index navigation layout
│   │   ├── SplashView.tsx     # Loading progress screen with environment checkouts
│   │   └── WorkspaceHubView.tsx # User statuses, regional notices, and public polls
│   ├── App.tsx                # Base router orchestrator containing the Desktop Tactical Panel
│   ├── data.ts                # Structured initial preset records and conversations
│   ├── index.css              # Main global stylesheet embedding Tailwind CSS imports
│   ├── main.tsx               # Client React mounting entry point
│   ├── types.ts               # Shared TypeScript interface models and Screen state enums
│   └── lib/                   # Utility scripts
├── server.ts                  # express-based API routing endpoint controllers
├── tsconfig.json              # TypeScript compilation specifications
├── vite.config.ts             # Vite asset building guidelines
├── package.json               # Dependencies and build actions manifest
└── .env.example               # Environmental configuration blueprint
```

---

## 🧩 Architectural Module Responsibilities

### 1. The Core Router (`src/App.tsx`)
- Coordinates the primary view route state `screen` and matches current sessions.
- Embeds the **Desktop Tactical Control Panel**, a sidebar dedicated to showcasing critical system operations immediately (SOS dispatch, lockouts, call triggers).
- Renders the responsive simulated mobile frame centered on the page.

### 2. Full-Stack API Gateway (`server.ts`)
- Configures server routing for both local dev proxying (Vite) and production builds (express static file serving).
- Implements lazy initialization of the `@google/genai` Gemini SDK client.
- Exposes structured REST routes for telemetry statistics, audit logging, device revocations, backups, regional statuses, and prompt suggestions.
- Hosts a state-of-the-art Server-Sent Events (SSE) streaming route (`/api/ai/chat/stream`) which outputs real-time character responses, complete with seamless offline mock generators in case keys are missing.

### 3. Isolated Security Views (`src/components/...`)
- **`SecurityDashboardView`**: Displays E2E Curve25519 public fingerprints and counts total dynamic key rotations. Manages backup archives, triggering SHA-256 integrity verifications.
- **`PrivacyCenterView`**: Features self-destruct countdowns, local cache erasers, and Stealth Presence controls.
- **`PinLockView`**: Restricts viewport access on sleep triggers or idle timeouts, unlocking with a verified 4-digit PIN sequence.

### 4. Intelligent AI Assistant (`src/components/AIHubView.tsx`)
- Facilitates the central prompt typing box, featuring automatic styling for code markdowns or system bullet items.
- Incorporates sub-modules for:
  - Document summary and format notes conversions.
  - Multi-language translator with dialect selections.
  - Speech Synthesis (TTS) voice selections.
  - Voice Command (STT) listeners with keyword matching.
