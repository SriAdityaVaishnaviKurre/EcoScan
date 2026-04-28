import React from "react";
import { UserProfile, BADGES } from "../types";
import { Award, TrendingUp, BarChart3, Download, User as UserIcon } from "lucide-react";
import { jsPDF } from "jspdf";

interface ProfileDashboardProps {
  profile: UserProfile;
}

export const ProfileDashboard: React.FC<ProfileDashboardProps> = ({ profile }) => {
  const generateCertificate = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.setTextColor(21, 128, 61); // eco-green
    doc.text("ECO CERTIFICATE", 105, 50, { align: "center" });
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("Presented To:", 105, 80, { align: "center" });
    
    doc.setFontSize(24);
    doc.text(profile.username.toUpperCase(), 105, 95, { align: "center" });
    
    doc.setFontSize(14);
    doc.text("In recognition of your outstanding commitment to", 105, 120, { align: "center" });
    doc.text("Smart Waste Management & Sustainability Protocols.", 105, 130, { align: "center" });
    
    doc.setFontSize(12);
    doc.text(`Total Scans: ${profile.totalUploads}`, 105, 150, { align: "center" });
    doc.text(`Eco Score: ${profile.recyclingScore}`, 105, 160, { align: "center" });
    
    doc.setFont("helvetica", "italic");
    doc.text("Certified by EcoScan Intelligent Systems", 105, 190, { align: "center" });
    
    doc.save(`EcoCert_${profile.username}.pdf`);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 text-slate-100 -mr-8 -mt-8">
          <UserIcon size={160} />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-eco-green text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-100">
              <UserIcon size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-slate-800">{profile.username}</h2>
              <p className="text-sm font-bold text-eco-green uppercase tracking-widest">Citizen Ecologist</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                <BarChart3 size={14} />
                <span className="text-[10px] font-bold uppercase">Total Scans</span>
              </div>
              <p className="text-2xl font-black text-slate-800">{profile.totalUploads}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2 text-slate-400 mb-1">
                <TrendingUp size={14} />
                <span className="text-[10px] font-bold uppercase">Recycling Score</span>
              </div>
              <p className="text-2xl font-black text-eco-green">{profile.recyclingScore}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Award className="text-eco-green" size={20} />
          Achievements & Badges
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BADGES.map(badge => {
            const hasBadge = profile.badges.includes(badge.id);
            return (
              <div 
                key={badge.id}
                className={`p-6 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                  hasBadge 
                    ? "border-eco-green bg-eco-light/30 shadow-md" 
                    : "border-slate-100 bg-slate-50 opacity-50 gray-scale"
                }`}
              >
                <span className="text-4xl">{badge.icon}</span>
                <div>
                  <p className="font-bold text-slate-800 text-sm leading-tight">{badge.name}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">
                    {hasBadge ? "Unlocked" : `Locked: ${badge.requirement} Scans`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button 
        onClick={generateCertificate}
        className="w-full h-16 flex items-center justify-center gap-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
      >
        <Download size={20} />
        Download Eco Certification
      </button>
    </div>
  );
};
