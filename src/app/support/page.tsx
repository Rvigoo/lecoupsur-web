'use client';

import React, { useState } from 'react';
import { Mail, Sparkles, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import TurnstileWidget from '@/components/TurnstileWidget';

const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';

export default function SupportClientPage() {
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentTicket, setSentTicket] = useState<any>(null);
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setError('Veuillez valider la vérification anti-bot Cloudflare Turnstile.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, subject, message, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setError(data?.error || 'Erreur lors de l’envoi.');
      } else {
        setSentTicket(data.ticket);
        setMessage('');
      }
    } catch {
      setError('Erreur réseau.');
    }
    setTurnstileToken('');
    setTurnstileReset((n) => n + 1);
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="spotlight-card rounded-3xl p-6 border border-cyan-400/30 space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-black text-cyan-300">
          <Sparkles className="w-4 h-4" />
          <span>SUPPORT CLIENT IA • LE COUP SÛR</span>
        </div>
        <h1 className="text-2xl font-black text-white">Contacter le support Le Coup Sûr</h1>
        <p className="text-xs text-slate-300">
          Une question sur votre compte ou vos analyses ? Décrivez votre demande ci-dessous.
        </p>

        <p className="pub-hint" id="support-privacy">Précisez la page, votre appareil et l’heure du problème. Ne partagez jamais de mot de passe, de code de connexion, de clé API ou de numéro de carte.</p>

        {sentTicket ? (
          <div className="p-4 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 space-y-2 text-xs">
            <div className="font-black text-cyan-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Demande enregistrée ({sentTicket.category})</span>
            </div>
            <div className="text-slate-100 whitespace-pre-line">{sentTicket.aiDraftReply}</div>
          </div>
        ) : null}

        {error ? (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Votre adresse e-mail"
            autoComplete="email"
            placeholder="Votre adresse e-mail"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#040914] border border-white/15 text-xs text-white"
          />
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-label="Objet de la demande"
            placeholder="Objet de la demande"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#040914] border border-white/15 text-xs text-white"
          />
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-label="Description de la demande"
            aria-describedby="support-privacy"
            placeholder="Décrivez votre demande…"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#040914] border border-white/15 text-xs text-white"
          />
          {TURNSTILE_SITE_KEY ? (
            <TurnstileWidget
              siteKey={TURNSTILE_SITE_KEY}
              resetSignal={turnstileReset}
              onToken={setTurnstileToken}
            />
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>{loading ? 'Analyse IA en cours…' : 'Envoyer au Support IA'}</span>
          </button>
        </form>
      </div>
      <aside className="pub-overview">
        <h2>Aide rapide</h2>
        <p>Pour réinitialiser votre mot de passe, ouvrez <Link href="/client">la connexion</Link> et choisissez « Mot de passe oublié ». Pour installer le site, sélectionnez votre appareil dans le <Link href="/app">guide d’installation</Link>.</p>
        <nav className="pub-links" aria-label="Assistance"><Link href="/tarifs">Formules VIP</Link><Link href="/developpeurs/n8n">Guide n8n</Link><Link href="/confidentialite">Confidentialité</Link></nav>
      </aside>
    </div>
  );
}
