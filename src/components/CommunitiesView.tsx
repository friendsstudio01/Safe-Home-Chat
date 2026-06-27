import React, { useState } from "react";
import { Users, ShieldAlert, Plus, MessageCircle, Heart, BellRing, UserCheck, Send } from "lucide-react";

interface Post {
  id: string;
  author: string;
  role: string;
  avatar: string;
  content: string;
  time: string;
  likes: number;
  commentsCount: number;
  liked: boolean;
  category: "watch" | "family" | "work";
}

export default function CommunitiesView() {
  const [activeTab, setActiveTab] = useState<"watch" | "family" | "work">("watch");
  const [postText, setPostText] = useState("");
  
  const [posts, setPosts] = useState<Post[]>([
    {
      id: "post_1",
      author: "Officer James",
      role: "Neighborhood Coordinator",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      content: "🛡️ SECURE COLD ALERT: Routine checks completed at Sector 4 gates. Ensure your remote entry PIN hashes are rotated this weekend. Stay safe!",
      time: "2 hours ago",
      likes: 14,
      commentsCount: 3,
      liked: false,
      category: "watch",
    },
    {
      id: "post_2",
      author: "Mom",
      role: "Family Head",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
      content: "Don't forget to enable Two-Factor Authentication on your accounts. I checked the dashboard and our Family Score is at 90. Let's make it 100! 👨‍👩‍👧‍👦",
      time: "Yesterday",
      likes: 6,
      commentsCount: 1,
      liked: true,
      category: "family",
    },
    {
      id: "post_3",
      author: "Ayesha (SysAdmin)",
      role: "Security Administrator",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      content: "💻 Scheduled maintenance of work server clusters scheduled for tonight at 2 AM UTC. All VPN tunnels will experience a 5-minute reconnect handshake. No action required.",
      time: "2 days ago",
      likes: 22,
      commentsCount: 5,
      liked: false,
      category: "work",
    },
  ]);

  const handleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === id) {
          return {
            ...post,
            liked: !post.liked,
            likes: post.liked ? post.likes - 1 : post.likes + 1,
          };
        }
        return post;
      })
    );
  };

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim()) return;

    const newPost: Post = {
      id: `post_${Date.now()}`,
      author: "Ali Khan (Me)",
      role: "Home Resident",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      content: postText.trim(),
      time: "Just now",
      likes: 0,
      commentsCount: 0,
      liked: false,
      category: activeTab,
    };

    setPosts([newPost, ...posts]);
    setPostText("");
  };

  const filteredPosts = posts.filter((p) => p.category === activeTab);

  const getTabTitle = () => {
    switch (activeTab) {
      case "watch":
        return "Neighborhood Watch Circle";
      case "family":
        return "Family Safety Network";
      case "work":
        return "Work Incident Group";
    }
  };

  const getTabDesc = () => {
    switch (activeTab) {
      case "watch":
        return "Sync and collaborate on local residential security and suspicious incident logs.";
      case "family":
        return "Coordinate private home operations, secure reminders, and check family safety score metrics.";
      case "work":
        return "Maintain mission-critical coordination of enterprise system statuses, handshakes, and access alerts.";
    }
  };

  return (
    <div className="flex flex-col h-full bg-cyber-black text-gray-200">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 bg-cyber-dark flex items-center justify-between select-none">
        <h1 className="text-xl font-bold">Communities</h1>
        <Users className="w-5 h-5 text-cyber-blue" />
      </div>

      {/* Circle Segmented Tab Picker */}
      <div className="px-5 py-3 border-b border-white/5 bg-cyber-black/40 select-none">
        <div className="flex space-x-1.5 bg-cyber-dark p-1 rounded-xl border border-white/5">
          {(["watch", "family", "work"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                activeTab === tab
                  ? "bg-white/5 text-cyber-blue shadow-sm border border-cyber-blue/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {tab === "watch" ? "Watch" : tab === "family" ? "Family" : "Work"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Forum feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin">
        
        {/* Circle Welcome info card */}
        <div className="p-4 rounded-3xl bg-gradient-to-br from-cyber-dark to-transparent border border-white/5 select-none">
          <h2 className="text-xs font-bold text-gray-100 flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyber-blue animate-pulse" />
            <span>{getTabTitle()}</span>
          </h2>
          <p className="text-[11px] text-gray-400 mt-1.5 leading-relaxed">
            {getTabDesc()}
          </p>
        </div>

        {/* Post creation bar */}
        <form onSubmit={handleAddPost} className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center space-x-2">
          <input
            type="text"
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder={`Post updates to ${activeTab === "watch" ? "Neighborhood" : activeTab === "family" ? "Family" : "Work"}...`}
            className="flex-1 bg-transparent text-xs text-gray-200 placeholder-gray-600 focus:outline-none px-1"
          />
          <button
            type="submit"
            disabled={!postText.trim()}
            className="p-2 rounded-xl bg-cyber-blue text-black hover:opacity-90 disabled:opacity-40 transition-all cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Post list */}
        <div className="space-y-3.5">
          {filteredPosts.map((post) => (
            <div key={post.id} className="p-4 rounded-3xl bg-white/5 border border-white/10 space-y-3.5">
              
              {/* Post Author Details */}
              <div className="flex items-center space-x-3 select-none">
                <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full object-cover border border-white/10" />
                <div>
                  <h4 className="text-xs font-bold text-gray-200 leading-snug">{post.author}</h4>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span className="text-[9px] font-mono text-cyber-blue bg-cyber-blue/10 px-1.5 py-0.5 rounded-md border border-cyber-blue/10">
                      {post.role}
                    </span>
                    <span className="text-[8px] font-mono text-gray-500">• {post.time}</span>
                  </div>
                </div>
              </div>

              {/* Content body */}
              <p className="text-xs text-gray-300 leading-relaxed pl-1">
                {post.content}
              </p>

              {/* Actions footer bar */}
              <div className="flex items-center space-x-4 pl-1 pt-1 border-t border-white/5 select-none">
                <button
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center space-x-1.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    post.liked ? "text-cyber-red" : "text-gray-400 hover:text-cyber-red/80"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.liked ? "fill-current text-cyber-red" : ""}`} />
                  <span>{post.likes}</span>
                </button>
                
                <button className="flex items-center space-x-1.5 text-[10px] font-semibold text-gray-400 hover:text-cyber-blue transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  <span>{post.commentsCount}</span>
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
