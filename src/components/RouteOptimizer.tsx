import React, { useState } from "react";
import { optimizeRoute } from "../services/gemini";
import { RouteSuggestion } from "../types";
import { MapPin, Navigation, Info, ArrowRight, Zap } from "lucide-react";
import { cn } from "../lib/utils";

export const RouteOptimizer: React.FC<{ lang?: string }> = ({ lang = "English" }) => {
  const [location, setLocation] = useState("");
  const [wasteType, setWasteType] = useState("Mixed");
  const [suggestion, setSuggestion] = useState<RouteSuggestion | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleOptimize = async () => {
    if (!location.trim()) return;
    setIsLoading(true);
    try {
      const data = await optimizeRoute(location, wasteType, lang);
      setSuggestion(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Navigation className="text-eco-green" size={20} />
          Route Optimization
        </h2>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400">Manual Location Profile</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="text" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter current sector (e.g., Downtown, Sector 7)..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-eco-green transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-slate-400">Waste Signature Type</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-eco-green transition-all appearance-none"
              value={wasteType}
              onChange={(e) => setWasteType(e.target.value)}
            >
              <option value="Mixed">Mixed Bio-Matter</option>
              <option value="Plastic/Recyclable">High-Density Polymers</option>
              <option value="Wet/Organic">Organic Decomposition</option>
              <option value="Hazardous">Hazardous/Electronic</option>
            </select>
          </div>

          <button 
            onClick={handleOptimize}
            disabled={isLoading || !location.trim()}
            className="w-full py-4 bg-eco-green text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-eco-dark transition-all shadow-md disabled:opacity-50"
          >
            {isLoading ? "Calculating Optimal Trajectory..." : (
              <>
                <Zap size={18} />
                Calculate Route
              </>
            )}
          </button>
        </div>
      </div>

      {suggestion && (
        <div className="space-y-6">
          <div className="bg-eco-dark text-white p-8 rounded-3xl shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <Navigation size={20} className="text-eco-accent" />
                Optimized Sequence
              </h3>
              <span className="text-[10px] font-bold bg-white/10 px-2 py-1 rounded">VIRTUAL_MAP_GEN</span>
            </div>

            <div className="space-y-4">
              {suggestion.steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{step}</p>
                    {idx < suggestion.steps.length - 1 && (
                      <div className="mt-3 flex justify-center">
                        <ArrowRight size={16} className="text-white/20" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                <Info size={12} />
                Strategic Reasoning
              </h4>
              <p className="text-slate-600 text-sm italic">"{suggestion.reasoning}"</p>
            </div>
            <div className="bg-eco-light/50 p-6 rounded-2xl border border-eco-green/10">
              <h4 className="text-[10px] font-bold text-eco-green uppercase mb-2 flex items-center gap-1">
                <Zap size={12} />
                Eco Benefit
              </h4>
              <p className="text-eco-dark text-sm font-semibold">{suggestion.benefit}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
