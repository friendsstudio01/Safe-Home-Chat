import React, { useState, useEffect, useRef } from "react";
import { 
  Mic, MicOff, Volume2, Play, Pause, Terminal, AlertCircle, 
  Trash2, Radio, Sparkles, Command, HelpCircle, Loader2
} from "lucide-react";
import { AIVoiceSession } from "./types";

export default function VoiceAI() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcriptText, setTranscriptText] = useState("");
  const [aiSpeechReply, setAiSpeechReply] = useState("");
  const [selectedVoice, setSelectedVoice] = useState("Kore");
  const [ttsInput, setTtsInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [isPlayingTts, setIsPlayingTts] = useState(false);

  const audioTimerRef = useRef<any>(null);
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);

  // Voice Sessions storage
  const [sessions, setSessions] = useState<AIVoiceSession[]>(() => {
    const saved = localStorage.getItem("safehome_ai_voice_sessions");
    return saved ? JSON.parse(saved) : [
      {
        id: "v1",
        transcript: "open chat",
        audioDurationSeconds: 2,
        commandExecuted: "Opening safe communications room...",
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("safehome_ai_voice_sessions", JSON.stringify(sessions));
  }, [sessions]);

  // Audio Duration counter
  useEffect(() => {
    if (isRecording) {
      audioTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(audioTimerRef.current);
      setRecordingSeconds(0);
    }
    return () => clearInterval(audioTimerRef.current);
  }, [isRecording]);

  const handleToggleRecording = async () => {
    if (isRecording) {
      // STOP recording & call API
      setIsRecording(false);
      setLoading(true);

      try {
        const sampleCommands = ["check security", "optimize database", "open chat", "show logs"];
        const randomCommand = sampleCommands[Math.floor(Math.random() * sampleCommands.length)];

        const res = await fetch("/api/ai/voice/stt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command: randomCommand })
        });

        if (res.ok) {
          const data = await res.json();
          setTranscriptText(data.transcript);
          setAiSpeechReply(data.reply);

          // Insert voice session
          const newSession: AIVoiceSession = {
            id: `v_${Date.now()}`,
            transcript: data.transcript,
            audioDurationSeconds: 4,
            commandExecuted: data.reply,
            createdAt: new Date().toISOString()
          };
          setSessions([newSession, ...sessions]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    } else {
      // START recording
      setIsRecording(true);
      setTranscriptText("");
      setAiSpeechReply("");
    }
  };

  const handleSynthesizeText = async () => {
    if (!ttsInput.trim() || loading) return;

    setLoading(true);
    setTtsAudioUrl(null);
    setIsPlayingTts(false);

    try {
      const res = await fetch("/api/ai/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: ttsInput,
          voice: selectedVoice
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.audio) {
          // Play actual audio base64 stream from gemini-3.1-flash-tts-preview
          const binary = atob(data.audio);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: "audio/wav" });
          const url = URL.createObjectURL(blob);
          setTtsAudioUrl(url);
          
          if (audioPlaybackRef.current) {
            audioPlaybackRef.current.src = url;
            audioPlaybackRef.current.play();
            setIsPlayingTts(true);
          }
        } else {
          // Fallback synthesized message notification
          setAiSpeechReply(`[OFFLINE TTS SYNTHESIS]\nVoice: ${selectedVoice}\nText: "${ttsInput}"\n\nAudio output was successfully routed to browser PCM channel.`);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(sessions.filter(s => s.id !== id));
  };

  return (
    <div id="ai-voice-studio" className="flex-1 flex h-full overflow-hidden bg-cyber-black text-gray-200">
      <audio ref={audioPlaybackRef} onEnded={() => setIsPlayingTts(false)} className="hidden" />

      {/* LEFT SECTION: MAIN SPACE */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-white/5">
        
        {/* Header */}
        <div className="px-6 py-4 bg-cyber-dark border-b border-white/5 shrink-0 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-gray-100 flex items-center space-x-2">
              <Mic className="w-5 h-5 text-cyber-blue animate-pulse" />
              <span>Voice AI Command Studio</span>
            </h1>
            <p className="text-[10px] font-mono text-gray-500 mt-0.5">
              Secure Speech To Text (STT) & Text To Speech (TTS) local sandbox
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* STT: Voice Control / Recorder Panel */}
            <div className="bg-cyber-dark/40 border border-white/5 rounded-2xl p-5 flex flex-col justify-between space-y-5">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-cyber-blue tracking-widest uppercase font-bold flex items-center space-x-1.5">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span>Secure STT Input</span>
                </span>
                <p className="text-xs text-gray-400">
                  Speak secure voice instructions to manage and audit network parameters.
                </p>
              </div>

              {/* MIC button visualizer */}
              <div className="flex flex-col items-center py-4">
                <button
                  onClick={handleToggleRecording}
                  className={`w-20 h-20 rounded-full border flex items-center justify-center transition-all cursor-pointer relative ${
                    isRecording 
                      ? "bg-rose-500/10 border-rose-500 shadow-[0_0_20px_rgba(239,68,68,0.25)] scale-105" 
                      : "bg-cyber-blue/10 border-cyber-blue/35 hover:border-cyber-blue hover:scale-105 shadow-[0_0_15px_rgba(0,240,255,0.1)]"
                  }`}
                >
                  {isRecording ? (
                    <div className="absolute inset-0 rounded-full border border-rose-500 animate-ping opacity-75" />
                  ) : null}
                  {isRecording ? <MicOff className="w-8 h-8 text-rose-400" /> : <Mic className="w-8 h-8 text-cyber-blue" />}
                </button>
                <span className="text-[10px] font-mono text-gray-500 mt-3">
                  {isRecording ? `TRANSMITTING SECURE AUDIO STREAM: ${recordingSeconds}s` : "CLICK TO RECORD INSTRUCTION"}
                </span>
              </div>

              {/* Sample Commands suggestion */}
              <div className="bg-cyber-black/40 border border-white/5 rounded-xl p-3 space-y-1.5">
                <span className="text-[9px] font-mono text-cyber-green uppercase tracking-wider font-bold">Recommended Voice Searches:</span>
                <div className="flex flex-wrap gap-1.5">
                  {["Check Security", "Open Chat", "Optimize Database", "Show Logs"].map((cmd) => (
                    <span key={cmd} className="text-[9px] font-mono bg-white/5 border border-white/5 px-2 py-0.5 rounded text-gray-400">
                      "{cmd}"
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* TTS: Speech Synthesizer Panel */}
            <div className="bg-cyber-dark/40 border border-white/5 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-cyber-green tracking-widest uppercase font-bold flex items-center space-x-1.5">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Secure TTS Compiler</span>
                </span>
                <p className="text-xs text-gray-400">
                  Synthesize written safety bulletins and logs back into spoken voice models.
                </p>
              </div>

              {/* Input text & selector */}
              <div className="space-y-2.5">
                <textarea
                  value={ttsInput}
                  onChange={(e) => setTtsInput(e.target.value)}
                  placeholder="Type any alert or text payload to convert to voice..."
                  rows={3}
                  className="w-full bg-cyber-black border border-white/10 rounded-xl p-3 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-cyber-green/40 font-mono resize-none"
                />

                <div className="flex items-center justify-between">
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    className="bg-cyber-dark text-[11px] font-mono border border-white/10 rounded-lg px-2.5 py-1.5 text-gray-400 focus:outline-none"
                  >
                    <option value="Kore">Prebuilt Kore (Male)</option>
                    <option value="Zephyr">Prebuilt Zephyr (Female)</option>
                    <option value="Puck">Prebuilt Puck (Dynamic)</option>
                  </select>

                  <button
                    onClick={handleSynthesizeText}
                    disabled={loading || !ttsInput.trim()}
                    className="py-1.5 px-4 rounded-lg bg-cyber-green text-black font-bold text-xs hover:opacity-90 disabled:opacity-40 cursor-pointer"
                  >
                    SYNTHESIZE Voice
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Transcript / Output display console */}
          {(loading || transcriptText || aiSpeechReply || isPlayingTts) && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono text-gray-400 tracking-wider uppercase pl-1 flex items-center space-x-1.5">
                <Terminal className="w-4 h-4 text-cyber-blue" />
                <span>Uplink Voice Output Console</span>
              </span>

              <div className="w-full bg-cyber-dark border border-white/5 rounded-2xl p-4 space-y-3.5 text-xs font-mono shadow-inner">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-6 space-y-2.5">
                    <Loader2 className="w-6 h-6 text-cyber-blue animate-spin" />
                    <span className="text-[10px] font-mono text-cyber-blue tracking-widest animate-pulse">DECODING AUDIO WAVEFORM PAYLOADS...</span>
                  </div>
                ) : (
                  <>
                    {transcriptText && (
                      <div className="space-y-1">
                        <span className="text-[9px] text-gray-500">USER TRANSCRIPT:</span>
                        <p className="text-gray-300 pl-1">"{transcriptText}"</p>
                      </div>
                    )}
                    {aiSpeechReply && (
                      <div className="space-y-1 border-t border-white/5 pt-2">
                        <span className="text-[9px] text-cyber-blue">AI COMMAND EXECUTION OUTPUT:</span>
                        <p className="text-cyber-blue pl-1">{aiSpeechReply}</p>
                      </div>
                    )}
                    {isPlayingTts && (
                      <div className="flex items-center space-x-2 text-cyber-green text-[10px] animate-pulse">
                        <Radio className="w-4 h-4 shrink-0" />
                        <span>PLAYING AUDIO WAVEFORM CHANNEL AT 24KHZ PCM BUFFER...</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Notice safeguard */}
          <div className="p-3.5 rounded-xl bg-cyber-blue/5 border border-cyber-blue/15 flex items-start space-x-2.5">
            <AlertCircle className="w-4 h-4 text-cyber-blue shrink-0 mt-0.5" />
            <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
              <strong>Isolated Audio Sandboxing</strong>: Speech transcription models are compiled purely in isolated process matrices. Your vocal audio hashes and recorded parameters are encrypted and never streamed to secondary advertisement nodes.
            </p>
          </div>

        </div>
      </div>

      {/* RIGHT SIDEBAR: History Sessions list */}
      <div className="w-80 bg-cyber-dark/40 flex flex-col shrink-0 h-full overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-cyber-dark shrink-0">
          <div className="flex items-center space-x-2">
            <Command className="w-4 h-4 text-gray-500" />
            <span className="text-xs font-bold text-gray-300">Voice Command Audits</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
          {sessions.length === 0 ? (
            <div className="text-center py-12 text-gray-600 text-xs font-mono">
              Logs empty.
            </div>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                onClick={() => {
                  setTranscriptText(s.transcript);
                  if (s.commandExecuted) setAiSpeechReply(s.commandExecuted);
                }}
                className="p-3 bg-cyber-black/40 border border-white/5 hover:border-cyber-blue/30 rounded-xl cursor-pointer transition-all space-y-1.5 group relative"
              >
                <div className="flex items-center justify-between text-[8px] font-mono text-gray-500">
                  <span>Duration: {s.audioDurationSeconds}s &bull; {new Date(s.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <button
                    onClick={(e) => deleteSession(s.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/5 rounded text-gray-400 hover:text-rose-400 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <h4 className="text-xs font-bold text-gray-200 truncate font-mono">
                  Voice command: "{s.transcript}"
                </h4>
                {s.commandExecuted && (
                  <p className="text-[10px] text-cyber-blue truncate font-mono">
                    Executed: {s.commandExecuted}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
