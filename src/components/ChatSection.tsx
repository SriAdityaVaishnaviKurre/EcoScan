import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, MessageCircle } from "lucide-react";
import { chatWithAssistant } from "../services/gemini";
import { cn } from "../lib/utils";
import { UserProfile } from "../types";

interface Message {
  role: "user" | "model";
  text: string;
}

interface ChatSectionProps {
  profile: UserProfile;
  lang?: string;
}

export const ChatSection: React.FC<ChatSectionProps> = ({ profile, lang = "English" }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: "model", text: `Hello ${profile.username}! I'm your EcoScan assistant. How can I help you manage your waste more sustainably today?` }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await chatWithAssistant(userMsg, messages, profile, lang);
      setMessages(prev => [...prev, { role: "model", text: response || "I'm having trouble connecting right now. Please try again soon." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: "model", text: "Sorry, I lost my connection to the sustainability grid. Could you repeat that?" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col h-[500px] bg-white border border-slate-200 rounded-2xl shadow-lg shadow-slate-100 overflow-hidden">
      {/* Header */}
      <div className="bg-eco-light p-4 flex items-center gap-3 border-b border-slate-100">
        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-eco-green shadow-sm">
          <Bot size={24} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">Eco-Assistant</h3>
          <p className="text-[10px] uppercase font-bold text-eco-green">Online & Ready</p>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30 custom-scrollbar"
      >
        {messages.map((msg, idx) => (
          <div 
            key={idx}
            className={cn(
              "flex items-start gap-3 max-w-[90%]",
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white shadow-sm",
              msg.role === "user" ? "bg-eco-green" : "bg-slate-800"
            )}>
              {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={cn(
              "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
              msg.role === "user" 
                ? "bg-eco-green text-white rounded-tr-none" 
                : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
            )}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3 max-w-[90%] mr-auto">
            <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center bg-slate-800 text-white shadow-sm">
              <Bot size={16} />
            </div>
            <div className="p-4 bg-white border border-slate-100 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce [animation-delay:-.15s]" />
                <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce [animation-delay:-.3s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-100">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about recycling, composting..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 text-sm focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none transition-all placeholder:text-slate-400"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3 bg-eco-green text-white rounded-xl hover:bg-eco-dark transition-all shadow-md disabled:opacity-50 disabled:shadow-none"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};
