import React from 'react';
import Link from 'next/link';
import {
  Github,
  Smartphone,
  Dices,
  ShieldCheck,
  User,
  MessageCircle,
  MessageSquare,
  Trophy,
  Sparkles,
  AlertTriangle,
  PlayCircle,
  LifeBuoy,
  Crown,
} from 'lucide-react';
import SchumannFocusToggle from '@/components/SchumannFocusToggle';
import { ManageCookiesButton } from '@/components/CookieConsentBanner';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#03060c] text-slate-300 text-xs sm:text-[13px] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Colonne 1 : Marque & App Mobile */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0B1A36] border border-cyan-400/35 p-1.5 flex items-center justify-center shrink-0">
                <img
                  src="/lecoupsur-app-icon.svg"
                  alt="Le Coup Sûr"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-base font-black text-white block leading-tight">
                  Le Coup <span className="text-cyan-400">Sûr</span>
                </span>
                <span className="text-[11px] text-cyan-300 font-semibold">
                  Pronostics IA • Web &amp; Mobile
                </span>
              </div>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Courses, football, résultats Loto, EuroMillions, Keno et Amigo. Retrouvez vos outils sur votre écran d’accueil.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/app"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-slate-950 font-black text-xs transition-colors"
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Installer le site</span>
              </Link>
              <a
                href="https://www.youtube.com/@lecoupsur"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 font-bold text-xs transition-colors"
              >
                <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>YouTube</span>
              </a>
              <a href="https://github.com/Rvigoo/lecoupsur" target="_blank" rel="noopener noreferrer"
                aria-label="Le Coup Sûr sur GitHub, nouvel onglet" className="github-footer">
                <Github size={16} aria-hidden="true"/>GitHub
              </a>
            </div>
          </div>

          {/* Colonne 2 : Pronostics & Jeux */}
          <div className="space-y-3">
            <h3 className="text-white font-black uppercase tracking-wider text-[11px]">
              Univers Pronostics
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/turf" className="hover:text-amber-300 transition-colors flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>Turf PMU &amp; Quinté+</span>
                </Link>
              </li>
              <li>
                <Link href="/foot" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <Trophy className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Football IA H2H</span>
                </Link>
              </li>
              <li>
                <Link href="/lotofoot" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <Dices className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Loto Foot 7–15</span>
                </Link>
              </li>
              <li>
                <Link href="/loto" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <Dices className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Loto, EuroMillions, Keno &amp; Amigo</span>
                </Link>
              </li>
              <li>
                <Link href="/arene" className="hover:text-emerald-300 transition-colors flex items-center gap-2">
                  <Trophy className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Arène Pronos (1 000 Pts)</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Espace Membre & Live */}
          <div className="space-y-3">
            <h3 className="text-white font-black uppercase tracking-wider text-[11px]">
              Espace Membre
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/client" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Espace Client &amp; Avatar</span>
                </Link>
              </li>
              <li>
                <Link href="/live" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Salon Live VIP</span>
                </Link>
              </li>
              <li>
                <Link href="/tarifs" className="hover:text-amber-300 transition-colors flex items-center gap-2">
                  <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                  <span>Formules VIP &amp; Tarifs</span>
                </Link>
              </li>
              <li>
                <Link href="/demo" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <PlayCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Démonstration Vidéo 3D</span>
                </Link>
              </li>
              <li>
                <Link href="/developpeurs" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <span className="text-cyan-400" aria-hidden="true">{'{}'}</span>
                  <span>API, MCP et n8n</span>
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-cyan-300 transition-colors flex items-center gap-2">
                  <LifeBuoy className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span>Support &amp; Assistance</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 4 : Légal, Confidentialité & Contact */}
          <div className="space-y-3">
            <h3 className="text-white font-black uppercase tracking-wider text-[11px]">
              Légal &amp; Sécurité
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/mentions-legales" className="hover:text-white transition-colors">
                  Mentions Légales
                </Link>
              </li>
              <li>
                <Link href="/cgv" className="hover:text-white transition-colors">
                  Conditions Générales de Vente (CGV)
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="hover:text-white transition-colors">
                  Confidentialité &amp; RGPD
                </Link>
              </li>
              <li>
                <ManageCookiesButton />
              </li>
              <li>
                <a
                  href="/support"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 transition-colors inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Contacter le support</span>
                </a>
              </li>
              <li className="flex items-center gap-1.5 text-cyan-400 pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Paiements Stripe &amp; HTTPS TLS 1.3</span>
              </li>
              <li className="pt-1.5 flex flex-wrap items-center gap-2" aria-label="Moyens de paiement acceptés">
                {/* Visa */}
                <span
                  title="Visa"
                  className="inline-flex items-center justify-center h-7 px-2.5 rounded-md bg-white/[0.07] border border-white/15 hover:border-white/30 transition-colors"
                >
                  <svg className="h-3.5 w-auto" viewBox="-2 0 45 16" fill="none" aria-label="Visa">
                    <path
                      d="M19.5 1.2L16.3 14.8H12.9L16.1 1.2H19.5ZM33.7 10.1L35.5 5.1L36.5 10.1H33.7ZM37.5 14.8H40.6L37.9 1.2H35.1C34.4 1.2 33.8 1.6 33.5 2.3L28.1 14.8H31.7L32.4 12.8H36.8L37.5 14.8ZM28.7 10.4C28.7 6.8 23.7 6.6 23.7 5C23.7 4.5 24.2 3.9 25.3 3.8C25.8 3.7 27.3 3.7 28.9 4.5L29.5 1.6C28.6 1.3 27.5 1 26.1 1C22.7 1 20.3 2.8 20.3 5.4C20.3 7.3 22 8.4 23.3 9C24.6 9.6 25.1 10.1 25.1 10.7C25.1 11.6 24 12 22.9 12C21.1 12 20 11.5 19.2 11.1L18.5 14.1C19.4 14.5 21 14.9 22.6 14.9C26.2 14.9 28.7 13.1 28.7 10.4ZM14.6 1.2L9.1 14.8H5.4L2.7 4C2.5 3.3 2.3 3 1.7 2.7C0.8 2.2 -0.6 1.8 -1.8 1.5L-1.7 1.2H4.2C5 1.2 5.7 1.7 5.9 2.6L7.3 10.1L10.9 1.2H14.6Z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </span>

                {/* Mastercard */}
                <span
                  title="Mastercard"
                  className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-white/[0.07] border border-white/15 hover:border-white/30 transition-colors"
                >
                  <svg className="h-4 w-auto" viewBox="0 0 32 20" fill="none" aria-label="Mastercard">
                    <circle cx="11" cy="10" r="8" fill="#EB001B" />
                    <circle cx="21" cy="10" r="8" fill="#F79E1B" />
                    <path
                      d="M16 3.7A7.98 7.98 0 0 1 19 10a7.98 7.98 0 0 1-3 6.3A7.98 7.98 0 0 1 13 10c0-2.5 1.2-4.8 3-6.3Z"
                      fill="#FF5F00"
                    />
                  </svg>
                  <span className="text-[10px] font-bold tracking-tight text-slate-200">Mastercard</span>
                </span>

                {/* Stripe */}
                <span
                  title="Stripe"
                  className="inline-flex items-center justify-center h-7 px-2.5 rounded-md bg-[#635BFF]/20 border border-[#635BFF]/45 hover:border-[#635BFF]/70 transition-colors"
                >
                  <svg className="h-3.5 w-auto" viewBox="0 0 60 25" fill="none" aria-label="Stripe">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M60 12.8c0-4.7-2.3-8.4-6.6-8.4-4.3 0-7 3.7-7 8.4 0 5.5 3.1 8.3 7.6 8.3 2.2 0 3.8-.5 5-1.2v-3.5c-1.2.6-2.6 1-4.3 1-1.7 0-3.2-.6-3.4-2.7H60c0-.3 0-1.3 0-1.9Zm-9.1-1.7c0-2 1.2-2.8 2.4-2.8 1.2 0 2.3.8 2.3 2.8h-4.7ZM40.7 4.4c-1.7 0-2.8.8-3.4 1.4l-.2-1.1h-3.9v21.1l4.4-.9v-5.1c.6.5 1.6 1.2 3.1 1.2 3.1 0 6-2.5 6-8.4 0-5.4-2.9-8.2-6-8.2Zm-1.1 12.6c-1 0-1.7-.4-2.1-.9v-6.9c.5-.6 1.2-1 2.1-1 1.6 0 2.8 1.8 2.8 4.4 0 2.6-1.1 4.4-2.8 4.4ZM28.2 3.3l4.4-.9V0l-4.4.9v2.4Zm0 1.4h4.4v16h-4.4v-16Zm-4.7 1.3l-.3-1.3h-3.8v16h4.4V9.8c1-1.4 2.8-1.1 3.3-.9V4.7c-.6-.2-2.6-.6-3.6 1.3ZM14.6 1.1l-4.3.9v14.2c0 2.6 2 4.6 4.6 4.6 1.5 0 2.5-.3 3.1-.6v-3.6c-.6.2-3.4 1.1-3.4-1.6V8.5h3.4V4.7h-3.4V1.1ZM5.1 9.4c0-.7.6-1 1.5-1 1.3 0 3 .4 4.3 1.1V5.3C9.5 4.7 8 4.4 6.6 4.4 2.9 4.4.4 6.4.4 9.7c0 5.1 7 4.3 7 6.5 0 .8-.7 1.1-1.7 1.1-1.5 0-3.4-.6-4.9-1.5v4.3c1.6.7 3.3 1 4.9 1 3.8 0 6.4-1.9 6.4-5.2 0-5.5-7-4.5-7-6.5Z"
                      fill="#C7D2FE"
                    />
                  </svg>
                </span>

                {/* Google Play */}
                <span
                  title="Google Play"
                  className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-white/[0.07] border border-white/15 hover:border-white/30 transition-colors"
                >
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" aria-label="Google Play">
                    <path d="M3.6 2.3C3.2 2.7 3 3.3 3 4.1v15.8c0 .8.2 1.4.6 1.8l.1.1 8.8-8.8v-.2L3.7 2.2l-.1.1Z" fill="#00D2FF" />
                    <path d="M15.4 15.1l-2.9-2.9v-.2l2.9-2.9.1.1 3.5 2c1 .6 1 1.5 0 2l-3.5 2-.1-.1Z" fill="#FFD800" />
                    <path d="M15.5 15l-3-3-8.9 8.9c.3.4.9.4 1.6 0l10.3-5.9Z" fill="#FF3A44" />
                    <path d="M15.5 9L5.2 3.1c-.7-.4-1.3-.3-1.6 0L12.5 12l3-3Z" fill="#00F076" />
                  </svg>
                  <span className="text-[10px] font-bold tracking-tight text-slate-200">Google Play</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bandeau Jeu Responsable */}
        <div className="pt-6 border-t border-white/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[11px] text-slate-400">
          <p className="flex items-start sm:items-center gap-2 max-w-3xl">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>
              Jeu Responsable (+18 ans) : Interdit aux mineurs. Jouez de façon responsable et maîtrisée.
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <SchumannFocusToggle />
            <Link href="/mentions-legales#droits-auteur" className="lcs-rights-link">
              © 2026 Le Coup Sûr · Tous droits réservés
              <span>Reproduction interdite sauf autorisation ou exception légale</span>
            </Link>
          </div>
        </div>

        {/* Cadre Officiel Gouvernement / Prévention ANJ */}
        <div className="rounded-2xl bg-white text-slate-950 border-2 border-slate-200 px-4 py-4 sm:px-6 sm:py-4 shadow-xl flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <img
            src="/gouvernement-fr.png"
            alt="Gouvernement — Liberté, Égalité, Fraternité"
            className="h-14 sm:h-16 w-auto object-contain shrink-0"
          />
          <div className="text-center sm:text-left space-y-1">
            <p className="text-xs sm:text-[13px] font-black uppercase tracking-tight text-slate-950 leading-snug">
              LES JEUX D&apos;ARGENT ET DE HASARD PEUVENT ÊTRE DANGEREUX : PERTES D&apos;ARGENT, CONFLITS FAMILIAUX, ADDICTION...
            </p>
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-tight text-slate-800">
              NOS CONSEILS SUR{' '}
              <a
                href="https://www.joueurs-info-service.fr/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-2 underline-offset-2 text-blue-700 hover:text-blue-900"
              >
                JOUEURS-INFO-SERVICE.FR
              </a>{' '}
              <span className="font-bold text-slate-700">(09 74 75 13 13 - APPEL NON SURTAXÉ)</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
