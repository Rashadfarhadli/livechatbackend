import { useState, useRef, useEffect } from "react";

export default function LiveChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;
    setMessages((prev) => [...prev, { text: userText, from: "user" }]);
    setInput("");

    try {
      const res = await fetch("https://livechatbackend-htyw.vercel.app/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userText }),
      });

      if (!res.ok) throw new Error("Server xətası");

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { 
          text: data.reply, 
          from: "bot", 
          redirect: data.redirect || null 
        },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { text: "Bağlantı xətası. Serverin işlədiyindən əmin olun.", from: "bot" },
      ]);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      <div
        className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white cursor-pointer shadow-2xl hover:scale-110 transition-transform"
        onClick={() => setOpen(!open)}
      >
        💬
      </div>

      {open && (
        <div className="w-80 h-[450px] bg-white rounded-2xl shadow-2xl flex flex-col mt-3 overflow-hidden border border-gray-100">
          <div className="bg-blue-600 text-white p-4 font-bold flex justify-between items-center">
            <span>Techbar Chatbot</span>
            <button onClick={() => setOpen(false)} className="text-2xl leading-none">×</button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl max-w-[85%] text-sm shadow-sm ${
                  msg.from === "user" 
                    ? "bg-blue-500 text-white self-end ml-auto rounded-tr-none" 
                    : "bg-white text-gray-800 self-start border border-gray-200 rounded-tl-none"
                }`}
              >
                {msg.text}
                {msg.redirect && (
                  <div className="mt-2 border-t pt-2">
                    <a href={msg.redirect} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold hover:underline">
                      Operatora qoşul ➔
                    </a>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t flex items-center gap-2">
            <input
              type="text"
              className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
              placeholder="Mesajınızı yazın..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button
              onClick={handleSend}
              className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition"
            >
              ➔
            </button>
          </div>
        </div>
      )}
    </div>
  );
}