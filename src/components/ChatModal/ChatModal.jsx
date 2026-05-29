import { useState, useRef, useEffect } from "react";
import { useLang } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import "./ChatModal.css";

const INITIAL_MESSAGES = [
  { id: 1, from: "master", text: "Сәлем! Мен сізге қалай көмектесе аламын?", time: "12:00" },
];

function getInitialMsg(masterName, lang) {
  const greetings = {
    kz: `Сәлем! Мен ${masterName}. Сізге қалай көмектесе аламын?`,
    ru: `Здравствуйте! Я ${masterName}. Чем могу помочь?`,
    en: `Hello! I'm ${masterName}. How can I help you?`,
  };
  return greetings[lang] || greetings.ru;
}

export default function ChatModal({ master, onClose }) {
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang]?.chat || TRANSLATIONS.ru.chat;

  const [msgs, setMsgs] = useState([
    { id: 1, from: "master", text: getInitialMsg(master.name, lang), time: now() },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  function now() {
    return new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  }

  function sendMessage() {
    const text = input.trim();
    if (!text) return;
    const userMsg = { id: Date.now(), from: "user", text, time: now() };
    setMsgs((prev) => [...prev, userMsg]);
    setInput("");

    // Auto-reply after 1.2s
    setTimeout(() => {
      const replies = {
        kz: ["Жарайды, жақын арада сізге хабарласамын.", "Түсінікті, сізге қоңырау шаламын.", "Рахмет! Кешікпей жауап беремін."],
        ru: ["Хорошо, скоро свяжусь с вами.", "Понял, перезвоню вам.", "Спасибо! Отвечу в ближайшее время."],
        en: ["Okay, I'll contact you soon.", "Got it, I'll call you back.", "Thanks! I'll reply shortly."],
      };
      const arr = replies[lang] || replies.ru;
      const reply = arr[Math.floor(Math.random() * arr.length)];
      setMsgs((prev) => [...prev, { id: Date.now() + 1, from: "master", text: reply, time: now() }]);
    }, 1200);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="chat-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="chat-modal__header">
          <div className="chat-modal__master-info">
            <div className="chat-modal__avatar-wrap">
              <img
                src={master.avatar}
                alt={master.name}
                className="chat-modal__avatar"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(master.name)}&size=40&background=EBF0FD&color=1A56DB`;
                }}
              />
              {master.online && <span className="chat-modal__online-dot" />}
            </div>
            <div>
              <div className="chat-modal__master-name">{master.name}</div>
              <div className="chat-modal__master-status">
                {master.online
                  ? (lang === "kz" ? "Онлайн" : lang === "en" ? "Online" : "Онлайн")
                  : (lang === "kz" ? "Офлайн" : lang === "en" ? "Offline" : "Не в сети")}
              </div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Messages */}
        <div className="chat-modal__body">
          {msgs.map((msg) => (
            <div key={msg.id} className={`chat-bubble chat-bubble--${msg.from}`}>
              <div className="chat-bubble__text">{msg.text}</div>
              <div className="chat-bubble__time">{msg.time}</div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="chat-modal__footer">
          <input
            className="chat-modal__input"
            placeholder={tr.placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            autoFocus
          />
          <button className="chat-modal__send-btn" onClick={sendMessage}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
