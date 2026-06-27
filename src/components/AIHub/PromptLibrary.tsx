import React, { useState, useEffect } from "react";
import { 
  BookOpen, Search, Star, Heart, Terminal, FileText, Globe, ExternalLink, Send, ArrowRight, Tag
} from "lucide-react";
import { AIPrompt } from "./types";

interface PromptLibraryProps {
  onUsePrompt: (promptText: string) => void;
}

export default function PromptLibrary({ onUsePrompt }: PromptLibraryProps) {
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Load custom favorites from localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("safehome_favorite_prompts");
    return saved ? JSON.parse(saved) : [];
  });

  const categories = [
    "All", "Writing", "Education", "Coding", "Business", "Marketing", "Legal Drafts", "Resume", "Social Media", "Translation", "Productivity"
  ];

  useEffect(() => {
    // Fetch preset prompts from server
    const fetchPrompts = async () => {
      try {
        const res = await fetch("/api/ai/prompts");
        if (res.ok) {
          const data = await res.json();
          setPrompts(data);
        } else {
          throw new Error("Failed to load prompt presets.");
        }
      } catch (err) {
        console.error("Failed loading preset prompts, using local fallback presets:", err);
        // Robust fallback preset prompts
        setPrompts([
          { id: "p1", title: "Secure Code Audit", prompt: "Perform a thorough AppSec code audit on the following block of code. Identify vulnerabilities such as SQL injection, XSS, insecure state storage, or weak hash algorithms, and provide fully remediated secure versions:", category: "Coding", isFavorite: false, description: "Audit software scripts for vulnerabilities." },
          { id: "p2", title: "Phishing Assessment Email", prompt: "Draft a mock phishing template email simulating a security drill to educate enterprise team members on safety indicators like suspicious sender paths, fake subdomains, or urgent payment calls. Explain key indicators afterwards:", category: "Writing", isFavorite: false, description: "Draft standard awareness educational content." },
          { id: "p3", title: "Executive Intelligence Report", prompt: "Analyze these system breach alerts and construct a concise, high-impact Executive Intelligence Brief. Break it down into Threat Overview, Direct Systems Impact, and Urgently Required Mitigation Action Items:", category: "Business", isFavorite: false, description: "Summarize technical logs into corporate executive reports." },
          { id: "p4", title: "E2EE Handshake Explanation", prompt: "Explain the cryptographic mathematics of Diffie-Hellman or RSA key exchange protocols to a first-year computer science student using a helpful paint-mixing analogy. Ensure the difference between public/private keys is clear:", category: "Education", isFavorite: false, description: "Simplifying cryptographic protocol designs." },
          { id: "p5", title: "Compliance Audit Checklist", prompt: "Generate a complete, point-by-point security checklist for validating HIPAA and GDPR compliance of a cloud-native full-stack chatting application storing personal metadata.", category: "Productivity", isFavorite: false, description: "Verify applications against regulatory standards." }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchPrompts();
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem("safehome_favorite_prompts", JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(favId => favId !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  // Filter prompts
  const filteredPrompts = prompts.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div id="ai-prompts-library" className="flex-1 flex flex-col h-full overflow-hidden bg-cyber-black text-gray-200">
      
      {/* Header controls */}
      <div className="px-6 py-4 bg-cyber-dark border-b border-white/5 shrink-0 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-gray-100 flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-cyber-blue animate-pulse" />
              <span>Security Prompt Library</span>
            </h1>
            <p className="text-[10px] font-mono text-gray-500 mt-0.5">
              Select or search highly specific security and productivity templates
            </p>
          </div>

          <div className="relative w-72">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prompts..."
              className="w-full bg-cyber-black/80 text-xs border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-gray-300 placeholder-gray-500 focus:outline-none focus:border-cyber-blue/40"
            />
          </div>
        </div>

        {/* Categories Tab Bar */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-mono border transition-all cursor-pointer whitespace-nowrap ${
                  isActive 
                    ? "bg-cyber-blue/15 border-cyber-blue/30 text-cyber-blue" 
                    : "bg-white/[0.02] border-white/5 text-gray-400 hover:text-white hover:border-white/10"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompts list grid */}
      <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center space-y-3">
            <span className="w-6 h-6 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin" />
            <span className="text-[10px] font-mono text-cyber-blue uppercase tracking-widest animate-pulse">Decrypting Template Manifest...</span>
          </div>
        ) : filteredPrompts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-xs font-mono">No templates matching your criteria were found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPrompts.map((p) => {
              const isFav = favorites.includes(p.id);
              return (
                <div
                  key={p.id}
                  onClick={() => onUsePrompt(p.prompt)}
                  className="group bg-cyber-dark/40 border border-white/5 hover:border-cyber-blue/20 rounded-2xl p-4 flex flex-col justify-between h-52 transition-all hover:bg-cyber-dark/60 cursor-pointer shadow-md hover:shadow-[0_0_20px_rgba(0,240,255,0.04)] relative"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue uppercase">
                        {p.category}
                      </span>
                      <button
                        onClick={(e) => toggleFavorite(p.id, e)}
                        title="Favorite prompt"
                        className={`p-1.5 rounded-lg hover:bg-white/5 transition-colors shrink-0 ${isFav ? "text-amber-400" : "text-gray-500 hover:text-gray-300"}`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    </div>

                    <h3 className="text-xs font-bold text-gray-100 group-hover:text-cyber-blue transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-3">
                      {p.description}
                    </p>
                  </div>

                  {/* Prompt Text Preview Box */}
                  <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-gray-500 border-t border-white/5 pt-2.5">
                    <span className="flex items-center space-x-1.5">
                      <Tag className="w-3.5 h-3.5 text-cyber-green" />
                      <span className="truncate max-w-40">{p.prompt.slice(0, 30)}...</span>
                    </span>
                    <button className="flex items-center space-x-1 text-cyber-green hover:text-cyber-green/80 font-bold transition-all shrink-0 cursor-pointer">
                      <span>LOAD PROMPT</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
