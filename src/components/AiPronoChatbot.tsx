'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, X, Send, Sparkles, MessageSquare } from 'lucide-react';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const QUICK_PROMPTS = [
  '🏇 Quinté+ du jour',
  '⚽ Pronostic Foot',
  '🎁 3 mois VIP offerts',
  '📜 Conditions & Tarifs',
  '🎲 Loto & EuroMillions',
];

const ROUTE_PATTERN = /(\/(?:turf|foot|lotofoot|loto|euromillions|keno|amigo|live|tarifs|app|client|support|cgv|confidentialite)\b)/g;

function renderFormattedLine(line: string, lineKey: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span key={lineKey} className="block">
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="font-bold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        const subParts = part.split(ROUTE_PATTERN);
        return subParts.map((sub, j) => {
          if (ROUTE_PATTERN.test(sub)) {
            ROUTE_PATTERN.lastIndex = 0;
            return (
              <Link
                key={`${i}-${j}`}
                href={sub}
                className="mx-0.5 inline-block rounded bg-cyan-500/20 px-1.5 py-0.5 font-semibold text-cyan-300 underline decoration-cyan-400/50 hover:bg-cyan-500/30"
              >
                {sub}
              </Link>
            );
          }
          return <React.Fragment key={`${i}-${j}`}>{sub}</React.Fragment>;
        });
      })}
    </span>
  );
}

export default function AiPronoChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Bonjour ! Je suis l’Assistant IA **Le Coup Sûr** (Turf Quinté+ en direct, Foot H2H, Loto/EuroMillions + conditions de l’app).\nPosez-moi votre question !',
    },
  ]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending, open]);

  const sendQuestion = async (textToAsk?: string) => {
    const q = (textToAsk ?? input).trim();
    if (!q || sending) return;
    if (!textToAsk) setInput('');

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text:
            data?.reply ||
            'Consultez le Salon Live (/live) pour les tickets Quinté+, Foot, Loto et EuroMillions du jour !',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: 'Réseau momentanément sollicité. Réessayez dans un instant ou consultez /turf.',
        },
      ]);
    }
    setSending(false);
  };

  return (
    <div className="lcs-chat fixed bottom-4 right-4 z-[60]">
      {open ? (
        <div className="w-[340px] sm:w-[400px] max-h-[82vh] flex flex-col rounded-3xl bg-[#060d1b] border border-cyan-400/45 shadow-[0_24px_70px_rgba(0,0,0,0.92)] overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-cyan-950 via-[#081a24] to-cyan-950 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                <Bot className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-black text-white flex items-center gap-1.5">
                  <span>Chatbot IA Le Coup Sûr</span>
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                </div>
                <span className="text-[10px] text-cyan-300 font-semibold">
                  Turf Live • Foot H2H • Loto • Conditions App
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label="Fermer le chatbot"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="p-3.5 space-y-2.5 overflow-y-auto max-h-[340px] bg-[#040913]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-2xl text-xs leading-relaxed space-y-1 ${
                  m.role === 'user'
                    ? 'ml-8 bg-cyan-500 text-slate-950 font-bold rounded-br-sm'
                    : 'mr-4 bg-[#0b1629] border border-white/10 text-slate-200 rounded-bl-sm'
                }`}
              >
                {m.role === 'user'
                  ? m.text
                  : m.text.split('\n').map((line, idx) => renderFormattedLine(line, `${m.id}-${idx}`))}
              </div>
            ))}
            {sending ? (
              <div className="mr-6 p-3 rounded-2xl bg-[#0b1629] border border-white/10 text-xs text-cyan-300 font-mono">
                Analyse algorithmique en cours…
              </div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick prompts */}
          <div className="px-3 py-2 bg-[#060d1b] border-t border-white/5 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendQuestion(qp)}
                className="px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-cyan-500/20 border border-white/10 text-[10.5px] text-slate-300 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion();
            }}
            className="p-3 bg-[#060d1b] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question (Quinté, App, CGV…)"
              aria-label="Message au chatbot IA"
              className="flex-1 px-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400/60"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Envoyer"
              className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)} aria-label="Ouvrir l’assistant"
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 font-black text-xs shadow-[0_12px_35px_rgba(34,211,238,0.45)] hover:scale-[1.03] transition-transform cursor-pointer"
        >
          <Sparkles className="hidden xl:block w-4 h-4" aria-hidden="true" />
          <span className="hidden xl:inline">Assistant</span>
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
