import React, { useState, useEffect } from "react";
import { UserProfile, SmartInsights } from "../types";
import { getSmartInsights } from "../services/gemini";
import { History, Brain, ChevronRight, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface HistorySectionProps {
  profile: UserProfile;
}

export const HistorySection: React.FC<HistorySectionProps> = ({ profile }) => {
  const history = profile.history || [];
  const [insights, setInsights] = useState<SmartInsights | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInsights = async () => {
      if (history.length < 3) return;
      setLoading(true);
      try {
        const data = await getSmartInsights(history);
        setInsights(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, [history.length]);

  return (
    <div className="space-y-8">
      {/* AI Insights */}
      {history.length >= 3 && (
        <div className="bg-slate-900 text-white p-8 rounded-[32px] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 text-white/5 -mr-8 -mt-8">
            <Brain size={160} />
          </div>
          
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-2 text-eco-accent">
              <Brain size={20} />
              <h3 className="font-bold uppercase tracking-widest text-xs">Predictive Intelligence</h3>
            </div>

            {loading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-white/10 rounded w-3/4" />
                <div className="h-4 bg-white/10 rounded w-1/2" />
              </div>
            ) : insights ? (
              <div className="space-y-6">
                <p className="text-xl font-medium leading-relaxed">
                  {insights.trends}
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  {insights.suggestions.map((s, i) => (
                    <div key={i} className="bg-white/5 p-4 rounded-2xl border border-white/10 flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-eco-accent shrink-0" />
                      <p className="text-sm text-white/80">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* History List */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <History size={20} className="text-eco-green" />
          Classification History
        </h3>

        {history.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl">
            <p className="text-slate-400 font-medium">No records found. Begin scanning to populate history.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {history.slice().reverse().map((item, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={item.timestamp}
                className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-eco-green/30 transition-all group"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 grow-0 shrink-0 border border-slate-200 shadow-inner">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.category} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <History size={24} />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                      item.category === 'Hazardous' ? 'bg-red-100 text-red-600' : 
                      item.category === 'Recyclable' ? 'bg-yellow-100 text-yellow-600' : 'bg-eco-light text-eco-green'
                    }`}>
                      {item.category}
                    </span>
                    <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                      <Calendar size={10} />
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-600 text-sm font-medium mt-1 truncate max-w-md">
                    {item.reason}
                  </p>
                </div>
                <ChevronRight className="text-slate-300 group-hover:text-eco-green transition-colors" />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
