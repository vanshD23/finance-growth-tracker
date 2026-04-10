import { useState, useRef, useEffect } from "react";
import { Send, MessageCircle, RotateCcw } from "lucide-react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Markdown from "react-markdown";

const chatTransport = new DefaultChatTransport({
  api: "/api/agent/chat",
});

const QUICK_PROMPTS = [
  "How much should I save monthly to retire at 30?",
  "Best investment strategies for someone my age?",
  "How to grow my content income to $10K/month?",
  "What side hustles can I start today?",
  "Roth IRA vs traditional 401k — which is better?",
  "How do I build multiple income streams?",
];

export default function AvaPage() {
  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport: chatTransport,
    onError: (err) => {
      console.error("Chat error:", err);
    },
  });
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const isLoading = status === "streaming" || status === "submitted";

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = (text: string) => {
    if (!text.trim() || isLoading) return;
    sendMessage({ text: text.trim() });
    setInput("");
  };

  const getMessageText = (msg: any): string => {
    if (msg.parts && msg.parts.length > 0) {
      return msg.parts
        .filter((p: any) => p.type === "text")
        .map((p: any) => p.text)
        .join("");
    }
    if (msg.content) return msg.content;
    return "";
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="px-6 py-4 border-b border-[#ECECEC] flex items-center justify-between flex-shrink-0 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#1A1A1A] flex items-center justify-center"><MessageCircle size={14} color="white" /></div>
          <div>
            <p className="text-sm font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>Ava</p>
            <p className="text-[11px] text-[#8A8A8A]">Financial advisor and business coach</p>
          </div>
        </div>
        <button onClick={() => setMessages([])} className="flex items-center gap-1.5 text-[11px] text-[#8A8A8A] px-2 py-1 rounded hover:bg-[#F5F5F3]"><RotateCcw size={11} /> Clear</button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {messages.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
            <div>
              <p className="text-lg font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>Ask Ava anything</p>
              <p className="text-xs text-[#8A8A8A] mt-1">Finance, investing, side hustles, content growth</p>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full max-w-md">
              {QUICK_PROMPTS.map(p => (
                <button key={p} onClick={() => handleSend(p)} className="text-left p-3 rounded-lg text-[12px] bg-white border border-[#ECECEC] text-[#6A6A6A] hover:border-[#D8D8D8] transition-colors">{p}</button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="mx-auto max-w-md p-3 rounded-lg bg-red-50 text-red-600 text-xs text-center">
            Something went wrong. Please try again.
          </div>
        )}

        {messages.map(msg => {
          const text = getMessageText(msg);
          if (!text && msg.role === "assistant") return null;
          return (
            <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && <div className="w-6 h-6 rounded bg-[#1A1A1A] flex-shrink-0 flex items-center justify-center mt-0.5"><MessageCircle size={10} color="white" /></div>}
              <div className="max-w-[75%] px-4 py-3 text-[13px] leading-relaxed" style={{
                background: msg.role === "user" ? "#1A1A1A" : "#FFFFFF",
                color: msg.role === "user" ? "#FFFFFF" : "#1A1A1A",
                border: msg.role === "assistant" ? "1px solid #ECECEC" : "none",
                borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "4px 16px 16px 16px",
              }}>
                {msg.role === "assistant" ? (
                  <div className="ava-markdown">
                    <Markdown>{text}</Markdown>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{text}</div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (messages.length === 0 || messages[messages.length - 1]?.role === "user") && (
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded bg-[#1A1A1A] flex-shrink-0 flex items-center justify-center"><MessageCircle size={10} color="white" /></div>
            <div className="px-4 py-3 bg-white border border-[#ECECEC]" style={{ borderRadius: "4px 16px 16px 16px" }}>
              <div className="flex gap-1">{[0, 1, 2].map(i => <div key={i} className="w-1 h-1 rounded-full bg-[#C4A7A7] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-6 py-4 border-t border-[#ECECEC] flex-shrink-0 bg-white">
        <div className="flex gap-3">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend(input)} placeholder="Ask about money, business, growth..." disabled={isLoading}
            className="flex-1 px-4 py-2.5 rounded-lg text-[13px] outline-none bg-[#FAFAF8] border border-[#ECECEC] focus:border-[#D8D8D8] transition-colors" />
          <button onClick={() => handleSend(input)} disabled={isLoading || !input.trim()} className="w-10 h-10 rounded-lg bg-[#1A1A1A] flex items-center justify-center disabled:opacity-30 transition-opacity">
            <Send size={14} color="white" />
          </button>
        </div>
      </div>
    </div>
  );
}
