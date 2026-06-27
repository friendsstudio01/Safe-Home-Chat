# 💻 Developer Integration & Contribution Guide

This guide is intended for engineers contributing to the Safe Home Chat project. It details development practices, code standards, backend configurations, and testing strategies.

---

## 🛠️ Tech Stack Core

- **Backend**: Node.js (v18+) & Express
- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS & Lucide Icons
- **Motion/Animations**: `motion` (imported from `motion/react`)
- **Build System**: `esbuild` for CJS backend compilation & Vite for assets packaging

---

## 🚀 Setting Up the Secrets Key Configuration

Safe Home Chat incorporates the Gemini AI SDK for advanced linguistic features, writing helpers, and voice synthesis. 

Ensure your `.env` contains the required keys:

```bash
# Copy template env
cp .env.example .env
```

Define your variable inside the Secrets Panel in the AI Studio environment or `.env`:
```env
GEMINI_API_KEY="AIzaSyYourSecretKeyHere"
```

*Note: In code, access the key strictly server-side using `process.env.GEMINI_API_KEY`. Never expose keys to client bundles using `VITE_` prefixing.*

---

## 📦 Bundling and Compiling Guidelines

The project uses a specialized full-stack compilation script inside `package.json` to handle strict ES module import parameters smoothly on Node.

### Running Build:
```bash
npm run build
```

This commands executes:
1. `vite build`: Packages frontend React components into static production assets stored in `dist/`.
2. `esbuild server.ts --bundle ...`: Bundles the backend TS Express file, mapping internal imports into a self-contained, high-performance CommonJS file at `dist/server.cjs`.

### Running Lint:
```bash
npm run lint
```
Runs `tsc --noEmit` to verify type safety across all React components, hooks, and routing variables.

---

## 🎨 Design System & Animation Guidelines

To maintain visual cohesion, adhere to these styling principles:

1. **Color Palette**:
   - Primary: Deep Midnight (`bg-cyber-black`, `#08090c`)
   - Surface: Cyber Dark Slate (`bg-cyber-dark`, `#0e1014`)
   - Accent Neon: Cyber Blue (`text-cyber-blue`, `#00f0ff`)
   - Alert Red: Crimson Glow (`text-cyber-red`, `#ff3b30`)
   - Success Green: Neon Mint (`text-cyber-green`, `#00ff9d`)

2. **Typography**:
   - Display headings: Extra-Bold tracking-wide, paired with gradients.
   - Systems stats and logs: JetBrains Mono (`font-mono`) to highlight technical precision.

3. **Fluid Transitions**:
   - Use `motion` for screen entry animations. Smoothly transition states with subtle opacity fades (`initial={{ opacity: 0 }}` and `animate={{ opacity: 1 }}`).
   - Maintain mobile frame bounds inside the centered responsive simulator.
