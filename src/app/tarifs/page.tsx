'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Crown, Smartphone, ArrowRight, Gift } from 'lucide-react';
import { MacStudioWindow } from '@/components/macos/MacStudioControls';

export default function TarifsPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const checkout = async (plan: string) => {
    setLoading(plan);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const d = await res.json();
      if (d?.url) {
        window.location.assign(d.url);
        return;
      }
    } catch {
      // fallback
    }
    setLoading(null);
    window.location.assign(`/client?upgrade=${plan}`);
  };

  const plans = [
    {
      key: 'day_reunion',
      badge: 'FLASH 24H',
      title: 'Pass Journée Réunion',
      price: '1,99€',
      sub: 'Accès immédiat 24h sans abonnement',
      perks: [
        'Accès complet App Mobile + Web 24h',
        'Pronostics R1 à R5 + Quinté+ IA',
        'Studios Loto & Loto Foot complets',
      ],
      featured: false,
    },
    {
      key: 'week',
      badge: '-30% DÉCOUVERTE',
      title: 'Pass Hebdo 7 Jours',
      price: '9€',
      sub: 'Parfait pour tester sur 1 semaine complète',
      perks: [
        'Priorité Push App Mobile',
        'Quinté+ 07h00 + Football H2H',
        'Sauvegarde Cloud de vos grilles',
      ],
      featured: false,
    },
    {
      key: 'month',
      badge: 'LE PLUS POPULAIRE',
      title: 'Pass VIP Mensuel',
      price: '29€',
      sub: 'Moins d’un euro par jour • Sans engagement',
      perks: [
        'Accès illimité App Mobile + Studios Web',
        'Réducteur Loto Foot 7–15 & Loto / EuroMillions',
        'Quinté+ quotidien + Tocard spéculatif',
        'Option WhatsApp secondaire incluse',
      ],
      featured: true,
    },
    {
      key: 'quarter',
      badge: '-75% CHAMPION',
      title: 'Pass Champion 3 Mois',
      price: '99€',
      sub: '90 jours d’accès intégral multi-univers',
      perks: [
        'Tous les avantages VIP Mensuel',
        'Alertes non-partants & cotes en direct',
        'Support VIP prioritaire 7j/7',
      ],
      featured: false,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10 tabular-nums">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-bold">
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>AVANTAGE EXCLUSIF APPLICATION MOBILE</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-white">
          Tarifs &amp; Formules VIP Le Coup Sûr
        </h1>
        <p className="text-sm text-slate-400">
          Commencez par vos <strong className="text-cyan-300">3 mois d’essai gratuits</strong> sur l’App Mobile et l’Espace Client, ou activez directement votre Pass VIP sécurisé via Stripe.
        </p>
      </div>

      <MacStudioWindow
        title="Formules VIP Le Coup Sûr Studio"
        subtitle="Accès unifié Web + Application Mobile Native • Paiement sécurisé Stripe"
        badge="Sans engagement"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((p) => (
            <div
              key={p.key}
              className={`rounded-2xl p-5 flex flex-col justify-between gap-6 border transition-transform hover:-translate-y-0.5 ${
                p.featured
                  ? 'bg-gradient-to-b from-cyan-950/75 via-[#0b1925] to-[#08101c] border-cyan-400/60 shadow-[0_18px_45px_rgba(6, 182, 212,0.16)]'
                  : 'bg-[#121824] border-white/[0.09]'
              }`}
            >
              <div className="space-y-4">
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black ${
                    p.featured
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-white/[0.06] text-slate-300 border border-white/10'
                  }`}
                >
                  {p.badge}
                </span>
                <div>
                  <h2 className="text-lg font-black text-white">{p.title}</h2>
                  <div className="text-3xl font-black text-white mt-1">{p.price}</div>
                  <p className="text-xs text-slate-400 mt-1">{p.sub}</p>
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  {p.perks.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={loading === p.key}
                onClick={() => checkout(p.key)}
                className={`w-full py-3 rounded-xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  p.featured
                    ? 'bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950'
                    : 'bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/10'
                }`}
              >
                <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{loading === p.key ? 'Redirection…' : 'Choisir ce Pass'}</span>
              </button>
            </div>
          ))}
        </div>
      </MacStudioWindow>

      <div
        id="essai-gratuit"
        className="spotlight-card rounded-3xl p-7 border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-cyan-400 shrink-0" aria-hidden="true" />
            <span>Tester 3 Mois 100% Gratuitement sur l’App Mobile &amp; l’Espace Client</span>
          </h3>
          <p className="text-xs text-slate-400">
            Créez un compte pour retrouver votre accès VIP. Vous pouvez aussi installer le site sur votre téléphone.
          </p>
        </div>
        <Link
          href="/client"
          className="px-5 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shrink-0 transition-colors cursor-pointer"
        >
          <span>Activer mes 3 Mois Gratuits</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
      <section className="pub-overview">
        <h2>Quel accès choisir ?</h2>
        <p>Les résultats du <Link href="/loto" prefetch={false}>Loto</Link>, de l’<Link href="/euromillions" prefetch={false}>EuroMillions</Link> et les <Link href="/foot" prefetch={false}>matchs publiés</Link> sont consultables sans abonnement. Le VIP donne accès aux outils avancés, dont le générateur et les statistiques de l’<Link href="/amigo#analyse" prefetch={false}>espace Amigo</Link>.</p>
        <details><summary>Les crédits pour n8n sont-ils inclus dans le VIP ?</summary>
          <p>Les crédits API sont gérés séparément dans votre <Link href="/developpeurs">espace développeur</Link>. Pour découvrir le service, essayez un <Link href="/developpeurs/n8n">exemple n8n sans clé</Link>.</p>
        </details>
        <details><summary>Où consulter mon abonnement ?</summary>
          <p>Ouvrez <Link href="/client">votre compte</Link> avec l’adresse utilisée lors de la souscription. Si un accès manque, indiquez la formule et la date du paiement au support. Gardez vos informations bancaires confidentielles.</p>
        </details>
        <nav className="pub-links" aria-label="Informations avant abonnement"><Link href="/cgv">Conditions de vente</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/support">Contacter le support</Link></nav>
      </section>
    </div>
  );
}
