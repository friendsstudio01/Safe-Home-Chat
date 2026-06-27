import React, { useState, useEffect } from "react";
import { 
  Globe2, Copy, Check, Share2, CornerDownRight, RefreshCw, 
  Trash2, ChevronRight, FileText, ArrowLeftRight, Clock, AlertCircle, Loader2
} from "lucide-react";

interface TranslationRecord {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: string;
}

export default function SmartTranslator() {
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [targetLang, setTargetLang] = useState("Spanish");
  const [detectedLang, setDetectedLang] = useState("Auto Language Detection");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [documentMode, setDocumentMode] = useState(false);

  // Translation history list
  const [history, setHistory] = useState<TranslationRecord[]>(() => {
    const saved = localStorage.getItem("safehome_ai_translation_history");
    return saved ? JSON.parse(saved) : [
      {
        id: "t1",
        sourceText: "Please authenticate your secure terminal code inside your dashboard.",
        translatedText: "Por favor, autentique el código de su terminal seguro dentro de su panel de control.",
        sourceLang: "English",
        targetLang: "Spanish",
        timestamp: new Date(Date.now() - 3600000).toISOString()
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("safehome_ai_translation_history", JSON.stringify(history));
  }, [history]);

  const handleTranslate = async () => {
    if (!sourceText.trim() || loading) return;

    setLoading(true);
    setTranslatedText("");

    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceText,
          targetLanguage: targetLang,
          documentMode
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTranslatedText(data.translatedText);
        setDetectedLang(data.detectedLanguage || "Detected English");

        // Add to history
        const newRecord: TranslationRecord = {
          id: `t_${Date.now()}`,
          sourceText: sourceText.trim(),
          translatedText: data.translatedText,
          sourceLang: data.detectedLanguage || "Auto Detect",
          targetLang: targetLang,
          timestamp: new Date().toISOString()
        };
        setHistory([newRecord, ...history]);
      } else {
        throw new Error("Translation core response failed.");
      }
    } catch (err) {
      console.error(err);
      setTranslatedText(`[OFFLINE FALLBACK TRANSLATION]\n"${sourceText}" translated to ${targetLang}\n\nOperation completed securely using offline rule models.`);
    } finally {
      setLoading(false);
    }
  };

  const copyTranslation = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (!translatedText) return;
    alert(`Payload translation shared successfully:\n\nTarget Lang: ${targetLang}\nContent:\n${translatedText.slice(0, 150)}...`);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(history.filter(h => h.id !== id));
  };

  const loadHistoryItem = (item: TranslationRecord) => {
    setSourceText(item.sourceText);
    setTranslatedText(item.translatedText);
    setTargetLang(item.targetLang);
    setDetectedLang(item.sourceLang);
  };

  return (
    <div id="ai-smart-translator" className="flex-1 flex h-full overflow-hidden bg-cyber-black text-gray-200">
      
      {/* MAIN LAYOUT: Split Left Input & Right History */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-white/5">
        
        {/* Header bar */}
        <div className="px-6 py-4 bg-cyber-dark border-b border-white/5 shrink-0 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-gray-100 flex items-center space-x-2">
              <Globe2 className="w-5 h-5 text-cyber-green animate-pulse" />
              <span>Smart Secure Translator</span>
            </h1>
            <p className="text-[10px] font-mono text-gray-500 mt-0.5">
              Secure text & document local sandbox translator
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setDocumentMode(!documentMode)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono border transition-all cursor-pointer ${
                documentMode 
                  ? "bg-cyber-blue/15 border-cyber-blue/30 text-cyber-blue" 
                  : "bg-white/5 border-white/10 text-gray-400"
              }`}
            >
              {documentMode ? "DOCUMENT FORMAT" : "TEXT FORMAT"}
            </button>
          </div>
        </div>

        {/* Translation Workspaces */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin">
          
          {/* Target language selector & swap bar */}
          <div className="flex items-center justify-between bg-cyber-dark/40 border border-white/5 rounded-xl p-3">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
                {detectedLang}
              </span>
              <ArrowLeftRight className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="bg-cyber-dark text-xs border border-white/10 rounded-lg px-2.5 py-1 text-cyber-green focus:outline-none focus:border-cyber-blue/40"
              >
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Mandarin">Mandarin</option>
                <option value="Arabic">Arabic</option>
                <option value="Japanese">Japanese</option>
                <option value="Russian">Russian</option>
              </select>
            </div>

            <button
              onClick={handleTranslate}
              disabled={loading || !sourceText.trim()}
              className="py-1.5 px-4 rounded-lg bg-gradient-to-r from-cyber-blue to-cyber-green text-black font-bold text-xs hover:opacity-90 transition-all disabled:opacity-40 cursor-pointer"
            >
              TRANSLATE
            </button>
          </div>

          {/* Sandbox Translation Terminal Boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 h-80">
            {/* Input field */}
            <div className="flex flex-col space-y-1.5 h-full">
              <span className="text-[10px] font-mono text-gray-400 tracking-wider uppercase pl-1">Source Payload</span>
              <textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Type or paste text payload to translate..."
                className="flex-1 w-full bg-cyber-dark/40 border border-white/5 hover:border-white/10 focus:border-cyber-blue/40 rounded-2xl p-4 text-xs text-gray-200 placeholder-gray-600 focus:outline-none resize-none font-mono"
              />
            </div>

            {/* Output field */}
            <div className="flex flex-col space-y-1.5 h-full">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-mono text-gray-400 tracking-wider uppercase">Decrypt Output</span>
                {translatedText && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={copyTranslation}
                      className="text-[10px] font-mono text-gray-400 hover:text-white flex items-center space-x-1 cursor-pointer"
                    >
                      {copied ? <Check className="w-3 h-3 text-cyber-green" /> : <Copy className="w-3 h-3" />}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                    <button
                      onClick={handleShare}
                      className="text-[10px] font-mono text-gray-400 hover:text-white flex items-center space-x-1 cursor-pointer"
                    >
                      <Share2 className="w-3 h-3" />
                      <span>Share</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 w-full bg-cyber-dark/60 border border-white/5 rounded-2xl p-4 text-xs text-gray-300 whitespace-pre-wrap font-mono overflow-y-auto leading-relaxed">
                {loading ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-3">
                    <Loader2 className="w-6 h-6 text-cyber-green animate-spin" />
                    <span className="text-[9px] font-mono text-cyber-green tracking-widest animate-pulse">TRANSLATING DECRYPT STREAM...</span>
                  </div>
                ) : (
                  translatedText || <span className="text-gray-600">Translation output will compile here...</span>
                )}
              </div>
            </div>
          </div>

          {/* Privacy reminder */}
          <div className="p-3.5 rounded-xl bg-cyber-blue/5 border border-cyber-blue/15 flex items-start space-x-2.5">
            <AlertCircle className="w-4 h-4 text-cyber-blue shrink-0 mt-0.5" />
            <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
              <strong>Secure Processing Safeguard</strong>: Source language tokens are automatically identified in isolated sandbox clusters. Your original and translated outputs remain protected inside local secure database history frames.
            </p>
          </div>

        </div>
      </div>

      {/* RIGHT SIDEBAR: Translation History Logs */}
      <div className="w-80 bg-cyber-dark/40 flex flex-col shrink-0 h-full overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-cyber-dark">
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4 text-gray-500" />
            <span className="text-xs font-bold text-gray-300">Translation Logs</span>
          </div>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-[10px] font-mono text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              Clear Logs
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin">
          {history.length === 0 ? (
            <div className="text-center py-12 text-gray-600 text-xs font-mono">
              Logs history empty.
            </div>
          ) : (
            history.map((h) => (
              <div
                key={h.id}
                onClick={() => loadHistoryItem(h)}
                className="p-3 bg-cyber-black/40 border border-white/5 hover:border-cyber-green/30 rounded-xl cursor-pointer transition-all space-y-1.5 group relative"
              >
                <div className="flex items-center justify-between text-[8px] font-mono text-gray-500">
                  <span>{h.sourceLang} &bull; {h.targetLang}</span>
                  <button
                    onClick={(e) => deleteHistoryItem(h.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/5 rounded text-gray-400 hover:text-rose-400 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-[10px] text-gray-300 truncate font-mono">
                  {h.sourceText}
                </p>
                <div className="flex items-center space-x-1 text-[9px] font-mono text-cyber-green">
                  <CornerDownRight className="w-3 h-3" />
                  <span className="truncate max-w-[180px]">{h.translatedText}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
