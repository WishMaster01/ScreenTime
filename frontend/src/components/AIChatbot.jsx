import { Bot, Send, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { useAppContext } from "../context/AppContext.jsx";

const starters = ["A family movie this weekend", "Best thriller after 7 PM", "Comedy under ₹500"];

const AIChatbot = () => {
  const { axios, getToken, user } = useAppContext();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", content: "Tell me your mood, budget, language, city, or preferred time." }]);

  const send = async (text = input) => {
    const message = text.trim();
    if (!message || loading) return;
    const next = [...messages, { role: "user", content: message }];
    setMessages(next); setInput(""); setLoading(true);
    try {
      const token = user ? await getToken() : null;
      const { data } = await axios.post("/api/ai/movie-assistant", { message, history: messages.slice(-8) }, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      setMessages([...next, { role: "assistant", content: data.answer || data.message }]);
    } catch (error) {
      setMessages([...next, { role: "assistant", content: error.response?.data?.message || "I’m unavailable right now. Please try again." }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70]">
      {open && <div className="mb-3 w-[min(92vw,380px)] h-[560px] rounded-3xl border border-white/10 bg-zinc-950/95 shadow-2xl shadow-primary/20 backdrop-blur-xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/10 flex items-center justify-between"><div className="flex gap-3 items-center"><span className="p-2 rounded-xl bg-primary/15"><Sparkles className="text-primary w-5" /></span><div><p className="font-semibold">Movie Concierge</p><p className="text-xs text-emerald-400">Catalog-aware assistant</p></div></div><button onClick={() => setOpen(false)} aria-label="Close assistant"><X /></button></div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">{messages.map((message, index) => <div key={index} className={`max-w-[85%] p-3 rounded-2xl text-sm ${message.role === "user" ? "ml-auto bg-primary text-white rounded-br-sm" : "bg-white/8 text-gray-200 rounded-bl-sm"}`}>{message.content}</div>)}{loading && <div className="text-sm text-gray-400 animate-pulse">Finding the best options…</div>}</div>
        {messages.length === 1 && <div className="px-4 flex flex-wrap gap-2">{starters.map((item) => <button key={item} onClick={() => send(item)} className="text-xs border border-white/10 rounded-full px-3 py-1.5 hover:border-primary">{item}</button>)}</div>}
        <div className="p-4 flex gap-2"><input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && send()} placeholder="Ask about a movie…" className="flex-1 bg-white/8 border border-white/10 rounded-xl px-3 outline-none focus:border-primary" /><button onClick={() => send()} className="p-3 rounded-xl bg-primary" aria-label="Send"><Send className="w-5" /></button></div>
      </div>}
      <button onClick={() => setOpen((value) => !value)} className="ml-auto w-14 h-14 rounded-full bg-gradient-to-br from-primary to-violet-600 shadow-lg shadow-primary/30 grid place-items-center" aria-label="Open movie assistant"><Bot /></button>
    </div>
  );
};

export default AIChatbot;
