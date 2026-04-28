import React from "react";
import { ClassificationResult, WasteCategory } from "../types";
import { AlertTriangle, Leaf, Recycle, Trash, HelpCircle, ShieldAlert } from "lucide-react";
import { cn } from "../lib/utils";
import { motion } from "motion/react";

interface ResultCardProps {
  result: ClassificationResult;
}

const CATEGORY_MAP: Record<WasteCategory, { color: string; icon: any; bg: string; border: string }> = {
  Wet: { color: "text-waste-wet", icon: Leaf, bg: "bg-green-50", border: "border-green-200" },
  Dry: { color: "text-waste-dry", icon: Trash, bg: "bg-blue-50", border: "border-blue-200" },
  Recyclable: { color: "text-waste-recyclable", icon: Recycle, bg: "bg-yellow-50", border: "border-yellow-200" },
  Hazardous: { color: "text-waste-hazardous", icon: ShieldAlert, bg: "bg-red-50", border: "border-red-200" },
  Uncertain: { color: "text-waste-uncertain", icon: HelpCircle, bg: "bg-slate-50", border: "border-slate-200" },
};

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const meta = CATEGORY_MAP[result.category] || CATEGORY_MAP.Uncertain;
  const Icon = meta.icon;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white border rounded-3xl p-8 shadow-xl shadow-slate-200/50 relative overflow-hidden"
    >
      <div className={cn("absolute top-0 right-0 -mr-8 -mt-8 w-48 h-48 opacity-5", meta.color)}>
        <Icon size={192} />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-slate-100">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Analysis Result</p>
          <div className="flex items-center gap-4">
            <div className={cn("p-4 rounded-2xl", meta.bg)}>
              <Icon className={cn("w-12 h-12", meta.color)} />
            </div>
            <h2 className={cn("text-5xl font-extrabold tracking-tight", meta.color)}>
              {result.category}
            </h2>
          </div>
        </div>
        <div className="bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 min-w-[200px]">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 text-center">Confidence</p>
          <p className="text-4xl font-bold text-slate-800 text-center">{result.confidence}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-8">
          <section>
            <h3 className="text-sm font-bold uppercase text-slate-800 mb-3 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-eco-green" />
              Why this category?
            </h3>
            <p className="text-slate-600 leading-relaxed text-lg font-medium italic pl-5 border-l-2 border-slate-100">
              "{result.reason}"
            </p>
          </section>

          <section>
            <div className="bg-eco-light/50 p-6 rounded-2xl border border-eco-green/10">
              <h3 className="text-sm font-bold uppercase text-eco-green mb-3 flex items-center gap-2">
                <Leaf size={16} />
                Environmental Tip
              </h3>
              <p className="text-eco-dark font-medium leading-relaxed">{result.tip}</p>
            </div>
          </section>
        </div>

        <div className={cn("border-2 rounded-2xl p-8 flex flex-col justify-center", meta.border, meta.bg)}>
          <h3 className="text-sm font-bold uppercase text-slate-800 mb-6 flex items-center gap-2">
            <AlertTriangle className={meta.color} size={18} />
            Safe Disposal Protocol
          </h3>
          <div className="bg-white/80 p-6 rounded-xl shadow-sm border border-white">
            <p className="text-2xl font-bold text-slate-900 leading-tight">
              {result.disposal}
            </p>
          </div>
          <div className="mt-8 flex items-center justify-between text-[11px] text-slate-400 font-medium tracking-tight">
            <span>SCANNED AT: {new Date().toLocaleTimeString()}</span>
            <span className="px-2 py-1 bg-white rounded-md shadow-sm">ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
