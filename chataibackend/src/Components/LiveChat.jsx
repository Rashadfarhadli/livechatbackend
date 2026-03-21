import { useState, useRef, useEffect } from "react";

// 🖼️ BURA ÖZ LOQO LİNKİNİ (URL) YAPIŞDIR:
const LOGO_URL = "https://upload.wikimedia.org/wikipedia/commons/a/ab/Android_O_Preview_Logo.png"; 
// Nümunə üçün Android loqosu qoyulub, bura öz Techbar loqo linkini qoy.

export default function LiveChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const [tawkOpen, setTawkOpen] = useState(false);

  // Avtomatik aşağı skroll etmək üçün
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

const handleSend = async () => {
    if (!input.trim()) return;
    const userText = input;
    const newMsg = { text: userText, from: "user" };
    setMessages(prev => [...prev, newMsg]);
    setInput("");

    try {
      const res = await fetch("https://livechattt.vercel.app/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText })
      });
      const data = await res.json();

      // Botun cavabını göstər
      setMessages(prev => [...prev, { text: data.reply, from: "bot" }]);

      // --- AVTOMATİK OPERATORA KEÇİD ---
      if (data.redirect === true) {
        setTimeout(() => {
          setTawkOpen(true); // Tawk.to iframe-ini avtomatik açır
        }, 1500); // 1.5 saniyə sonra açılır ki, müştəri mesajı oxuya bilsin
      }

    } catch {
      setMessages(prev => [...prev, { text: "Serverlə əlaqə kəsildi.", from: "bot" }]);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans antialiased text-gray-900">
      
      {/* 🔘 Əsas Yumru Düymə (Trigger) */}
      <button
        onClick={() => setOpen(!open)}
        className={`w-16 h-16 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.2)] flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 ${
          open ? "bg-white rotate-90" : "bg-blue-600"
        }`}
      >
        {open ? (
          <span className="text-gray-600 text-3xl font-light">×</span>
        ) : (
          <img 
            src={LOGO_URL} 
            alt="Logo" 
            className="w-10 h-10 object-contain rounded-full" 
            // Əgər URL səhv olsa, standart ikon çıxacaq:
            onError={(e) => {
              e.target.onerror = null; 
              e.target.src = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR98P4A3t-VIKjKxT4SI-1Z1zFMAdbaAHMTqA&s";
              e.target.className = "w-8 h-8 opacity-80";
            }} 
          />
        )}
      </button>

      {/* 💬 Çat Pəncərəsi (Müasir Apple Stili) */}
      {open && (
        <div className="absolute bottom-20 right-0 w-[350px] h-[520px] bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-10 duration-300 border border-gray-100">
          
          {/* 🎩 Header (Başlıq) */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-5 text-white flex items-center gap-3 shadow-md border-b border-blue-700/50">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-inner overflow-hidden">
                <img 
                  src={LOGO_URL} 
                  alt="Techbar" 
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    e.target.onerror = null; 
                    e.target.src = "https://cdn-icons-png.flaticon.com/512/5962/5962463.png";
                  }}
                />
            </div>
            <div>
              <h3 className="font-bold text-base leading-none">Techbar Support</h3>
              <p className="text-[11px] text-blue-100 mt-1 flex items-center gap-1.5">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                Onlayn • Sənə kömək etməyə hazırıq
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="ml-auto text-3xl font-extralight opacity-70 hover:opacity-100 transition-opacity">×</button>
          </div>

          {/* 📬 Mesaj Sahəsi */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#F9FBFC]">
            {messages.length === 0 && (
                <div className="text-center mt-12 px-6">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200">
                        <img src={LOGO_URL} alt="Logo" className="w-10 h-10 object-contain opacity-50" onError={(e) => e.target.style.display='none'}/>
                    </div>
                    <p className="text-gray-500 text-sm font-medium">Techbar Bot-a xoş gəlmisiniz!</p>
                    <p className="text-gray-400 text-xs mt-1">Hər hansı bir məhsulun qiymətini və ya ünvanımızı soruşa bilərsiniz.</p>
                </div>
            )}
            
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`p-3.5 px-4 rounded-2xl text-[13px] leading-relaxed shadow-sm max-w-[80%] break-words ${
                  msg.from === "user" 
                    ? "bg-blue-600 text-white rounded-br-none font-medium" 
                    : "bg-white text-gray-700 border border-gray-100 rounded-tl-none font-medium"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* ⌨️ Mesaj Yazma Yeri */}
          <div className="p-4 bg-white border-t border-gray-100 flex items-center gap-2.5 shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
            <input 
              type="text" 
              className="flex-1 bg-gray-100 border border-gray-200 rounded-full px-5 py-3 text-sm focus:ring-2 focus:ring-blue-300 focus:bg-white focus:border-blue-400 outline-none transition-all duration-200 placeholder:text-gray-400" 
              placeholder="Mesajınızı bura yazın..."
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()} 
            />
            <button 
              onClick={handleSend} 
              className="bg-blue-600 text-white w-11 h-11 rounded-full flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30 active:scale-90 shrink-0"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current rotate-45 relative right-0.5">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>

          {/* 🎧 Tawk.to İnteqrasiyası */}
          {tawkOpen && (
            <div className="absolute inset-0 bg-white z-50 flex flex-col animate-in fade-in duration-300">
              <div className="p-4 bg-gray-100 flex justify-between items-center text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-200">
                <span>Canlı Operator</span>
                <button onClick={() => setTawkOpen(false)} className="text-red-500 text-xl font-bold hover:scale-110">×</button>
              </div>
              <iframe
                src="https://tawk.to/chat/688532acdb7610192eeaba07/1j144rsen"
                className="flex-1 w-full"
                frameBorder="0"
                title="Tawk.to Chat"
              ></iframe>
            </div>
          )}
        </div>
      )}
    </div>
  );
}