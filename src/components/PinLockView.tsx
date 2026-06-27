import React, { useState } from "react";
import { motion } from "motion/react";
import { Lock, Shield, Fingerprint, Delete } from "lucide-react";

interface PinLockViewProps {
  onUnlock: () => void;
}

export default function PinLockView({ onUnlock }: PinLockViewProps) {
  const [pin, setPin] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const correctPin = "1337";

  const handleKeyPress = (num: string) => {
    if (pin.length >= 4) return;
    setError(false);
    
    const newPin = pin + num;
    setPin(newPin);

    if (newPin.length === 4) {
      if (newPin === correctPin) {
        setTimeout(() => {
          onUnlock();
        }, 300);
      } else {
        setTimeout(() => {
          setError(true);
          setPin(""); // reset on error
        }, 400);
      }
    }
  };

  const handleBackspace = () => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleBiometricBypass = () => {
    // Simulate fingerprint recognition with a neat animation
    onUnlock();
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[700px] w-full max-w-md mx-auto bg-cyber-black text-gray-200 p-6 relative rounded-[40px] border-8 border-white/5 shadow-2xl overflow-hidden font-sans select-none">
      {/* Top Header info */}
      <div className="w-full flex justify-between items-center text-xs text-gray-500 px-2 font-mono">
        <span>9:41</span>
        <div className="flex gap-1 items-center">
          <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
          <span className="text-cyber-green font-bold tracking-wider">VAULT PROTECTED</span>
        </div>
      </div>

      {/* Center Shield Indicator */}
      <div className="flex-1 flex flex-col items-center justify-center my-6 z-10 w-full">
        <motion.div 
          animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="relative w-28 h-28 flex items-center justify-center mb-6"
        >
          {/* Glowing Aura */}
          <div className={`absolute inset-0 rounded-[35%] opacity-15 blur-xl transition-colors duration-300 ${error ? 'bg-cyber-red' : 'bg-cyber-blue'}`} />
          
          <div className={`absolute inset-0 bg-cyber-dark border-2 rounded-[30%] flex items-center justify-center shadow-lg transition-colors duration-300 ${error ? 'border-cyber-red/80 shadow-cyber-red/20' : 'border-cyber-blue/50 shadow-cyber-blue/20'}`}>
            <Shield className={`w-14 h-14 absolute ${error ? 'text-cyber-red' : 'text-cyber-blue'}`} strokeWidth={1.5} />
            <Lock className={`w-6 h-6 z-10 relative ${error ? 'text-cyber-red' : 'text-cyber-green'}`} />
          </div>
        </motion.div>

        <h2 className="text-xl font-bold tracking-wide font-sans mb-2">Enter PIN</h2>
        <p className="text-xs text-gray-400 mb-6 font-mono">
          {error ? (
            <span className="text-cyber-red font-semibold animate-pulse">INVALID PASSCODE. TRY AGAIN.</span>
          ) : (
            <span>SECURE VAULT IS LOCKED (PIN: 1337)</span>
          )}
        </p>

        {/* DOTS */}
        <div className="flex space-x-5 mb-8">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                index < pin.length
                  ? error
                    ? "bg-cyber-red border-cyber-red shadow-[0_0_8px_rgba(255,59,48,0.5)]"
                    : "bg-cyber-green border-cyber-green shadow-[0_0_8px_rgba(0,255,157,0.5)]"
                  : "bg-transparent border-white/15"
              }`}
            />
          ))}
        </div>
      </div>

      {/* KEYPAD */}
      <div className="w-full max-w-xs grid grid-cols-3 gap-y-4 gap-x-6 justify-items-center mb-6 z-10">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
          <button
            key={num}
            onClick={() => handleKeyPress(num)}
            className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xl font-semibold hover:bg-white/10 active:bg-cyber-blue/20 hover:border-cyber-blue/30 transition-all duration-100"
          >
            {num}
          </button>
        ))}

        {/* Column 4: Fingerprint (left), 0 (center), Backspace (right) */}
        <button
          onClick={handleBiometricBypass}
          className="w-16 h-16 rounded-full flex items-center justify-center hover:bg-cyber-green/10 hover:border-cyber-green/20 transition-all duration-100"
          title="Bypass with Fingerprint"
        >
          <Fingerprint className="w-8 h-8 text-cyber-green animate-pulse" />
        </button>

        <button
          onClick={() => handleKeyPress("0")}
          className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xl font-semibold hover:bg-white/10 active:bg-cyber-blue/20 hover:border-cyber-blue/30 transition-all duration-100"
        >
          0
        </button>

        <button
          onClick={handleBackspace}
          className="w-16 h-16 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-cyber-red/10 active:text-cyber-red transition-all duration-100"
          title="Backspace"
        >
          <Delete className="w-6 h-6" />
        </button>
      </div>

      <div className="text-center text-[10px] text-gray-500 font-mono tracking-widest pb-4">
        BIOMETRICS ARMED & SECURED
      </div>
    </div>
  );
}
