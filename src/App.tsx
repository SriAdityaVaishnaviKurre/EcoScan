import React, { useState, useEffect } from "react";
import { EcoText } from "./components/EcoText";
import { UploadSection } from "./components/UploadSection";
import { ResultCard } from "./components/ResultCard";
import { ChatSection } from "./components/ChatSection";
import { ProfileDashboard } from "./components/ProfileDashboard";
import { RouteOptimizer } from "./components/RouteOptimizer";
import { DashboardSection } from "./components/DashboardSection";
import { HistorySection } from "./components/HistorySection";
import { LeaderboardSection } from "./components/LeaderboardSection";
import { VoiceAssistant } from "./components/VoiceAssistant";
import { BannerAwareness } from "./components/BannerAwareness";
import { classifyWaste } from "./services/gemini";
import { ClassificationResult, UserProfile, BADGES, CATEGORY_IMPACT } from "./types";
import { AlertCircle, Leaf, Search, Info, User as UserIcon, Navigation, LayoutGrid, Award, History } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const INITIAL_PROFILE: UserProfile = {
  username: "EcoTraveler_01",
  totalUploads: 0,
  recyclingScore: 0,
  badges: [],
  carbonSaved: 0,
  energySaved: 0,
  history: []
};

type Tab = "scan" | "dashboard" | "leaderboard" | "profile" | "history" | "chat";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("scan");
  const [activeLang, setActiveLang] = useState("English");
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("eco_profile");
    if (!saved) return INITIAL_PROFILE;
    try {
      const parsed = JSON.parse(saved);
      return { ...INITIAL_PROFILE, ...parsed };
    } catch (e) {
      return INITIAL_PROFILE;
    }
  });

  useEffect(() => {
    localStorage.setItem("eco_profile", JSON.stringify(profile));
  }, [profile]);

  const updateProfileOnScan = (category: string, fullResult: ClassificationResult, image: string) => {
    setProfile(prev => {
      const newTotal = prev.totalUploads + 1;
      const points = category === "Uncertain" ? 5 : 20;
      const newScore = prev.recyclingScore + points;
      
      const impact = CATEGORY_IMPACT[category as keyof typeof CATEGORY_IMPACT] || { co2: 0.1, energy: 0.1 };
      
      const unlockedBadges = [...prev.badges];
      BADGES.forEach(badge => {
        if (!unlockedBadges.includes(badge.id) && newTotal >= badge.requirement) {
          unlockedBadges.push(badge.id);
        }
      });

      const newRecord: ClassificationResult = {
        ...fullResult,
        timestamp: Date.now(),
        imageUrl: image
      };

      return {
        ...prev,
        totalUploads: newTotal,
        recyclingScore: newScore,
        badges: unlockedBadges,
        carbonSaved: (prev.carbonSaved || 0) + impact.co2,
        energySaved: (prev.energySaved || 0) + impact.energy,
        history: [...(prev.history || []), newRecord]
      };
    });
  };

  const handleScan = async (image: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await classifyWaste(image, activeLang);
      setResult(data);
      updateProfileOnScan(data.category, data, image);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failure to identify material. Please re-sample.");
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 relative font-sans text-slate-800 pb-20">
      <BannerAwareness profile={profile} />

      <div className="max-w-7xl mx-auto px-6 pt-24 relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-eco-green">
              <div className="bg-eco-green p-2 rounded-xl text-white shadow-lg shadow-emerald-200">
                <Leaf size={24} />
              </div>
              <span className="text-sm font-bold tracking-widest uppercase">Smart City Platform</span>
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">
              <EcoText text="EcoScan" />
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <select 
              value={activeLang}
              onChange={(e) => setActiveLang(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-eco-green"
            >
              <option value="English">ENG</option>
              <option value="Spanish">ESP</option>
              <option value="French">FRA</option>
              <option value="German">GER</option>
              <option value="Hindi">HIN</option>
            </select>
            
            <nav className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm gap-1 overflow-x-auto max-w-full no-scrollbar">
              {[
                { id: "scan", label: "Scanner", icon: Search },
                { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
                { id: "history", label: "Insights", icon: History },
                { id: "chat", label: "Assistant", icon: Info },
                { id: "leaderboard", label: "Community", icon: Award },
                { id: "profile", label: "Profile", icon: UserIcon },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${
                    activeTab === tab.id 
                      ? "bg-eco-green text-white shadow-md scale-105" 
                      : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <tab.icon size={18} />
                  <span className="hidden md:block uppercase text-[10px]">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </header>

        <main className="max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {activeTab === "scan" && (
              <motion.div 
                key="scan"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid lg:grid-cols-2 gap-12"
              >
                <div className="space-y-8">
                  <div className="space-y-6">
                    <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                       Analyze Waste Item
                    </h2>
                    <UploadSection onScan={handleScan} isLoading={isLoading} />
                  </div>

                  <VoiceAssistant profile={profile} lang={activeLang} />

                  {error && (
                    <div className="p-5 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-4 text-red-600 shadow-sm">
                      <AlertCircle size={24} />
                      <p className="font-semibold text-sm">{error}</p>
                    </div>
                  )}

                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
                    <h3 className="font-bold flex items-center gap-2 text-slate-800">
                      <Navigation size={18} className="text-eco-green" />
                      Smart Routing Assistant
                    </h3>
                    <RouteOptimizer lang={activeLang} />
                  </div>
                </div>
                <div>
                  {result ? (
                    <ResultCard result={result} />
                  ) : isLoading ? (
                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center p-12 bg-white rounded-[32px] border border-slate-100 shadow-sm">
                      <div className="relative w-40 h-40 flex items-center justify-center">
                        <div className="absolute inset-0 border-4 border-eco-light rounded-full" />
                        <div className="absolute inset-0 border-4 border-eco-green rounded-full border-t-transparent animate-spin" />
                        <Leaf className="text-eco-green animate-bounce" size={48} />
                      </div>
                      <p className="text-2xl font-bold text-slate-800 mt-8">Analyzing Material...</p>
                    </div>
                  ) : (
                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-12 bg-white/50 rounded-[32px] border border-slate-100 border-dashed">
                      <Search size={40} className="text-slate-200 mb-4" />
                      <p className="text-slate-400 font-medium italic">Ready for next sample ingestion</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "dashboard" && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-4xl mx-auto"
              >
                <DashboardSection profile={profile} />
              </motion.div>
            )}

            {activeTab === "history" && (
              <motion.div 
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="max-w-3xl mx-auto"
              >
                <HistorySection profile={profile} />
              </motion.div>
            )}

            {activeTab === "chat" && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto"
              >
                <ChatSection profile={profile} lang={activeLang} />
              </motion.div>
            )}

            {activeTab === "leaderboard" && (
              <motion.div 
                key="leaderboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl mx-auto"
              >
                <LeaderboardSection currentProfile={profile} />
              </motion.div>
            )}

            {activeTab === "profile" && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl mx-auto"
              >
                <ProfileDashboard profile={profile} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <footer className="mt-20 py-10 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-400 font-medium">© 2026 EcoScan Smart City Systems</p>
          <div className="flex gap-6">
            <span className="text-xs uppercase font-bold text-slate-300 tracking-widest">{profile.username} Active</span>
            <span className="text-xs uppercase font-bold text-slate-300 tracking-widest">Region: Smart City Alpha</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
