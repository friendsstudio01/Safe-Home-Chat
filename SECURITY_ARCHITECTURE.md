# 🛡️ Security Architecture & Cryptography Specifications

Safe Home Chat is designed to replicate enterprise-level security protocols. This document details the architectural decisions, cryptographic models, and threat-response mechanisms implemented in the system.

---

## 🔑 Cryptographic Models

The platform simulates standard industry cryptography algorithms to ensure complete E2E communication confidentiality:

```text
       [Alice]                                                        [Bob]
          │                                                             │
   (Curve25519)                                                  (Curve25519)
   KeyPair Alice                                                 KeyPair Bob
          │                                                             │
          ├───► Send Public Key Fingerprint (Alice) ────────────────────►│
          │◄─── Send Public Key Fingerprint (Bob) ◄─────────────────────┤
          │                                                             │
     [Derive ECDH]                                                 [Derive ECDH]
     Shared Secret                                                 Shared Secret
          │                                                             │
          ▼                                                             ▼
   [AES-256-GCM Key]                                             [AES-256-GCM Key]
          │                                                             │
    Encrypt Message ───► CipherText + IV + Tag ────────────────► Decrypt Message
```

### 1. Elliptic-Curve Diffie-Hellman (ECDH - Curve25519)
- Used during chat initialization to establish an encrypted handshake.
- Unique **E2E fingerprinted keys** (e.g., `9F:A3:8C:72:D1:B4:E0:F9:5C:3A:4E:2D:10:92:F3:E4`) are displayed inside the conversation helper sidebar.
- Users can manually rotate these keys, generating entirely new cryptographic public fingerprints.

### 2. Symmetric File Encryption (AES-GCM-256 & ChaCha20-Poly1305)
- Every media attachment uploaded to E2E conversations is encrypted with AES-256-GCM.
- Backup files and offline voice memos utilize ChaCha20-Poly1305, generating a SHA-256 checksum (e.g., `sha256:d8c5f932e6...`) to guarantee block integrity.

---

## 🔒 Security State Matrix (`SecurityState`)

The application's real-time security integrity is represented by a robust status matrix:

| Security Parameter | Role & Protocol | Interactive Control View |
| :--- | :--- | :--- |
| **End-to-End Encryption** | Activates Curve25519 handshakes and ciphertext envelopes on the wire. | Security Dashboard |
| **Two-Factor Auth (2FA)** | Enforces biometric/pin challenges during critical configuration changes. | Security Dashboard |
| **Login Alerts** | Directs system notifications on unrecognized IP or browser logins. | Security Dashboard |
| **Device Protection** | Locks down the local viewport if the device remains idle. | Pin Lock Pad |
| **Secure Backup** | Packs database tables into encrypted ZIP bundles containing SHA-256 verification tags. | Security Backup Center |

---

## 🚨 Active Threat Response & Self-Destruct

Safe Home Chat incorporates high-alert protocols for severe risk scenarios:

### 1. The Panic Center (`EmergencyCenterView.tsx`)
- In physical danger scenarios, triggering the **SOS Distress Button** starts a 5-second countdown accompanied by warning alerts.
- On countdown completion:
  - System logs compile a threat dossier.
  - Generates simulated coordinates (latitude/longitude) and dispatches them to designated emergency contacts.
  - Option to execute a **Local Self-Destruct Wipe**, clearing all memory states, conversation cache, and session cookies.

### 2. Stealth Presence Mode (`PrivacyCenterView.tsx`)
- Setting Stealth Mode activates a lockdown on presence metadata:
  - Hides your active/online indicator on workspace channels.
  - Masks your signature from public bulletins.
  - Removes your device from open registration scans.

### 3. Biometric PIN Pad Lockout (`PinLockView.tsx`)
- If system triggers simulate a device breach or if the screen sleeps, the screen is instantly covered by a security overlay.
- Complete terminal lockout until the user inputs their correct 4-digit security PIN.
