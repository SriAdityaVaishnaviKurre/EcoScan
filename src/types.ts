export type WasteCategory = "Wet" | "Dry" | "Recyclable" | "Hazardous" | "Uncertain";

export interface ClassificationResult {
  category: WasteCategory;
  confidence: string;
  reason: string;
  disposal: string;
  tip: string;
  timestamp: number;
  imageUrl?: string;
}

export interface UserProfile {
  username: string;
  totalUploads: number;
  recyclingScore: number;
  badges: string[];
  carbonSaved: number; // in kg
  energySaved: number; // in kWh
  history: ClassificationResult[];
}

export interface RouteSuggestion {
  steps: string[];
  reasoning: string;
  benefit: string;
}

export interface SmartInsights {
  trends: string;
  suggestions: string[];
  impact: string;
}

export const BADGES = [
  { id: "beginner", name: "Beginner Recycler", requirement: 1, icon: "🌱" },
  { id: "warrior", name: "Eco Warrior", requirement: 10, icon: "⚔️" },
  { id: "expert", name: "Recycling Expert", requirement: 25, icon: "🏆" },
];

export const CATEGORY_IMPACT: Record<WasteCategory, { co2: number; energy: number }> = {
  Wet: { co2: 0.5, energy: 0.2 },
  Dry: { co2: 1.2, energy: 1.5 },
  Recyclable: { co2: 2.5, energy: 4.0 },
  Hazardous: { co2: 5.0, energy: 2.0 },
  Uncertain: { co2: 0.1, energy: 0.1 },
};
