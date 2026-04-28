import React from "react";
import { UserProfile } from "../types";
import { Trophy, Medal, Star, ArrowUpRight } from "lucide-react";

interface LeaderboardSectionProps {
  currentProfile: UserProfile;
}

interface LeaderboardEntry {
  username: string;
  score: number;
  scans: number;
  trend: string;
  isUser: boolean;
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { username: "EcoWarrior_Zen", score: 14500, scans: 124, trend: "up", isUser: false },
  { username: "GreenMachine", score: 12200, scans: 98, trend: "up", isUser: false },
  { username: "PlanetSaver_X", score: 9800, scans: 87, trend: "down", isUser: false },
  { username: "RecycleKing", score: 8500, scans: 72, trend: "up", isUser: false },
];

export const LeaderboardSection: React.FC<LeaderboardSectionProps> = ({ currentProfile }) => {
  const users: LeaderboardEntry[] = [
    ...MOCK_LEADERBOARD,
    { 
      username: currentProfile.username, 
      score: currentProfile.recyclingScore, 
      scans: currentProfile.totalUploads, 
      trend: "up", 
      isUser: true 
    }
  ].sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-8">
      <div className="bg-eco-green text-white p-8 rounded-[32px] shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 text-white/10 -mr-8 -mt-8">
          <Trophy size={160} />
        </div>
        <div className="relative z-10">
          <h2 className="text-3xl font-extrabold mb-2">Community Hall of Fame</h2>
          <p className="text-eco-light/80 font-medium">Join the thousands of citizens making our city smarter and greener.</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Medal size={18} className="text-yellow-500" />
            Top Contributors
          </h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Rankings</span>
        </div>

        <div className="divide-y divide-slate-50">
          {users.map((user, idx) => (
            <div 
              key={user.username}
              className={`p-6 flex items-center gap-4 transition-all hover:bg-slate-50 ${user.isUser ? "bg-eco-light/30 border-l-4 border-eco-green" : ""}`}
            >
              <div className="w-10 h-10 flex items-center justify-center font-black text-xl italic shrink-0">
                {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-slate-800">{user.username}</p>
                  {user.isUser && <span className="bg-eco-green text-white text-[8px] px-1.5 py-0.5 rounded font-bold uppercase">You</span>}
                </div>
                <p className="text-xs text-slate-400 font-medium">{user.scans} Scans Completed</p>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-1 text-eco-green font-black text-lg">
                  <Star size={14} fill="currentColor" />
                  {user.score.toLocaleString()}
                </div>
                <div className="flex items-center justify-end gap-1 text-[10px] font-bold text-slate-400 uppercase">
                  <span>Eco Score</span>
                  <ArrowUpRight size={10} className={user.trend === "up" ? "text-eco-green" : "text-red-400"} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
