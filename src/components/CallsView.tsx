import React, { useState } from "react";
import { Phone, Video, PhoneCall, PhoneIncoming, PhoneMissed, PhoneOutgoing, Plus } from "lucide-react";
import { CallLog } from "../types";
import { initialCallLogs } from "../data";

interface CallsViewProps {
  onLaunchCall: (type: "voice" | "video", partnerName: string, partnerAvatar: string) => void;
}

export default function CallsView({ onLaunchCall }: CallsViewProps) {
  const [callHistory, setCallHistory] = useState<CallLog[]>(initialCallLogs);
  const [activeTab, setActiveTab] = useState<"all" | "missed" | "video">("all");

  const filteredCalls = callHistory.filter((log) => {
    if (activeTab === "all") return true;
    if (activeTab === "missed") return log.status === "missed";
    if (activeTab === "video") return log.type === "video";
    return true;
  });

  const getCallStatusIcon = (status: "incoming" | "outgoing" | "missed") => {
    switch (status) {
      case "incoming":
        return <PhoneIncoming className="w-3.5 h-3.5 text-cyber-green" />;
      case "outgoing":
        return <PhoneOutgoing className="w-3.5 h-3.5 text-cyber-blue" />;
      case "missed":
        return <PhoneMissed className="w-3.5 h-3.5 text-cyber-red animate-pulse" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 bg-cyber-dark flex items-center justify-between select-none">
        <h1 className="text-xl font-bold">Calls</h1>
        <button 
          onClick={() => onLaunchCall("voice", "Ali Khan", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80")}
          className="p-2.5 rounded-full bg-gradient-to-tr from-[#00f0ff] to-[#00ff9d] text-black font-semibold shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all cursor-pointer hover:opacity-90"
          title="Place secure call"
        >
          <PhoneCall className="w-4 h-4" />
        </button>
      </div>

      {/* Segmented Filter Control */}
      <div className="px-5 py-3 border-b border-white/5 bg-cyber-black/40 select-none">
        <div className="flex space-x-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
          {(["all", "missed", "video"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                activeTab === tab
                  ? "bg-cyber-blue/10 text-cyber-blue shadow-sm border border-cyber-blue/30"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Call History list */}
      <div className="flex-1 overflow-y-auto px-4 py-3 divide-y divide-white/5 scrollbar-thin">
        {filteredCalls.length > 0 ? (
          filteredCalls.map((log) => (
            <div key={log.id} className="flex items-center justify-between py-3.5 px-1 group border-b border-white/5 last:border-b-0">
              <div className="flex items-center space-x-3.5">
                {/* Avatar */}
                <div className="relative">
                  <img src={log.avatar} alt={log.name} className="w-11 h-11 rounded-full object-cover border border-white/5" />
                  <span className={`absolute bottom-0 right-0 p-1 rounded-full border border-cyber-black ${
                    log.status === "missed" ? "bg-cyber-red" : "bg-cyber-green"
                  }`}>
                    {log.type === "voice" ? (
                      <Phone className="w-2.5 h-2.5 text-black" />
                    ) : (
                      <Video className="w-2.5 h-2.5 text-black" />
                    )}
                  </span>
                </div>

                {/* Details */}
                <div className="select-none">
                  <h3 className={`text-sm font-bold leading-snug ${log.status === "missed" ? "text-cyber-red" : "text-gray-200"} group-hover:text-white transition-colors`}>
                    {log.name}
                  </h3>
                  <div className="flex items-center space-x-1.5 mt-0.5">
                    {getCallStatusIcon(log.status)}
                    <span className="text-[10px] font-mono text-gray-500">{log.timestamp}</span>
                  </div>
                </div>
              </div>

              {/* Call trigger buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onLaunchCall(log.type, log.name, log.avatar)}
                  className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyber-blue/30 hover:bg-white/10 text-cyber-blue transition-all cursor-pointer"
                  title={`Place secure ${log.type} call`}
                >
                  {log.type === "voice" ? <Phone className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center select-none">
            <Phone className="w-10 h-10 text-gray-600 mb-3" />
            <h3 className="text-sm font-semibold text-gray-400">No calls matching criteria</h3>
            <p className="text-xs text-gray-600 mt-1">Place secure calls across encrypted links anytime.</p>
          </div>
        )}
      </div>
    </div>
  );
}
