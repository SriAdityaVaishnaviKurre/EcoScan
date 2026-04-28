import { GoogleGenAI, Type } from "@google/genai";
import { ClassificationResult, RouteSuggestion, UserProfile, SmartInsights } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const CLASSIFICATION_PROMPT = `
You are an AI waste management assistant.
Analyze the uploaded image and classify into Wet, Dry, Recyclable, or Hazardous waste.

Rules:
* Choose only one category
* If unsure, return 'Uncertain'
* Keep answers short and clear
`;

export async function classifyWaste(base64Image: string, lang: string = "English"): Promise<ClassificationResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: CLASSIFICATION_PROMPT + `\nRespond in ${lang}.` },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.split(",")[1] || base64Image,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "Wet, Dry, Recyclable, Hazardous, or Uncertain" },
            confidence: { type: Type.STRING, description: "Confidence level as a percentage string" },
            reason: { type: Type.STRING, description: "Short explanation" },
            disposal: { type: Type.STRING, description: "Disposal instructions" },
            tip: { type: Type.STRING, description: "Sustainability tip" },
          },
          required: ["category", "confidence", "reason", "disposal", "tip"],
        },
      },
    });

    return JSON.parse(response.text || "{}") as ClassificationResult;
  } catch (error) {
    throw new Error("ERR_SCAN_FAILED: Analysis pipeline interrupted.");
  }
}

export async function optimizeRoute(location: string, wasteType: string, lang: string = "English"): Promise<RouteSuggestion> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [{ text: `
            You are an AI assistant for smart waste management.
            Based on the user's location (${location}) and waste type (${wasteType}), suggest an optimal sequence of disposal locations.
            Be creative but realistic with point names (e.g., GreenCycle Hub, Urban Compost Center).

            Respond ONLY in JSON. ALL TEXT FIELDS MUST BE IN ${lang}:
            {
              "steps": ["Step 1...", "Step 2..."],
              "reasoning": "Explanation... in ${lang}",
              "benefit": "Environmental benefit... in ${lang}"
            }
          `}]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasoning: { type: Type.STRING },
            benefit: { type: Type.STRING },
          },
          required: ["steps", "reasoning", "benefit"],
        }
      }
    });

    return JSON.parse(response.text || "{}") as RouteSuggestion;
  } catch (error) {
    throw new Error("ERR_ROUTE_FAILED: Navigation mesh unstable.");
  }
}

export async function getSmartInsights(history: ClassificationResult[]): Promise<SmartInsights> {
  const dataSummary = history.map(h => ({ cat: h.category, time: h.timestamp }));
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        parts: [{ text: `
          You are an AI sustainability assistant. 
          Analyze this user waste data: ${JSON.stringify(dataSummary)}
          
          Respond ONLY in JSON:
          {
            "trends": "A short summary of frequency and types",
            "suggestions": ["Specific actionable advice 1", "Specific actionable advice 2"],
            "impact": "Environmental impact insight"
          }
        `}]
      }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trends: { type: Type.STRING },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            impact: { type: Type.STRING },
          },
          required: ["trends", "suggestions", "impact"],
        }
      }
    });

    return JSON.parse(response.text || "{}") as SmartInsights;
  } catch (error) {
    return {
      trends: "Data stream interrupted.",
      suggestions: ["Continue monitoring waste patterns.", "Maintain recycling consistency."],
      impact: "Every action counts towards a cleaner city."
    };
  }
}

export async function chatWithAssistant(
  message: string, 
  history: { role: "user" | "model"; text: string }[],
  profile: UserProfile,
  lang: string = "English"
) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
        { role: "user", parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: `You are EcoScan Assistant. 
        User Context: 
        - Username: ${profile.username}
        - Total Scans: ${profile.totalUploads}
        - Recycling Score: ${profile.recyclingScore}
        - Badges: ${profile.badges.join(", ")}
        
        Keep your tone encouraging, professional, and helpful. Focus on sustainability.
        IMPORTANT: Respond ONLY in ${lang}.`,
      },
    });

    return response.text;
  } catch (error) {
    throw new Error("ERR_COMM_FAILED: Neural link dropped.");
  }
}
