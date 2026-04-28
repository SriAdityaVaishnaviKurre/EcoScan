import React, { useState, useEffect } from "react";
import { Mic, MicOff, Volume2, Loader2, Zap } from "lucide-react";
import { chatWithAssistant } from "../services/gemini";
import { UserProfile } from "../types";
import { cn } from "../lib/utils";

interface VoiceAssistantProps {
  profile: UserProfile;
  lang?: string;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ profile, lang = "English" }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "English" ? "en-US" : 
                       lang === "Spanish" ? "es-ES" :
                       lang === "French" ? "fr-FR" :
                       lang === "German" ? "de-DE" :
                       lang === "Hindi" ? "hi-IN" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (e: any) => setError("Audio ingestion failure: " + e.error);

    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      await processVoiceQuery(text);
    };

    recognition.start();
  };

  const processVoiceQuery = async (query: string) => {
    setLoading(true);
    try {
      const data = await chatWithAssistant(query, [], profile, lang);
      setResponse(data || "System timeout.");
      speakResponse(data || "");
    } catch (e) {
      setError("Cloud downlink failure.");
    } finally {
      setLoading(false);
    }
  };

  const speakResponse = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.1;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Volume2 size={16} className="text-eco-green" />
          Voice Protocol
        </h3>
        {isListening && (
          <div className="flex gap-1">
            <div className="w-1 h-3 bg-eco-green animate-bounce" />
            <div className="w-1 h-3 bg-eco-green animate-bounce [animation-delay:0.1s]" />
            <div className="w-1 h-3 bg-eco-green animate-bounce [animation-delay:0.2s]" />
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-6 py-4">
        <button 
          onClick={startListening}
          disabled={loading || isListening}
          className={cn(
            "w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg",
            isListening ? "bg-red-500 scale-110 shadow-red-200" : "bg-eco-green hover:bg-eco-dark shadow-emerald-100"
          )}
        >
          {loading ? (
            <Loader2 className="text-white animate-spin" size={32} />
          ) : isListening ? (
            <MicOff className="text-white" size={32} />
          ) : (
            <Mic className="text-white" size={32} />
          )}
        </button>
        
        <div className="text-center space-y-2">
          {transcript && (
            <p className="text-sm text-slate-500 font-medium italic">"{transcript}"</p>
          )}
          {response && !loading && (
            <div className="bg-white p-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              {response}
            </div>
          )}
          {!transcript && !loading && (
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Awaiting Voice Input</p>
          )}
        </div>
      </div>
    </div>
  );
};
