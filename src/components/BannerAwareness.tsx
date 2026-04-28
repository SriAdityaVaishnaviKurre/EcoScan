import React, { useState, useEffect } from "react";
import { UserProfile } from "../types";
import { Sparkles, X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BannerAwarenessProps {
  profile: UserProfile;
}

const MESSAGES = [
  "City Alert: Plastic accumulation in Sector 4 is high. Prefer glass alternatives.",
  "Did you know? Recycling one aluminum can saves enough energy to run a TV for 3 hours.",
  "Sustainability Tip: Rinse your recyclables to prevent contamination.",
  "Eco Status: You've saved 5kg of CO2 this month! Keep it up.",
];

export const BannerAwareness: React.FC<BannerAwarenessProps> = ({ profile }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % MESSAGES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shadow-xl z-50 fixed top-0 left-0 right-0"
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex items-center justify-center p-1.5 bg-eco-accent rounded-lg text-white shadow-lg">
            <Sparkles size={16} />
          </div>
          <p className="text-sm font-bold tracking-tight truncate whitespace-nowrap">
            {MESSAGES[msgIdx]}
          </p>
        </div>
        
        <div className="flex items-center gap-4 shrink-0 grow-0">
          <button className="hidden md:flex items-center gap-1 text-[10px] font-black uppercase text-eco-accent hover:text-white transition-colors">
            Learn More
            <ArrowRight size={12} />
          </button>
          <button 
            onClick={() => setIsVisible(false)}
            className="p-1 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
