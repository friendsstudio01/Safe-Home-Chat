import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Shield, Home, Lock } from "lucide-react";

interface SplashViewProps {
  onComplete: () => void;
}

export default function SplashView({ onComplete }: SplashViewProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500); // Small pause at 100%
          return 100;
        }
        return prev + 2.5; // Load in ~4 seconds
      });
    }, 100);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div id="splash_screen" className="flex flex-col items-center justify-between min-h-[700px] w-full max-w-md mx-auto bg-cyber-black text-gray-200 p-8 relative overflow-hidden font-sans select-none rounded-[40px] border-8 border-white/5 shadow-2xl">
      {/* Glow Effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-cyber-blue/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-cyber-green/5 rounded-full blur-3xl" />

      {/* Top Margin/Bar Space */}
      <div className="w-full flex justify-between items-center text-xs text-gray-500 px-2 font-mono">
        <span>9:41</span>
        <div className="flex gap-1.5 items-center">
          <span className="w-3.5 h-2 bg-white/10 rounded-xs" />
          <span className="text-[10px] text-cyber-blue font-bold tracking-wider">E2E SECURE</span>
        </div>
      </div>

      {/* Center Logo */}
      <div className="flex-1 flex flex-col items-center justify-center py-10 z-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="relative w-44 h-44 flex items-center justify-center mb-8"
        >
          {/* Outer Glowing Hexagon / Shield Frame */}
          <div className="absolute inset-0 bg-gradient-to-tr from-cyber-blue to-cyber-green rounded-[35%] opacity-20 blur-xl animate-pulse" />
          
          {/* Animated rings */}
          <div className="absolute inset-0 rounded-full border border-dashed border-cyber-blue/30 animate-spin" style={{ animationDuration: "25s" }} />
          <div className="absolute inset-4 rounded-full border border-dashed border-cyber-green/20 animate-spin" style={{ animationDuration: "15s", animationDirection: "reverse" }} />

          {/* Premium Shield Body */}
          <div className="absolute inset-2 bg-cyber-dark border-2 border-cyber-blue/60 rounded-[30%] flex flex-col items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.3)]">
            <Shield className="w-24 h-24 text-cyber-blue absolute" strokeWidth={1.5} />
            <div className="z-10 relative flex flex-col items-center justify-center mt-2">
              {/* Nested Home */}
              <Home className="w-12 h-12 text-cyber-green" strokeWidth={1.5} />
              {/* Nested Lock inside Home */}
              <div className="bg-cyber-black p-1 rounded-full border border-cyber-blue/40 absolute -bottom-2 right-2 shadow-lg">
                <Lock className="w-4.5 h-4.5 text-cyber-blue" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Brand Name */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-center"
        >
          <h1 className="text-3xl font-extrabold tracking-wider bg-gradient-to-r from-cyber-blue via-white to-cyber-green bg-clip-text text-transparent font-sans">
            SAFE <span className="text-cyber-green font-light">HOME</span> CHAT
          </h1>
          <p className="text-[10px] tracking-[0.4em] text-gray-400 mt-3 font-mono">
            SAFE . PRIVATE . SECURE
          </p>
        </motion.div>
      </div>

      {/* Bottom Loading Bar */}
      <div className="w-full z-10 pb-8 px-4 flex flex-col items-center">
        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden border border-white/10">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeInOut" }}
            className="h-full bg-gradient-to-r from-cyber-blue to-cyber-green shadow-[0_0_8px_rgba(0,240,255,0.5)]"
          />
        </div>
        <span className="text-[9px] font-mono text-gray-500 mt-2 tracking-widest">
          {progress < 100 ? `INITIALIZING ENCRYPTED CORE... ${Math.round(progress)}%` : "SECURE SHELL LOADED"}
        </span>
      </div>
    </div>
  );
}
