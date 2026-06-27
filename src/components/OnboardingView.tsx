import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, BrainCircuit, Users2, KeyRound, ChevronRight, Check } from "lucide-react";

interface OnboardingViewProps {
  onComplete: () => void;
}

interface OnboardingPage {
  title: string;
  subtitle: string;
  description: string;
  icon: React.ReactNode;
  gradient: string;
}

export default function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [currentPage, setCurrentPage] = useState(0);

  const pages: OnboardingPage[] = [
    {
      title: "Secure Conversations",
      subtitle: "MILITARY-GRADE ENCRYPTION",
      description: "Every message, voice note, call, and document is secured with robust end-to-end encryption. Your conversations are completely private.",
      icon: (
        <div className="relative">
          <div className="absolute inset-0 bg-cyber-blue/20 blur-2xl rounded-full" />
          <ShieldCheck className="w-32 h-32 text-cyber-blue relative z-10 animate-pulse" strokeWidth={1.5} />
        </div>
      ),
      gradient: "from-cyber-blue/10 via-transparent to-transparent",
    },
    {
      title: "Tactical AI Assistant",
      subtitle: "ON-DEVICE AI BRAIN",
      description: "Leverage advanced, secure server-side Gemini intelligence to summarize documents, polish code, audit writing, and navigate safety alerts confidently.",
      icon: (
        <div className="relative">
          <div className="absolute inset-0 bg-cyber-green/20 blur-2xl rounded-full" />
          <BrainCircuit className="w-32 h-32 text-cyber-green relative z-10" strokeWidth={1.5} />
        </div>
      ),
      gradient: "from-cyber-green/10 via-transparent to-transparent",
    },
    {
      title: "Family Circles",
      subtitle: "ACTIVE SAFETY PROTOCOLS",
      description: "Create premium private circles, trigger instant SOS emergency broadcasts, transmit real-time location beacons, and keep loved ones safe.",
      icon: (
        <div className="relative">
          <div className="absolute inset-0 bg-cyber-red/20 blur-2xl rounded-full" />
          <Users2 className="w-32 h-32 text-cyber-red relative z-10" strokeWidth={1.5} />
        </div>
      ),
      gradient: "from-cyber-red/10 via-transparent to-transparent",
    },
    {
      title: "Private by Design",
      subtitle: "STEALTH PRIVACY CORES",
      description: "Hide last seen, online indicators, and profile photos. Enable the Secret Privacy Shell to instantly block cached previews and auto-destruct local logs.",
      icon: (
        <div className="relative">
          <div className="absolute inset-0 bg-purple-500/20 blur-2xl rounded-full" />
          <KeyRound className="w-32 h-32 text-purple-400 relative z-10" strokeWidth={1.5} />
        </div>
      ),
      gradient: "from-purple-500/10 via-transparent to-transparent",
    }
  ];

  const handleNext = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className={`flex flex-col justify-between min-h-[700px] h-full w-full max-w-md mx-auto bg-cyber-black text-gray-200 p-6 relative overflow-hidden font-sans select-none rounded-[40px] border-8 border-white/5 shadow-2xl transition-all duration-500 bg-gradient-to-b ${pages[currentPage].gradient}`}>
      
      {/* Top Status Space */}
      <div className="w-full flex justify-between items-center text-xs text-gray-500 px-2 font-mono">
        <span>9:41</span>
        <button 
          onClick={onComplete}
          className="text-xs text-cyber-blue font-bold tracking-widest hover:text-white transition-colors cursor-pointer"
        >
          SKIP
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col items-center space-y-6"
          >
            {/* Visual Icon */}
            <div className="mb-4">
              {pages[currentPage].icon}
            </div>

            {/* Subtitle / Cyber Tag */}
            <span className="text-[10px] tracking-[0.25em] font-mono font-bold text-gray-400 border border-white/10 px-3 py-1 rounded-full bg-white/5">
              {pages[currentPage].subtitle}
            </span>

            {/* Title */}
            <h2 className="text-2xl font-extrabold tracking-wide text-white">
              {pages[currentPage].title}
            </h2>

            {/* Description */}
            <p className="text-xs text-gray-400 leading-relaxed max-w-xs font-sans">
              {pages[currentPage].description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls Area */}
      <div className="w-full space-y-6 pb-6 relative z-10 px-4">
        {/* Page Dots Indicator */}
        <div className="flex justify-center space-x-2.5">
          {pages.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentPage 
                  ? "w-7 bg-cyber-blue shadow-[0_0_8px_var(--color-cyber-blue)]" 
                  : "w-1.5 bg-white/10 hover:bg-white/25"
              }`}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          {/* Back button */}
          {currentPage > 0 ? (
            <button
              onClick={handlePrev}
              className="text-xs font-bold text-gray-500 hover:text-white transition-colors py-2 px-3 cursor-pointer"
            >
              PREVIOUS
            </button>
          ) : (
            <div className="w-16" />
          )}

          {/* Primary Action Button */}
          <button
            onClick={handleNext}
            className="flex items-center space-x-1.5 px-6 py-3 rounded-full bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-extrabold text-xs shadow-[0_0_20px_rgba(0,240,255,0.35)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <span>{currentPage === pages.length - 1 ? "GET STARTED" : "CONTINUE"}</span>
            {currentPage === pages.length - 1 ? (
              <Check className="w-4 h-4 stroke-[3]" />
            ) : (
              <ChevronRight className="w-4 h-4 stroke-[3]" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
