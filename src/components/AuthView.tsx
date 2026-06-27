import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lock, Phone, Mail, ChevronRight, User, ShieldCheck, KeyRound, Globe, AlertTriangle, Check, RefreshCw } from "lucide-react";

interface AuthViewProps {
  onSuccess: (userData: { name: string; username: string }) => void;
}

type AuthMode = "login" | "register" | "otp" | "forgot_password" | "device_verification";

export default function AuthView({ onSuccess }: AuthViewProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [loginMethod, setLoginMethod] = useState<"phone" | "email">("phone");
  
  // Form input fields
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [country, setCountry] = useState("United Arab Emirates");
  const [language, setLanguage] = useState("English");
  const [avatar, setAvatar] = useState("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80");
  
  // Verification options
  const [otpCode, setOtpCode] = useState<string[]>(["", "", "", ""]);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Available cyber avatars to select during registration
  const avatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
  ];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      // Proceed to OTP Verification first
      setMode("otp");
    }, 1000);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName || !username || !email || !phoneNumber || !password) {
      setErrorMsg("All fields are required.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Registration proceeds to device verification or direct OTP
      setMode("otp");
    }, 1200);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (isNaN(Number(val))) return;
    const newOtp = [...otpCode];
    newOtp[index] = val;
    setOtpCode(newOtp);

    // Auto focus next input
    if (val && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    setTimeout(() => {
      setLoading(false);
      // Valid OTP simulates access code 1337 or any 4 digit code
      const codeStr = otpCode.join("");
      if (codeStr === "1337" || codeStr.length === 4) {
        onSuccess({
          name: fullName || "Ali Khan",
          username: username || "@alikhan_secure"
        });
      } else {
        setErrorMsg("Invalid OTP security code. Hint: use 1337.");
      }
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-cyber-black text-gray-200 p-5 font-sans overflow-y-auto select-none rounded-[40px] border-8 border-white/5 shadow-2xl relative scrollbar-none">
      {/* Glow Effects */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-48 h-48 bg-cyber-blue/10 rounded-full blur-2xl pointer-events-none" />
      
      {/* Top Margin/Bar Space */}
      <div className="w-full flex justify-between items-center text-[10px] text-gray-500 font-mono mb-4">
        <span>UTC +04:00</span>
        <div className="flex gap-1.5 items-center">
          <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
          <span className="text-[9px] text-cyber-blue font-bold tracking-wider uppercase">PORT: 3000 Secured</span>
        </div>
      </div>

      {/* Brand Header */}
      <div className="text-center mb-6 z-10">
        <div className="inline-flex p-2.5 rounded-2xl bg-cyber-dark border border-white/10 text-cyber-blue shadow-[0_0_15px_rgba(0,240,255,0.2)] mb-3">
          <Lock className="w-6 h-6 animate-pulse" strokeWidth={2} />
        </div>
        <h1 className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-cyber-blue to-white bg-clip-text text-transparent">
          SAFE HOME CHAT
        </h1>
        <p className="text-[9px] font-mono text-gray-500 tracking-widest mt-1">
          MILITARY-GRADE SECURITY PROTOCOL
        </p>
      </div>

      {/* Error Message banner */}
      {errorMsg && (
        <div className="mb-4 p-3 bg-cyber-red/10 border border-cyber-red/30 rounded-xl flex items-center space-x-2 text-xs text-cyber-red animate-pulse">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span className="font-mono text-[10px]">{errorMsg}</span>
        </div>
      )}

      {/* Animated Screen transition */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {mode === "login" && (
            <motion.div
              key="login-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              {/* Method Switcher */}
              <div className="grid grid-cols-2 p-1 bg-cyber-dark border border-white/5 rounded-xl">
                <button
                  onClick={() => setLoginMethod("phone")}
                  className={`py-2 text-[10px] font-bold tracking-wider rounded-lg transition-all cursor-pointer ${
                    loginMethod === "phone" ? "bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/20" : "text-gray-500"
                  }`}
                >
                  PHONE CHANNELS
                </button>
                <button
                  onClick={() => setLoginMethod("email")}
                  className={`py-2 text-[10px] font-bold tracking-wider rounded-lg transition-all cursor-pointer ${
                    loginMethod === "email" ? "bg-cyber-blue/15 text-cyber-blue border border-cyber-blue/20" : "text-gray-500"
                  }`}
                >
                  EMAIL CHANNELS
                </button>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                {loginMethod === "phone" ? (
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        placeholder="+971 50 123 4567"
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 font-mono placeholder-gray-600"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        placeholder="operator@secure.mesh"
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 font-sans placeholder-gray-600"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">Access Password</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 placeholder-gray-600 font-mono"
                    />
                  </div>
                </div>

                {/* Options: Remember device + Forgot Password */}
                <div className="flex items-center justify-between text-[10px] pl-1 font-sans">
                  <label className="flex items-center space-x-2 cursor-pointer text-gray-400">
                    <input
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(e) => setRememberDevice(e.target.checked)}
                      className="rounded border-white/10 bg-white/5 text-cyber-blue focus:ring-0 focus:ring-offset-0"
                    />
                    <span>Remember Device</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setMode("forgot_password")}
                    className="text-cyber-blue hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-extrabold text-xs tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.25)] hover:opacity-90 active:scale-98 transition-all cursor-pointer"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>AUTHENTICATE CHANNELS</span>
                      <ChevronRight className="w-4 h-4 stroke-[3]" />
                    </>
                  )}
                </button>
              </form>

              {/* Bottom Registration Prompt */}
              <div className="text-center pt-2">
                <span className="text-[10px] text-gray-500">New operator? </span>
                <button
                  onClick={() => setMode("register")}
                  className="text-[10px] font-bold text-cyber-blue hover:underline"
                >
                  Create Secure Credentials
                </button>
              </div>
            </motion.div>
          )}

          {mode === "register" && (
            <motion.div
              key="register-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4 py-2"
            >
              <h2 className="text-xs font-mono font-bold text-cyber-blue tracking-widest pl-1">
                OPERATOR REGISTRATION
              </h2>

              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                {/* Avatar select */}
                <div className="flex flex-col items-center space-y-2 py-1">
                  <span className="text-[9px] font-mono text-gray-500">CHOOSE SYSTEM AVATAR</span>
                  <div className="flex space-x-3">
                    {avatars.map((imgUrl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setAvatar(imgUrl)}
                        className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all ${
                          avatar === imgUrl ? "border-cyber-blue shadow-[0_0_8px_var(--color-cyber-blue)] scale-110" : "border-transparent opacity-60"
                        }`}
                      >
                        <img src={imgUrl} alt="avatar" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ali Khan"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 placeholder-gray-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">Username</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="@alikhan"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 font-mono placeholder-gray-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">Email address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ali@secure.mesh"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 placeholder-gray-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">Phone number</label>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+971 50 123 4567"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 font-mono placeholder-gray-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">Country</label>
                    <div className="relative">
                      <Globe className="w-3.5 h-3.5 text-gray-600 absolute left-2 top-1/2 -translate-y-1/2" />
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full bg-cyber-dark border border-white/10 rounded-lg pl-7 pr-2 py-2 text-[10px] text-gray-300 focus:outline-none focus:border-cyber-blue/40"
                      >
                        <option>United Arab Emirates</option>
                        <option>Saudi Arabia</option>
                        <option>United States</option>
                        <option>United Kingdom</option>
                        <option>Pakistan</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">System Language</label>
                    <div className="relative">
                      <Globe className="w-3.5 h-3.5 text-gray-600 absolute left-2 top-1/2 -translate-y-1/2" />
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-cyber-dark border border-white/10 rounded-lg pl-7 pr-2 py-2 text-[10px] text-gray-300 focus:outline-none focus:border-cyber-blue/40"
                      >
                        <option>English</option>
                        <option>Arabic</option>
                        <option>Spanish</option>
                        <option>French</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">Access Key</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono uppercase tracking-wider text-gray-500">Confirm Key</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-extrabold text-xs tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.25)] hover:opacity-90 active:scale-98 transition-all mt-2 cursor-pointer"
                >
                  {loading ? "INITIALIZING SECURE ACCOUNT..." : "INITIALIZE SAFE PROTOCOL"}
                </button>
              </form>

              <div className="text-center">
                <button
                  onClick={() => setMode("login")}
                  className="text-[10px] text-gray-500 hover:text-cyber-blue hover:underline"
                >
                  Already have access keys? Sign in
                </button>
              </div>
            </motion.div>
          )}

          {mode === "otp" && (
            <motion.div
              key="otp-form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-5 text-center"
            >
              <div className="mx-auto p-3.5 rounded-full bg-cyber-green/10 border border-cyber-green/20 text-cyber-green w-max animate-pulse">
                <ShieldCheck className="w-10 h-10" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-white tracking-wide">Verification Required</h3>
                <p className="text-[11px] text-gray-400 max-w-xs mx-auto leading-relaxed">
                  A dynamic security verification code (OTP) was generated. Enter verification key (use 1337).
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-5">
                {/* 4 Digit OTP Entry Blocks */}
                <div className="flex justify-center space-x-3.5">
                  {otpCode.map((char, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      maxLength={1}
                      value={char}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      className="w-12 h-14 bg-white/5 border-2 border-white/10 rounded-xl text-center text-xl font-bold font-mono text-cyber-blue focus:outline-none focus:border-cyber-blue"
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-extrabold text-xs tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:opacity-90 transition-all cursor-pointer"
                >
                  {loading ? "VERIFYING CRYPTO TOKEN..." : "DECRYPT ACCESS"}
                </button>
              </form>

              <div className="flex flex-col space-y-2">
                <button
                  onClick={() => {
                    setOtpCode(["1", "3", "3", "7"]);
                    setErrorMsg("Token Auto-filled. Submit now!");
                  }}
                  className="text-[10px] text-cyber-green font-mono tracking-wider hover:underline"
                >
                  [⚡ AUTOFILL TOKEN]
                </button>
                <button
                  onClick={() => setMode("login")}
                  className="text-[10px] text-gray-500 hover:text-white"
                >
                  Change login method
                </button>
              </div>
            </motion.div>
          )}

          {mode === "forgot_password" && (
            <motion.div
              key="forgot-password"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              <h2 className="text-xs font-mono font-bold text-cyber-blue tracking-widest pl-1 uppercase">
                Reset Access Credentials
              </h2>
              <p className="text-[11px] text-gray-400 pl-1">
                Enter your registered operator email to transmit secure credentials recovery payloads.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setErrorMsg("Payload sent! Check your secure inbox for reset links.");
                  setMode("login");
                }}
                className="space-y-3.5"
              >
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">Secure Email</label>
                  <input
                    type="email"
                    required
                    placeholder="operator@secure.mesh"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 font-sans"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-cyber-blue text-black font-extrabold text-xs tracking-wider shadow-[0_0_10px_var(--color-cyber-blue)] hover:opacity-90 active:scale-98 transition-all cursor-pointer"
                >
                  TRANSMIT DECRYPTION RECOVERY
                </button>
              </form>

              <div className="text-center">
                <button
                  onClick={() => setMode("login")}
                  className="text-[10px] text-gray-500 hover:text-white hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Safety Policy warning footer */}
      <div className="mt-8 pt-3 border-t border-white/5 text-center text-[9px] text-gray-600 font-mono leading-relaxed">
        🛡️ ENCRYPTED ACCESS PORTAL SECURED BY SHIELD-V3-CYBER CORE. ALL ACTIONS REPLICATE END-TO-END SECURE CHANNELS.
      </div>
    </div>
  );
}
