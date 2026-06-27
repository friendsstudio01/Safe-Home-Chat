import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, User, MapPin, Users, Bell, ChevronRight, Camera, Globe, Sparkles } from "lucide-react";

interface ProfileSetupProps {
  initialData: { name: string; username: string };
  onComplete: (setupData: any) => void;
}

export default function ProfileSetupView({ initialData, onComplete }: ProfileSetupProps) {
  const [about, setAbout] = useState("Secured with Safe Home Chat client.");
  const [selectedTheme, setSelectedTheme] = useState("Cyber Glow Blue");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  
  // Permission Simulator states
  const [contactsGranted, setContactsGranted] = useState<boolean | null>(null);
  const [locationGranted, setLocationGranted] = useState<boolean | null>(null);

  const handleFinish = () => {
    onComplete({
      about,
      theme: selectedTheme,
      language: selectedLanguage,
      notifications: notificationsEnabled,
      contactsPermission: contactsGranted === true,
      locationPermission: locationGranted === true
    });
  };

  return (
    <div className="flex flex-col h-full w-full bg-cyber-black text-gray-200 p-5 font-sans overflow-y-auto select-none rounded-[40px] border-8 border-white/5 shadow-2xl relative scrollbar-none">
      {/* Glow Effects */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-cyber-blue/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Top Margin/Bar Space */}
      <div className="w-full flex justify-between items-center text-[10px] text-gray-500 font-mono mb-4">
        <span>UTC +04:00</span>
        <span className="text-cyber-green font-bold tracking-widest uppercase">INITIALIZING...</span>
      </div>

      <div className="text-center mb-5 z-10">
        <h2 className="text-base font-extrabold text-white tracking-wide">Secure Profile Setup</h2>
        <p className="text-[10px] font-mono text-gray-500 mt-0.5">ESTABLISH CHANNELS IDENTIFIERS</p>
      </div>

      <div className="flex-1 space-y-4">
        {/* Profile Card Summary */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center space-x-3.5">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
              alt="Profile"
              className="w-12 h-12 rounded-full object-cover border-2 border-cyber-blue"
            />
            <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-cyber-dark border border-cyber-blue text-cyber-blue">
              <Camera className="w-3 h-3" />
            </div>
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-100">{initialData.name}</h3>
            <span className="text-[10px] font-mono text-cyber-blue">{initialData.username}</span>
          </div>
        </div>

        {/* Form elements */}
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">Secure About Description</label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Tell your circles about you..."
              rows={2}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-cyber-blue/40 placeholder-gray-600 resize-none font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">System Theme</label>
              <select
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
                className="w-full bg-cyber-dark border border-white/10 rounded-xl px-2 py-2 text-[10px] text-gray-300 focus:outline-none focus:border-cyber-blue/40"
              >
                <option>Cyber Glow Blue</option>
                <option>Stealth Carbon Black</option>
                <option>Sovereign Red</option>
                <option>Emerald Secure Green</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">Circle Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full bg-cyber-dark border border-white/10 rounded-xl px-2 py-2 text-[10px] text-gray-300 focus:outline-none focus:border-cyber-blue/40"
              >
                <option>English</option>
                <option>Arabic</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>
          </div>
        </div>

        {/* Security Permissions and Toggles Segment */}
        <div className="space-y-2 pt-2">
          <span className="text-[9px] font-mono uppercase tracking-wider text-gray-500 pl-1">OPERATIVE PRIVILEGES</span>
          
          <div className="rounded-2xl bg-white/5 border border-white/10 p-2 divide-y divide-white/5">
            {/* Notification signals toggle */}
            <div className="flex items-center justify-between p-2.5">
              <div className="flex items-center space-x-2.5">
                <Bell className="w-4 h-4 text-cyber-blue" />
                <span className="text-xs font-semibold">Enable Safe Push Notifications</span>
              </div>
              <button
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                  notificationsEnabled ? "bg-cyber-blue" : "bg-white/10"
                }`}
              >
                <div className={`w-4.5 h-4.5 rounded-full bg-cyber-black border border-white/10 transform transition-transform ${
                  notificationsEnabled ? "translate-x-4.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Contacts permission prompt */}
            <div className="flex items-center justify-between p-2.5">
              <div className="flex items-center space-x-2.5">
                <Users className="w-4 h-4 text-cyber-green" />
                <div>
                  <span className="text-xs font-semibold block">Pair Local Contacts</span>
                  <p className="text-[8px] text-gray-500 font-mono">Syncs hashes for secure handshake</p>
                </div>
              </div>
              {contactsGranted === true ? (
                <span className="text-[9px] font-mono text-cyber-green font-bold bg-cyber-green/5 border border-cyber-green/20 px-2.5 py-0.5 rounded-md">
                  GRANTED ✓
                </span>
              ) : (
                <button
                  onClick={() => setContactsGranted(true)}
                  className="text-[9px] font-bold text-cyber-blue border border-cyber-blue/20 bg-cyber-blue/5 hover:bg-cyber-blue/15 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  AUTHORIZE
                </button>
              )}
            </div>

            {/* GPS Location permission prompt */}
            <div className="flex items-center justify-between p-2.5">
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-cyber-red animate-pulse" />
                <div>
                  <span className="text-xs font-semibold block">Active GPS Location Beacon</span>
                  <p className="text-[8px] text-gray-500 font-mono">Enables instant SOS ping coordinates</p>
                </div>
              </div>
              {locationGranted === true ? (
                <span className="text-[9px] font-mono text-cyber-green font-bold bg-cyber-green/5 border border-cyber-green/20 px-2.5 py-0.5 rounded-md">
                  GRANTED ✓
                </span>
              ) : (
                <button
                  onClick={() => setLocationGranted(true)}
                  className="text-[9px] font-bold text-cyber-blue border border-cyber-blue/20 bg-cyber-blue/5 hover:bg-cyber-blue/15 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  AUTHORIZE
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 z-10">
        <button
          onClick={handleFinish}
          className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-extrabold text-xs tracking-wider shadow-[0_0_15px_rgba(0,240,255,0.25)] hover:opacity-90 active:scale-98 transition-all cursor-pointer"
        >
          <span>BUILD SECURE KEYRING</span>
          <ChevronRight className="w-4 h-4 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}
