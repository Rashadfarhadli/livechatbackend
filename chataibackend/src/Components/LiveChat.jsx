import { useState, useRef, useEffect } from "react";

const LOGO_URL = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR98P4A3t-VIKjKxT4SI-1Z1zFMAdbaAHMTqA&s"; 

export default function LiveChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const [tawkOpen, setTawkOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false); // Yeni state

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    // Əgər input boşdursa və ya artıq cavab gözlənilirsə, göndərmə
    if (!input.trim() || isWaitingForResponse) return;

    const userText = input;

    const chatHistory = messages.map(m => ({
      role: m.from === "user" ? "user" : "assistant",
      content: m.text
    }));

    setMessages(prev => [...prev, { text: userText, from: "user" }]);
    setInput("");
    setIsTyping(true);
    setIsWaitingForResponse(true); // İndi input deaktiv olur

    try {
      const res = await fetch("https://livechat-6u24.vercel.app/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userText, 
          history: chatHistory 
        })
      });
      
      const data = await res.json();
      setIsTyping(false);

      setMessages(prev => [...prev, { 
        text: data.reply, 
        from: "bot", 
        mapLink: data.mapLink 
      }]);

      if (data.redirect === true) {
        setTimeout(() => setTawkOpen(true), 1500);
      }

    } catch (error) {
      setIsTyping(false);
      setMessages(prev => [...prev, { text: "Bağlantı xətası.", from: "bot" }]);
    } finally {
      setIsWaitingForResponse(false); // Cavab gəldi, input yenidən aktiv olur
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 font-sans tracking-tight text-slate-900">
      
      {/* 🔘 Main Trigger Button (AI Pulsing Style) */}
      <button
        onClick={() => setOpen(!open)}
        className={`group relative w-16 h-16 rounded-full shadow-[0_8px_30px_rgba(30,64,175,0.3)] flex items-center justify-center transition-all duration-500 ease-in-out transform hover:scale-110 active:scale-95 ${
          open ? "bg-white ring-1 ring-slate-100" : "bg-blue-800"
        }`}
      >
        {/* AI Ping/Pulse Effekti (Yalnız bağlı olanda) */}
        {!open && (
          <>
            <span className="absolute inset-0 rounded-full bg-blue-600 animate-ping opacity-20"></span>
            <span className="absolute inset-0 rounded-full bg-blue-700 animate-pulse opacity-30"></span>
          </>
        )}

        {open ? (
          <svg className="w-6 h-6 text-slate-500 transition-transform duration-300 rotate-0 group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <img src={LOGO_URL} alt="Techbar" className="w-9 h-9 object-contain brightness-110 relative z-10" />
        )}
      </button>

      {/* 💬 Premium Chat Window */}
      {open && (
        <div className="absolute bottom-24 right-0 w-[380px] h-[600px] bg-white/95 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500 border border-slate-200/50">
          
          {/* Header */}
          <div className="p-6 pb-4 flex items-center gap-4">
            <div className="relative">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 shadow-sm">
                    <img src={LOGO_URL} alt="Logo" className="w-8 h-8 object-contain" />
                </div>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-white rounded-full"></span>
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-[17px] text-slate-800 tracking-tight">Techbar Concierge</h3>
              <p className="text-[12px] text-slate-400 font-medium">
                {isWaitingForResponse ? "Cavab gözlənilir..." : "Həmişə onlayn"}
              </p>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 px-6 overflow-y-auto space-y-4 bg-transparent custom-scrollbar">
            {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40 grayscale">
                    <div className="p-4 bg-slate-50 rounded-full italic text-xl font-serif">"T"</div>
                    <p className="text-sm font-medium max-w-[180px]">Sizə necə xidmət edə bilərik?</p>
                </div>
            )}
            
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"} animate-in slide-in-from-bottom-2 duration-300`}>
                <div className={`flex flex-col gap-3 max-w-[85%] ${msg.from === "user" ? "items-end" : "items-start"}`}>
                  <div className={`py-3 px-4 rounded-[1.25rem] text-[14px] leading-[1.5] shadow-sm ${
                    msg.from === "user" 
                      ? "bg-black text-white rounded-tr-none shadow-black/10" 
                      : "bg-[#F2F2F7] text-slate-800 rounded-tl-none"
                  }`}>
                    {msg.text}
                  </div>
                  
                  {msg.mapLink && (
                    <a 
                      href={msg.mapLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-white border border-slate-200 text-slate-800 text-[13px] py-2.5 px-5 rounded-xl flex items-center gap-2 hover:bg-slate-50 transition-all font-semibold shadow-sm active:scale-95"
                    >
                      <span className="text-red-500">📍</span> Yerimizi xəritədə gör
                    </a>
                  )}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-[#F2F2F7] py-3 px-5 rounded-full text-xs text-slate-400 font-medium">Düşünür...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area - Deaktiv olma şərti əlavə edildi */}
          <div className="p-6 pt-2 bg-white/50">
            <div className={`relative flex items-center bg-[#F2F2F7] rounded-2xl p-1 transition-all ${
              isWaitingForResponse ? "opacity-50" : "focus-within:ring-2 focus-within:ring-slate-200"
            }`}>
                <input 
                  type="text" 
                  className="flex-1 bg-transparent border-none px-4 py-3 text-[14px] outline-none placeholder:text-slate-400 font-medium disabled:cursor-not-allowed" 
                  placeholder={isWaitingForResponse ? "Cavab gözlənilir..." : "Bir sual yazın..."}
                  value={input} 
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !isWaitingForResponse && handleSend()}
                  disabled={isWaitingForResponse} // AI cavab verənə qədər input deaktiv
                />
                <button 
                  onClick={handleSend} 
                  disabled={isWaitingForResponse || !input.trim()}
                  className={`bg-black text-white w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-90 shrink-0 shadow-lg shadow-black/10 ${
                    isWaitingForResponse || !input.trim() 
                      ? "opacity-40 cursor-not-allowed" 
                      : "hover:opacity-80"
                  }`}
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" /></svg>
                </button>
            </div>
            <p className="text-[10px] text-center text-slate-300 mt-4 font-medium uppercase tracking-widest">
              {isWaitingForResponse ? "Zəhmət olmasa gözləyin..." : "Powered by Techbar AI"}
            </p>
          </div>

          {/* Tawk.to Full Screen Integration */}
          {tawkOpen && (
            <div className="absolute inset-0 bg-white z-50 flex flex-col animate-in slide-in-from-right duration-500">
              <div className="px-6 py-4 flex justify-between items-center border-b border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">Live Agent</span>
                <button onClick={() => setTawkOpen(false)} className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors">×</button>
              </div>
              <iframe src="https://tawk.to/chat/688532acdb7610192eeaba07/1j144rsen" className="flex-1 w-full" frameBorder="0"></iframe>
            </div>
          )}
        </div>
      )}
    </div>
  );
}