# 🚀 Deploying Safe Home Chat to Netlify

This guide provides step-by-step instructions for deploying the **Safe Home Chat** frontend to **Netlify**, a high-performance static hosting service.

---

## 📋 Architectural Overview

Because **Safe Home Chat** is built as a full-stack application (Vite SPA + Express backend), there are two primary deployment pathways:

1. **Client-Only (Decompressed Pathway)**: Deploy the static React application (`dist/`) directly to Netlify. The app's core UI, cryptography simulators, security center, and tactical tools will run 100% locally in the browser. *Note: Server-Sent Events (SSE) AI Streaming requires hosting the Express backend separately or utilizing Netlify Serverless Functions.*
2. **Full-Stack Pathway**: Deploy the static frontend to Netlify and host the Node.js Express server on **Google Cloud Run** or **Render**, mapping API requests across.

---

## ⚡ Direct Netlify Deployment (Client-Only / SPA Mode)

### Step 1: Push to GitHub/GitLab
Create a private or public repository and push your project files:
```bash
git init
git add .
git commit -m "feat: complete enterprise polish and deployment prep"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/safe-home-chat.git
git push -u origin main
```

### Step 2: Connect to Netlify
1. Log in to your [Netlify Dashboard](https://app.netlify.com/).
2. Click **Add new site** ──► **Import an existing project**.
3. Choose your Git provider (GitHub, GitLab, or Bitbucket) and authorize Netlify.
4. Select your `safe-home-chat` repository.

### Step 3: Configure Build Settings
Netlify will automatically detect configuration files, but verify these exact parameters:
- **Base directory**: Leave blank (root `/`)
- **Build command**: `npm run build`
- **Publish directory**: `dist`

### Step 4: Add Environment Secrets
If you are deploying client-facing API dependencies, navigate to **Site configuration** ──► **Environment variables** and define them. 
- *Security Warning*: Keep your `GEMINI_API_KEY` hidden server-side. For serverless models, reference the serverless section below.

### Step 5: Deploy!
Click **Deploy site**. Netlify will build the Vite bundles and host them on a CDN. Thanks to our configured `netlify.toml` file, deep-linked React routes will resolve seamlessly with zero 404 errors.

---

## 🛠️ Configuring Netlify Serverless Functions (Optional)

To migrate the full-stack `/api/` endpoints (including the streaming AI and status boards) directly into Netlify's serverless environment, you can adapt your API routes to serverless functions under the `netlify/functions/` directory.

### Quick Setup:
1. Create a directory named `netlify/functions/`.
2. Move your Express routes (such as the SSE streaming loop) into a Netlify Function format using `@netlify/functions` or `serverless-http`.
3. Netlify will host them dynamically on `/.netlify/functions/api`.

---

## 🔒 Post-Deployment Security Audit

After deploying, verify:
- **HTTPS Enforced**: Ensure Netlify's automated SSL/TLS certificates are active.
- **CSP Headers**: Confirm security headers block unauthorized scripts.
- **Biometric Pad Lock**: Test that idle timeouts lock the client screen with a secure PIN.
