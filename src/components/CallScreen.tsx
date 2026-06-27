import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  PhoneOff, Mic, MicOff, Volume2, VolumeX, Shield, Video, VideoOff, 
  Disc, Users, UserPlus, Pause, Play, Bluetooth, RotateCw, Signal,
  ShieldAlert, Sparkles, CheckCircle2, Star, Zap
} from "lucide-react";

interface CallScreenProps {
  type: "voice" | "video";
  partnerName: string;
  partnerAvatar: string;
  onEndCall: () => void;
}

export default function CallScreen({
  type,
  partnerName,
  partnerAvatar,
  onEndCall,
}: CallScreenProps) {
  const [duration, setDuration] = useState(0);
  const [status, setStatus] = useState<"incoming" | "outgoing" | "active">("outgoing");
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(type === "video");
  const [isVideoOn, setIsVideoOn] = useState(true);
  
  // Advanced features state
  const [isHold, setIsHold] = useState(false);
  const [bluetoothDevice, setBluetoothDevice] = useState<string | null>(null);
  const [cameraDirection, setCameraDirection] = useState<"front" | "rear">("front");
  const [callQuality, setCallQuality] = useState<"excellent" | "poor" | "reconnecting">("excellent");
  const [participants, setParticipants] = useState<{name: string, avatar: string}[]>([
    { name: partnerName, avatar: partnerAvatar }
  ]);
  const [isHdVideo, setIsHdVideo] = useState(true);
  const [showAddParticipant, setShowAddParticipant] = useState(false);

  // Simulated auto connect / status transition
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "outgoing") {
      timer = setTimeout(() => {
        setStatus("active");
      }, 3000); // 3 seconds to auto connect outgoing call
    }
    return () => clearTimeout(timer);
  }, [status]);

  // Duration timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "active" && !isHold && callQuality !== "reconnecting") {
      timer = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status, isHold, callQuality]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  // Quick Action: Simulate a reconnect event
  const simulateNetworkInterruption = () => {
    setCallQuality("reconnecting");
    setTimeout(() => {
      setCallQuality("excellent");
    }, 2500); // Reconnects in 2.5 seconds
  };

  // Quick Action: Add a participant for Group calling
  const addParticipant = (name: string, avatar: string) => {
    if (participants.some(p => p.name === name)) return;
    setParticipants(prev => [...prev, { name, avatar }]);
    setShowAddParticipant(false);
  };

  return (
    <div className="flex flex-col justify-between min-h-[680px] w-full max-w-md mx-auto bg-cyber-black text-gray-200 p-5 relative rounded-[32px] border-4 border-white/5 shadow-2xl overflow-hidden font-sans select-none">
      
      {/* Background Video Simulation for Video Call */}
      {type === "video" && isVideoOn && status === "active" && (
        <div className="absolute inset-0 z-0">
          <img
            src={cameraDirection === "front" 
              ? "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80" 
              : "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=500&q=80"
            }
            alt="Video Stream Background"
            className="w-full h-full object-cover opacity-25 blur-xs"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-cyber-black/70" />
        </div>
      )}

      {/* Header Info */}
      <div className="w-full flex justify-between items-center text-xs text-gray-500 px-2 font-mono z-10">
        <div className="flex gap-1.5 items-center">
          <span className={`w-2 h-2 rounded-full ${callQuality === "reconnecting" ? "bg-cyber-red animate-ping" : "bg-cyber-green animate-pulse"}`} />
          <span className="text-[9px] text-cyber-green font-bold tracking-wider">AES-256 E2EE ACTIVE</span>
        </div>

        {/* Quality indicator badge */}
        <div className="flex items-center space-x-1">
          {callQuality === "reconnecting" ? (
            <span className="text-[9px] text-cyber-red animate-pulse bg-cyber-red/10 px-2 py-0.5 rounded-full border border-cyber-red/30">
              RECONNECTING...
            </span>
          ) : callQuality === "poor" ? (
            <span className="text-[9px] text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/30">
              POOR SIGNAL
            </span>
          ) : (
            <span className="text-[9px] text-cyber-green bg-cyber-green/10 px-2 py-0.5 rounded-full border border-cyber-green/30">
              EXCELLENT LINK
            </span>
          )}
        </div>
      </div>

      {/* Center Details */}
      <div className="flex-1 flex flex-col items-center justify-center py-4 z-10 w-full">
        
        {/* Participants Avatar Grid */}
        <div className="flex items-center justify-center -space-x-4 mb-5">
          {participants.map((participant, index) => (
            <div key={index} className="relative">
              <motion.div
                animate={status === "outgoing" ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1.5, delay: index * 0.2 }}
                className={`w-24 h-24 rounded-full border-4 overflow-hidden relative shadow-lg ${
                  status === "outgoing" ? "border-cyber-blue/60 shadow-cyber-blue/10" : "border-cyber-green/80 shadow-cyber-green/10"
                }`}
              >
                <img src={participant.avatar} alt={participant.name} className="w-full h-full object-cover" />
              </motion.div>
              <span className="absolute bottom-0 right-0 bg-cyber-black border border-white/10 text-[8px] px-1.5 py-0.5 rounded-full font-mono text-gray-300">
                {participant.name.split(" ")[0]}
              </span>
            </div>
          ))}

          {/* Miniature self-cam pip */}
          {type === "video" && isVideoOn && status === "active" && (
            <div className="relative">
              <div className="w-16 h-24 rounded-2xl overflow-hidden border-2 border-cyber-blue/60 bg-cyber-dark shadow-md ml-2">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                  alt="Self Camera"
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
              <span className="absolute bottom-0 right-0 bg-cyber-blue text-[8px] px-1.5 py-0.5 rounded-full font-mono text-white">
                Me
              </span>
            </div>
          )}
        </div>

        {/* Participant Name Labels */}
        <h2 className="text-lg font-bold tracking-wide text-gray-200 text-center px-4">
          {participants.length === 1 
            ? partnerName 
            : `${partnerName} + ${participants.length - 1} Participant${participants.length > 2 ? "s" : ""}`
          }
        </h2>

        {/* Status indicator messages */}
        {status === "incoming" ? (
          <div className="mt-2 text-center animate-pulse">
            <span className="text-xs font-mono text-cyber-blue tracking-widest font-semibold uppercase">
              Secure Call Incoming...
            </span>
          </div>
        ) : status === "outgoing" ? (
          <div className="mt-2 text-center flex flex-col items-center space-y-1">
            <span className="text-xs font-mono text-cyber-blue tracking-widest font-semibold uppercase animate-pulse">
              RINGING SECURELY...
            </span>
            <span className="text-[10px] text-gray-500 font-mono">WAITING FOR ANSWER KEY</span>
          </div>
        ) : (
          <div className="flex flex-col items-center mt-2 space-y-1.5">
            <span className="text-xs font-mono text-cyber-green tracking-widest font-bold uppercase flex items-center space-x-1">
              <Shield className="w-3.5 h-3.5 text-cyber-green animate-pulse" />
              <span>{isHold ? "CALL ON HOLD" : "SECURE CHANNEL ESTABLISHED"}</span>
            </span>
            <span className="text-sm font-semibold font-mono bg-white/5 px-4 py-1 rounded-full border border-white/10 text-gray-100 flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-green animate-ping" />
              <span>{formatTime(duration)}</span>
            </span>
          </div>
        )}

        {/* HD Badge for Video Call */}
        {type === "video" && status === "active" && (
          <button 
            onClick={() => setIsHdVideo(!isHdVideo)}
            className={`mt-3 px-3 py-1 rounded-full border text-[9px] font-mono tracking-widest transition-all cursor-pointer ${
              isHdVideo 
                ? "bg-cyber-blue/10 border-cyber-blue/40 text-cyber-blue font-bold shadow-[0_0_10px_rgba(0,240,255,0.1)]" 
                : "bg-white/5 border-white/10 text-gray-400"
            }`}
          >
            {isHdVideo ? "HD VIDEO ACTIVE" : "STANDARD RESOLUTION"}
          </button>
        )}

        {/* Bluetooth Device Banner */}
        {bluetoothDevice && (
          <div className="mt-3 flex items-center space-x-1 bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue text-[9px] font-mono px-2.5 py-1 rounded-full">
            <Bluetooth className="w-3 h-3 text-cyber-blue animate-bounce" />
            <span>ROUTED TO: {bluetoothDevice}</span>
          </div>
        )}
      </div>

      {/* Interactive Testing Toolbar inside the simulated phone frame */}
      {status === "active" && (
        <div className="bg-white/5 rounded-2xl border border-white/5 p-3 mb-4 space-y-2 z-10">
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-mono text-gray-400 uppercase tracking-widest">Call Controls Sandbox</span>
            <span className="text-[8px] font-mono text-cyber-green">ONLINE TESTING</span>
          </div>
          
          <div className="grid grid-cols-2 gap-1.5">
            {/* Simulate signal drop */}
            <button
              onClick={simulateNetworkInterruption}
              className="py-1.5 px-2 rounded-lg bg-cyber-black border border-white/10 hover:border-cyber-blue/30 text-[9px] font-mono text-left text-gray-300 flex items-center justify-between cursor-pointer"
            >
              <span>Simulate Drop</span>
              <Signal className="w-3 h-3 text-cyber-red" />
            </button>

            {/* Group Calling Trigger: Add Participant */}
            <button
              onClick={() => setShowAddParticipant(!showAddParticipant)}
              className="py-1.5 px-2 rounded-lg bg-cyber-black border border-white/10 hover:border-cyber-blue/30 text-[9px] font-mono text-left text-gray-300 flex items-center justify-between cursor-pointer"
            >
              <span>Add Member</span>
              <UserPlus className="w-3 h-3 text-cyber-blue" />
            </button>
          </div>

          {/* Add member sub-list */}
          {showAddParticipant && (
            <div className="p-1.5 bg-cyber-black rounded-lg border border-white/10 space-y-1">
              <span className="text-[8px] font-mono text-gray-500 uppercase block mb-1">Select Family Member:</span>
              <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin">
                <button 
                  onClick={() => addParticipant("Sara (Sister)", "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80")}
                  className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[8px] hover:border-cyber-blue cursor-pointer"
                >
                  + Sara
                </button>
                <button 
                  onClick={() => addParticipant("Mom", "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80")}
                  className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[8px] hover:border-cyber-blue cursor-pointer"
                >
                  + Mom
                </button>
                <button 
                  onClick={() => addParticipant("Dad", "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80")}
                  className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[8px] hover:border-cyber-blue cursor-pointer"
                >
                  + Dad
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cyber Waveform Sound Indicator (Only for Voice Active Calls) */}
      {type === "voice" && status === "active" && !isHold && (
        <div className="h-8 w-full flex items-center justify-center space-x-1.5 mb-6 z-10 px-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((bar) => (
            <div
              key={bar}
              className="w-1 bg-gradient-to-t from-cyber-blue to-cyber-green rounded-full animate-bounce"
              style={{
                height: `${Math.floor(Math.random() * 24) + 6}px`,
                animationDelay: `${bar * 0.08}s`,
                animationDuration: "0.7s",
              }}
            />
          ))}
        </div>
      )}

      {/* Calling Actions Control Bar */}
      <div className="w-full z-10 flex flex-col items-center space-y-4 pb-2">
        <div className="flex items-center justify-center space-x-4">
          
          {/* Toggle Mute */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3 rounded-full border transition-all cursor-pointer ${
              isMuted
                ? "bg-cyber-red/10 border-cyber-red/40 text-cyber-red shadow-[0_0_15px_rgba(255,59,48,0.15)]"
                : "bg-white/5 border-white/10 hover:border-cyber-blue/30 text-gray-300"
            }`}
            title={isMuted ? "Unmute Mic" : "Mute Mic"}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Toggle Hold */}
          {status === "active" && (
            <button
              onClick={() => setIsHold(!isHold)}
              className={`p-3 rounded-full border transition-all cursor-pointer ${
                isHold
                  ? "bg-yellow-500/10 border-yellow-500/40 text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.15)] animate-pulse"
                  : "bg-white/5 border-white/10 hover:border-cyber-blue/30 text-gray-300"
              }`}
              title={isHold ? "Resume Call" : "Hold Call"}
            >
              {isHold ? <Play className="w-5 h-5 animate-pulse" /> : <Pause className="w-5 h-5" />}
            </button>
          )}

          {/* End Call Button */}
          <button
            onClick={onEndCall}
            className="p-4.5 rounded-full bg-cyber-red hover:bg-red-500 text-black shadow-[0_0_30px_rgba(255,59,48,0.4)] hover:shadow-[0_0_40px_rgba(255,59,48,0.6)] transition-all cursor-pointer hover:scale-105 active:scale-95 duration-200"
            title="End Call"
          >
            <PhoneOff className="w-6.5 h-6.5" />
          </button>

          {/* Toggle Bluetooth Audio source */}
          {status === "active" && (
            <button
              onClick={() => {
                if (bluetoothDevice) {
                  setBluetoothDevice(null);
                } else {
                  setBluetoothDevice("AeroBuds Pro");
                }
              }}
              className={`p-3 rounded-full border transition-all cursor-pointer ${
                bluetoothDevice
                  ? "bg-cyber-blue/10 border-cyber-blue/40 text-cyber-blue shadow-[0_0_15px_rgba(0,240,255,0.15)]"
                  : "bg-white/5 border-white/10 hover:border-cyber-blue/30 text-gray-300"
              }`}
              title="Bluetooth Routing"
            >
              <Bluetooth className="w-5 h-5" />
            </button>
          )}

          {/* Action: Speaker toggle or Video Camera direction toggle */}
          {type === "voice" ? (
            <button
              onClick={() => setIsSpeaker(!isSpeaker)}
              className={`p-3 rounded-full border transition-all cursor-pointer ${
                isSpeaker
                  ? "bg-cyber-blue/10 border-cyber-blue/40 text-cyber-blue shadow-[0_0_15px_rgba(0,240,255,0.15)]"
                  : "bg-white/5 border-white/10 hover:border-cyber-blue/30 text-gray-300"
              }`}
              title={isSpeaker ? "Disable Speaker" : "Enable Speaker"}
            >
              {isSpeaker ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          ) : (
            <button
              onClick={() => {
                setCameraDirection(prev => prev === "front" ? "rear" : "front");
              }}
              className="p-3 rounded-full border bg-white/5 border-white/10 hover:border-cyber-blue/30 text-gray-300 cursor-pointer"
              title="Switch Camera Direction"
            >
              <RotateCw className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Security Encryption check label */}
        <div className="flex items-center space-x-1.5 text-[8px] font-mono text-gray-500 tracking-widest uppercase">
          <Shield className="w-3.5 h-3.5 text-cyber-green" />
          <span>CRYPTO CHANNEL HEALTH: 100% SECURE</span>
        </div>
      </div>

    </div>
  );
}
