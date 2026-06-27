import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShieldAlert, MapPin, Phone, AlertTriangle, HeartPulse, Send, 
  MessageSquare, X, ChevronLeft, Navigation, Plus, Trash2, Edit2, 
  Check, User, Users, Flame, Truck, UserPlus
} from "lucide-react";

interface EmergencyCenterViewProps {
  onBack: () => void;
}

interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
}

export default function EmergencyCenterView({ onBack }: EmergencyCenterViewProps) {
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [sosStage, setSosStage] = useState<"idle" | "countdown" | "active">("idle");
  const [countdown, setCountdown] = useState<number>(5);
  const [logs, setLogs] = useState<string[]>([]);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Editable Emergency Contacts list state
  const [contacts, setContacts] = useState<EmergencyContact[]>([
    { id: "1", name: "Ali Khan", relationship: "Brother / Friend", phone: "+971 50 123 4567" },
    { id: "2", name: "Sarah Khan", relationship: "Sister", phone: "+971 50 765 4321" },
    { id: "3", name: "Aisha Khan", relationship: "Mother", phone: "+971 50 999 8888" }
  ]);
  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactRelation, setNewContactRelation] = useState("");
  const [showAddContactForm, setShowAddContactForm] = useState(false);

  // Editable Medical Profile state
  const [isEditingMedical, setIsEditingMedical] = useState(false);
  const [medicalProfile, setMedicalProfile] = useState({
    bloodGroup: "O-Positive",
    allergies: "Penicillin, Peanuts",
    medications: "None",
    conditions: "None (Fully Fit)"
  });

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (sosStage === "countdown") {
      if (countdown > 0) {
        timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      } else {
        setSosStage("active");
        setSosActive(true);
        addLog("🚨 SOS BROADCAST PROTOCOL ACTIVATED!");
        addLog("🛰️ Establishing secure military-grade satellite uplink...");
        addLog("📍 Sharing live high-accuracy location telemetry.");
        addLog(`💬 Distributing pre-encrypted Emergency SMS alerts to ${contacts.length} contacts.`);
        addLog("🔔 Emergency notification broadcasted to 'Family Circle' & local response nodes.");
      }
    }
    return () => clearTimeout(timer);
  }, [countdown, sosStage, contacts]);

  // Handle live GPS simulation log updates during SOS
  useEffect(() => {
    let logInterval: NodeJS.Timeout;
    if (sosStage === "active") {
      logInterval = setInterval(() => {
        const coords = [
          `25.2048° N, 55.2708° E (Accuracy: ±3m)`,
          `25.2049° N, 55.2711° E (Accuracy: ±2.5m)`,
          `25.2052° N, 55.2714° E (Accuracy: ±2m)`,
        ];
        const randomCoord = coords[Math.floor(Math.random() * coords.length)];
        addLog(`📍 Telemetry Update: Location locked at ${randomCoord}`);
      }, 5000);
    }
    return () => clearInterval(logInterval);
  }, [sosStage]);

  const addLog = (msg: string) => {
    setLogs((prev) => [msg, ...prev]);
  };

  const handleSosPress = () => {
    if (sosStage === "idle") {
      setSosStage("countdown");
      setCountdown(5);
    }
  };

  const cancelSos = () => {
    setSosStage("idle");
    setSosActive(false);
    setCountdown(5);
    setLogs([]);
  };

  const triggerQuickAction = (action: string) => {
    setActionMessage(`Simulated Action Triggered: ${action}`);
    setTimeout(() => setActionMessage(null), 3000);
  };

  // Add Contact logic
  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) return;
    
    const newContact: EmergencyContact = {
      id: `contact_${Date.now()}`,
      name: newContactName.trim(),
      phone: newContactPhone.trim(),
      relationship: newContactRelation.trim() || "Contact"
    };

    setContacts(prev => [...prev, newContact]);
    setNewContactName("");
    setNewContactPhone("");
    setNewContactRelation("");
    setShowAddContactForm(false);
    triggerQuickAction(`Added Emergency Contact: ${newContact.name}`);
  };

  // Delete Contact logic
  const handleDeleteContact = (id: string) => {
    const target = contacts.find(c => c.id === id);
    setContacts(prev => prev.filter(c => c.id !== id));
    if (target) {
      triggerQuickAction(`Removed Emergency Contact: ${target.name}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200 font-sans">
      {/* Header */}
      <div className="flex items-center px-4 py-4 border-b border-white/5 bg-cyber-dark">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold ml-2">Emergency Center</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 relative scrollbar-thin">
        <AnimatePresence>
          {actionMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-2 left-4 right-4 z-50 p-3.5 bg-cyber-dark border border-cyber-blue rounded-xl flex items-center space-x-2.5 shadow-[0_0_20px_rgba(0,240,255,0.25)]"
            >
              <AlertTriangle className="w-5 h-5 text-cyber-blue animate-pulse shrink-0" />
              <span className="text-xs font-semibold text-white">{actionMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {sosStage === "idle" && (
          <div className="flex flex-col items-center justify-center py-4">
            {/* Glowing SOS Pulse Circle Button */}
            <button
              onClick={handleSosPress}
              className="relative w-44 h-44 rounded-full flex flex-col items-center justify-center bg-gradient-to-tr from-cyber-red to-rose-500 shadow-[0_0_40px_rgba(255,0,93,0.35)] hover:shadow-[0_0_55px_rgba(255,0,93,0.55)] hover:scale-105 transition-all active:scale-95 duration-300 cursor-pointer select-none group border-4 border-cyber-red/30"
            >
              {/* Pulse rings */}
              <div className="absolute -inset-4 rounded-full border border-cyber-red/20 animate-ping" />
              <div className="absolute -inset-8 rounded-full border border-cyber-red/10 animate-ping" style={{ animationDelay: "0.5s" }} />

              <ShieldAlert className="w-12 h-12 text-white mb-1.5 group-hover:scale-110 transition-transform" strokeWidth={1.5} />
              <span className="text-4xl font-extrabold tracking-widest text-white font-sans drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">SOS</span>
              <span className="text-[9px] font-bold tracking-widest text-red-200 mt-1 uppercase font-mono">HOLD TO LAUNCH</span>
            </button>
          </div>
        )}

        {/* SOS Countdown Overlay */}
        {sosStage === "countdown" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-6 bg-cyber-red/5 border border-cyber-red/20 rounded-3xl p-5 text-center shadow-lg"
          >
            <AlertTriangle className="w-10 h-10 text-cyber-red mb-3 animate-bounce" />
            <h3 className="text-md font-bold text-cyber-red tracking-wide">INITIATING SOS BROADCAST</h3>
            <p className="text-xs text-gray-400 mt-1.5 max-w-xs leading-relaxed">
              Safe Home Chat will notify emergency response nodes, dispatch medical files, and share real-time location telemetry in:
            </p>
            
            <div className="text-6xl font-extrabold font-mono my-4 text-cyber-red animate-pulse">{countdown}</div>
            
            <button
              onClick={cancelSos}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-200 font-semibold border border-white/10 transition-all cursor-pointer text-xs"
            >
              <X className="w-4 h-4" />
              <span>CANCEL BROADCAST</span>
            </button>
          </motion.div>
        )}

        {/* Active Emergency SOS Monitor */}
        {sosStage === "active" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-cyber-red/5 border border-cyber-red/20 rounded-3xl p-5 space-y-4 shadow-xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-cyber-red animate-pulse" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <span className="w-3 h-3 rounded-full bg-cyber-red animate-ping" />
                <h3 className="text-sm font-bold text-cyber-red tracking-wider">SOS BROADCASTING LIVE</h3>
              </div>
              <button
                onClick={cancelSos}
                className="p-1.5 rounded-full bg-cyber-red/10 text-cyber-red hover:bg-cyber-red hover:text-black border border-cyber-red/20 transition-all cursor-pointer"
                title="Deactivate SOS"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated Live Location Map Widget inside SOS */}
            <div className="h-28 rounded-2xl border border-cyber-red/20 overflow-hidden relative bg-cyber-black">
              {/* Radar Sweeper visual */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,0,93,0.15)_0%,transparent_70%)]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border border-cyber-red/20 animate-ping" />
              
              <div className="absolute inset-0 flex flex-col justify-between p-3 z-10">
                <div className="flex items-center space-x-1.5 bg-cyber-black/80 border border-cyber-red/30 px-2 py-1 rounded-md w-max">
                  <Navigation className="w-3.5 h-3.5 text-cyber-red animate-spin" />
                  <span className="text-[9px] font-mono font-bold text-gray-300">GPS BEACON UPLINK ACTIVE</span>
                </div>
                
                <div className="flex items-center space-x-2 text-xs">
                  <MapPin className="w-4 h-4 text-cyber-red animate-bounce" />
                  <span className="font-mono text-[10px] text-gray-300 bg-cyber-dark px-2 py-0.5 rounded-md">
                    25.2048° N, 55.2708° E (Accurate to 2m)
                  </span>
                </div>
              </div>
            </div>

            {/* Tactical Console Logs */}
            <div className="space-y-1.5 pl-1">
              <span className="text-[10px] font-mono text-cyber-red uppercase tracking-widest">Incident Log Console</span>
              <div className="h-28 overflow-y-auto bg-cyber-black rounded-xl p-3 border border-white/5 space-y-2 font-mono text-[10px] text-gray-400 leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
                {logs.map((log, idx) => (
                  <div key={idx} className={log.startsWith("🚨") ? "text-cyber-red font-semibold" : ""}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* 1. Tactical Direct Hotline Dialers */}
        <div className="space-y-2.5">
          <h2 className="text-xs font-mono text-gray-400 tracking-widest uppercase pl-1">Priority Hotlines</h2>
          <div className="grid grid-cols-3 gap-2">
            
            {/* Police Call (999) */}
            <button
              onClick={() => triggerQuickAction("Initiated encrypted alert connection with local Police Dispatch (999)...")}
              className="flex flex-col items-center p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-cyber-blue/30 transition-all text-center cursor-pointer group"
            >
              <div className="p-2 rounded-xl bg-cyber-blue/10 text-cyber-blue group-hover:bg-cyber-blue group-hover:text-black transition-all mb-1.5">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-gray-200 leading-tight">Police</span>
              <span className="text-[9px] font-mono text-cyber-blue mt-0.5">999</span>
            </button>

            {/* Ambulance Call (998) */}
            <button
              onClick={() => triggerQuickAction("Initiated priority medical line with Dubai Ambulance Service (998)...")}
              className="flex flex-col items-center p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-cyber-blue/30 transition-all text-center cursor-pointer group"
            >
              <div className="p-2 rounded-xl bg-cyber-red/10 text-cyber-red group-hover:bg-cyber-red group-hover:text-black transition-all mb-1.5">
                <Truck className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-gray-200 leading-tight">Ambulance</span>
              <span className="text-[9px] font-mono text-cyber-red mt-0.5">998</span>
            </button>

            {/* Fire Department (997) */}
            <button
              onClick={() => triggerQuickAction("Alerted Dubai Civil Defense Command (997)...")}
              className="flex flex-col items-center p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-cyber-blue/30 transition-all text-center cursor-pointer group"
            >
              <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400 group-hover:bg-orange-500 group-hover:text-black transition-all mb-1.5">
                <Flame className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-gray-200 leading-tight">Fire Dept</span>
              <span className="text-[9px] font-mono text-orange-400 mt-0.5">997</span>
            </button>

          </div>
        </div>

        {/* 2. Interactive Editable Emergency Contacts List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pl-1">
            <h2 className="text-xs font-mono text-gray-400 tracking-widest uppercase">Emergency Circle Contacts</h2>
            <button
              onClick={() => setShowAddContactForm(!showAddContactForm)}
              className="flex items-center space-x-1 text-[10px] font-mono text-cyber-blue hover:text-cyber-blue/80 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{showAddContactForm ? "Cancel" : "Add Contact"}</span>
            </button>
          </div>

          {showAddContactForm && (
            <form onSubmit={handleAddContact} className="p-4 rounded-2xl bg-cyber-dark border border-white/15 space-y-3">
              <span className="text-[10px] font-mono text-cyber-blue uppercase font-bold tracking-wider">New Emergency Contact</span>
              
              <div className="space-y-2 text-xs">
                <input
                  type="text"
                  placeholder="Contact Name (e.g., Mom)"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 focus:outline-none focus:border-cyber-blue/40 text-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Phone Number (e.g., +971 50 111 2222)"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 focus:outline-none focus:border-cyber-blue/40 text-white font-mono"
                  required
                />
                <input
                  type="text"
                  placeholder="Relationship (e.g., Mother, Brother)"
                  value={newContactRelation}
                  onChange={(e) => setNewContactRelation(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 focus:outline-none focus:border-cyber-blue/40 text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-gradient-to-tr from-cyber-blue to-cyber-green text-black font-bold hover:opacity-90 transition-opacity text-xs cursor-pointer"
              >
                SAVE TO EMERGENCY VAULT
              </button>
            </form>
          )}

          <div className="space-y-2 rounded-3xl bg-white/5 border border-white/10 p-2">
            {contacts.map((contact) => (
              <div key={contact.id} className="flex items-center justify-between p-3 rounded-2xl bg-cyber-black/40 border border-white/5 hover:border-white/10 transition-all">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-white/5 text-gray-400">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-100">{contact.name}</h3>
                    <p className="text-[9px] font-mono text-gray-500">{contact.relationship} • {contact.phone}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Dial now button */}
                  <button
                    onClick={() => triggerQuickAction(`Placing encrypted emergency call to ${contact.name}...`)}
                    className="p-1.5 rounded-lg bg-cyber-green/10 text-cyber-green hover:bg-cyber-green hover:text-black transition-colors cursor-pointer"
                    title={`Call ${contact.name}`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </button>
                  
                  {/* Delete contact */}
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    className="p-1.5 rounded-lg bg-cyber-red/10 text-cyber-red hover:bg-cyber-red hover:text-black transition-colors cursor-pointer"
                    title="Delete Contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Secure Medical Alert Profile Editor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between pl-1">
            <h2 className="text-xs font-mono text-gray-400 tracking-widest uppercase">Paramedic Medical File</h2>
            <button
              onClick={() => setIsEditingMedical(!isEditingMedical)}
              className="flex items-center space-x-1 text-[10px] font-mono text-cyber-blue hover:text-cyber-blue/80 cursor-pointer"
            >
              {isEditingMedical ? (
                <>
                  <Check className="w-3.5 h-3.5 text-cyber-green" />
                  <span className="text-cyber-green">Done Editing</span>
                </>
              ) : (
                <>
                  <Edit2 className="w-3 h-3" />
                  <span>Edit File</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 rounded-3xl bg-cyber-red/5 border border-cyber-red/20 text-gray-300 relative overflow-hidden space-y-3.5">
            <div className="absolute top-0 right-0 w-20 h-20 bg-cyber-red/5 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex items-center space-x-3 text-cyber-red">
              <HeartPulse className="w-5.5 h-5.5" />
              <span className="text-xs font-bold font-mono tracking-wider">FIRST RESPONDER SMART PASS</span>
            </div>

            {isEditingMedical ? (
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="text-[9px] font-mono text-gray-500 uppercase block mb-1">Blood Group</label>
                  <input
                    type="text"
                    value={medicalProfile.bloodGroup}
                    onChange={(e) => setMedicalProfile({...medicalProfile, bloodGroup: e.target.value})}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyber-blue/40 text-white"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-gray-500 uppercase block mb-1">Allergies</label>
                  <input
                    type="text"
                    value={medicalProfile.allergies}
                    onChange={(e) => setMedicalProfile({...medicalProfile, allergies: e.target.value})}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyber-blue/40 text-white"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-gray-500 uppercase block mb-1">Active Medications</label>
                  <input
                    type="text"
                    value={medicalProfile.medications}
                    onChange={(e) => setMedicalProfile({...medicalProfile, medications: e.target.value})}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyber-blue/40 text-white"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-mono text-gray-500 uppercase block mb-1">Chronic Conditions</label>
                  <input
                    type="text"
                    value={medicalProfile.conditions}
                    onChange={(e) => setMedicalProfile({...medicalProfile, conditions: e.target.value})}
                    className="w-full bg-cyber-black border border-white/10 rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyber-blue/40 text-white"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 text-xs font-sans pl-1">
                <div>
                  <span className="text-[9px] font-mono text-gray-500 uppercase block">Blood Group</span>
                  <span className="font-bold text-gray-200 mt-0.5 block">{medicalProfile.bloodGroup}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-gray-500 uppercase block">Allergies</span>
                  <span className="font-bold text-gray-200 mt-0.5 block truncate" title={medicalProfile.allergies}>
                    {medicalProfile.allergies}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-gray-500 uppercase block">Active Meds</span>
                  <span className="font-semibold text-gray-300 mt-0.5 block">{medicalProfile.medications}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-gray-500 uppercase block">Conditions</span>
                  <span className="font-semibold text-gray-300 mt-0.5 block">{medicalProfile.conditions}</span>
                </div>
              </div>
            )}

            <p className="text-[10px] text-gray-500 leading-normal border-t border-white/5 pt-2.5">
              ⚠️ In active SOS broadcast mode, this encrypted profile card is instantly beamed to surrounding medical responders.
            </p>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="space-y-3">
          <h2 className="text-xs font-mono text-gray-400 tracking-widest uppercase pl-1">Interactive Simulation Controls</h2>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => triggerQuickAction("Transmitting continuous live-location tracking stream with 2-second telemetry cycles.")}
              className="flex flex-col items-start p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-cyber-blue/30 transition-all text-left group cursor-pointer"
            >
              <div className="p-2.5 rounded-xl bg-cyber-green/10 text-cyber-green group-hover:bg-cyber-green group-hover:text-black transition-colors mb-2">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-gray-200">Share Live GPS</span>
              <span className="text-[10px] text-gray-500 font-mono mt-0.5">Start location ping</span>
            </button>

            <button
              onClick={() => triggerQuickAction("Dispatched instant family circle notification alert with highest-priority warning signals.")}
              className="flex flex-col items-start p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-cyber-blue/30 transition-all text-left group cursor-pointer"
            >
              <div className="p-2.5 rounded-xl bg-cyber-blue/10 text-cyber-blue group-hover:bg-cyber-blue group-hover:text-black transition-colors mb-2">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-gray-200">Family Alert</span>
              <span className="text-[10px] text-gray-500 font-mono mt-0.5">Notify family</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
