# 🛡️ Safe Home Chat

Safe Home Chat is an enterprise-grade, privacy-first, E2E encrypted communication web application. Architected on a full-stack Node.js + Express backend and powered by React 19 + Tailwind CSS + Vite, the platform provides maximum cybersecurity defenses, real-time secure audio/video calling simulators, interactive AI-powered assistants with streaming (SSE) support, physical safety emergency response center, and an administrative control sandbox.

The app's design is styled with a custom high-contrast Cyber-Dark theme utilizing generous negative space, vibrant typography, fluid layouts, and smooth animations using `motion`.

---

## 📖 Table of Contents

- [Project Overview](#-project-overview)
- [Folder Structure](#-folder-structure)
- [Features](#-features)
- [Security Modules](#-security-modules)
- [Installation](#-installation)
- [Development](#-development)
- [Build Commands](#-build-commands)
- [Deployment Guide](#-deployment-guide)
- [Future Expansion](#-future-expansion)
- [License](#-license)

---

## 🌟 Project Overview

Safe Home Chat provides a highly secure communication experience for users who require E2E cryptographically-validated channels, regional status circles, and specialized tactical operations.

Key aspects:
- **E2E Cryptographic Chat**: Fully simulated ECDH + AES-256-GCM secure messaging.
- **AI Hub integration**: Harnesses the `@google/genai` Gemini SDK with Server-Sent Events (SSE) stream responses.
- **SOS Emergency Center**: High-alert distress beacon with coordinates sending, automated contact dispatch, and lock-down state trigger.
- **Admin & DevOps Control Sandbox**: In-depth monitoring panel detailing system metrics, RAM allocation, query performance analyzer, and audit logs.

---

## 📁 Folder Structure

```bash
├── assets/                  # Branding visual items & graphics assets
├── public/                  # Static assets accessible to the browser
├── src/                     # Frontend React application source
│   ├── components/          # Modularized frontend view components
│   │   ├── AIHub/           # Preset prompt catalogs, prompt libraries, voice controllers
│   │   ├── AIHubView.tsx    # Live Gemini-powered AI Assistant Hub view
│   │   ├── AdminDashboardView.tsx # System metrics overview & audit controls view
│   │   ├── AuthView.tsx     # Identity portal authentication view
│   │   ├── CallScreen.tsx   # Simulated Active call connection overlay screen
│   │   ├── CallsView.tsx    # Calls history, and diagnostic sound verification log view
│   │   ├── ChatRoomView.tsx # E2E message timeline with interactive code helpers
│   │   ├── CommunitiesView.tsx # Location status circles & regional notice boards view
│   │   ├── DevOpsCenterView.tsx # Live diagnostic metrics, cache, server controller
│   │   ├── EmergencyCenterView.tsx # Panic button & secure distress center view
│   │   ├── OnboardingView.tsx # Initial guided user tutorials
│   │   ├── PinLockView.tsx  # Dynamic pinpad application screen lockout
│   │   ├── PrivacyCenterView.tsx # Self-destruct counters and stealth mode toggles
│   │   ├── ProfileSetupView.tsx # Initial biometric profile keys initialization
│   │   ├── SchemaSandboxView.tsx # Interactive database schemas, SQL advisors
│   │   ├── SecurityDashboardView.tsx # Device manager, key rotations, backups control
│   │   ├── SettingsView.tsx # Configurations & routing navigation center
│   │   ├── SplashView.tsx   # Animated loading core initializer
│   │   └── WorkspaceHubView.tsx # Broadcast notice boards and status circles
│   ├── App.tsx              # Main orchestrator router container with Tactical Panel
│   ├── data.ts              # Preset structured records, conversations and profiles
│   ├── index.css            # Custom CSS styles, fonts, and Tailwind bindings
│   ├── main.tsx             # Frontend React entry module mount
│   ├── types.ts             # Shared Type definitions, interfaces, and screen enums
│   └── lib/                 # Core framework extensions and utility packages
├── server.ts                # Express Full-Stack server with REST and Gemini SSE endpoints
├── metadata.json            # Application metadata, permissions, and capabilities
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite configuration
├── package.json             # NPM package manifest
└── .env.example             # Configuration variables blueprint
```

*For more in-depth details, check out `PROJECT_STRUCTURE.md`.*

---

## 🚀 Features

1. **Secure Onboarding & Authentication**: Interactive verification sequence compiling user-specific cryptographic key signatures.
2. **E2E Cryptographic Chats**: Fully encrypted texting interface with reply threads, message bookmarking, reaction badges, and support for secure media files.
3. **Calls Simulator**: Audio & video dynamic calls complete with custom call status rings and audio spectrum visualization loops.
4. **AI Hub Assistant**: Interactive chatbot supporting preset prompt catalogs, streaming (SSE) response templates, text Translation, code Reviewing, Document Summarizing, Text-to-Speech (TTS), and Voice searches.
5. **Communities and Workspace Circles**: Region-restricted broadcast forums, interactive status posts, comment sections, and public polls.
6. **Tactical Controls**: Persistent desktop lateral tray allowing immediate simulation of incoming VoIP connections, lockdown events, SOS overrides, and admin control panels.

*For complete descriptions of each feature, check out `FEATURE_LIST.md`.*

---

## 🔒 Security Modules

Safe Home Chat incorporates robust security architecture:
- **Stealth Presence Mode**: Lock down your presence signature on public notice boards and broadcast hubs.
- **Biometric App Lock**: Dynamic 4-digit PIN verification to safeguard your local messaging data.
- **Device Management**: View authenticated hardware devices, inspect active sessions, or execute instant revocation commands on unrecognized sessions.
- **Key Rotation**: Real-time rotating Curve25519 Ephemeral key exchange matching distinct fingerprints.
- **Emergency SOS & Self-Destruct**: Initiates a countdown sequence to wipe local storage or broadcast simulated telemetry coordinates to secure home targets.

*For deep architectural overviews, check out `SECURITY_ARCHITECTURE.md`.*

---

## 🛠️ Installation

Ensure you have [Node.js (v18+)](https://nodejs.org/) installed.

```bash
# Clone the repository
git clone https://github.com/example/safe-home-chat.git
cd safe-home-chat

# Install dependencies
npm install
```

---

## 💻 Development

Start the full-stack development environment:

```bash
# This launches the Express server which proxies Vite middleware
npm run dev
```

The server runs on **http://localhost:3000** automatically.

---

## 📦 Build Commands

Compiles the frontend assets to static assets (`dist/`) and bundles the TypeScript backend server (`server.ts`) into a unified CommonJS file (`dist/server.cjs`) using `esbuild`:

```bash
# Compile and package everything
npm run build
```

Verify type-safety checks:
```bash
# Check TypeScript constraints
npm run lint
```

---

## 🌐 Deployment Guide

### Cloud Run Deployment

Safe Home Chat is packaged for effortless deployment to **Google Cloud Run**:

1. **Ensure environment variables are configured**:
   - `GEMINI_API_KEY`: Required for live Gemini responses. Configure via your server secrets environment.
   - `NODE_ENV`: Set to `production` in your container settings.

2. **Run build**:
   - Ensure the build command `npm run build` compiles frontend assets and backend files.

3. **Start the Production Server**:
   - The platform will run `npm run start`, executing the unified `dist/server.cjs` backend.

---

## 🔮 Future Expansion

- **Offline Symmetric Mesh Networking**: P2P local Bluetooth/Wi-Fi chat synchronization in GPS-denied environments.
- **Cryptographic File Signatures**: Verify source file checksums locally within the chat window prior to downloading.
- **Hardware Token Integration**: Support for Yubikey or physical smartcard token authorization.

---

## 📄 License

This project is licensed under the **MIT License** - see the placeholder below for details.

```text
MIT License

Copyright (c) 2026 Safe Home Chat.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```
