'use client';

import React from 'react';
import Link from 'next/link';
import {
  Crown,
  Lock as LockIcon,
  Sparkles,
  Copy,
  Check,
  BookmarkPlus,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { MacStudioWindow } from '@/components/macos/MacStudioControls';

interface LotteryVipAiTicketsProps {
  game: 'LOTO' | 'EUROMILLIONS' | 'KENO';
  isSubscribed: boolean;
  isAuthenticated: boolean;
  tickets: any[];
  distinctCovered?: number;
  confluencePool?: number[];
  confluenceLockedCount?: number;
  copiedKey?: string;
  onCopy?: (key: string, text: string) => void;
  onSaveGrids?: () => void;
  saveMessage?: string;
  onSelectPoolBall?: (num: number) => void;
}

export function LotteryVipAiTickets({
  game,
  isSubscribed,
  isAuthenticated,
  tickets = [],
  distinctCovered = 20,
  confluencePool = [],
  confluenceLockedCount = 0,
  copiedKey = '',
  onCopy,
  onSaveGrids,
  saveMessage = '',
  onSelectPoolBall,
}: LotteryVipAiTicketsProps) {
  const isLoto = game === 'LOTO';
  const isEm = game === 'EUROMILLIONS';
  const isKeno = game === 'KENO';

  return (
    <MacStudioWindow
      title={
        isLoto
          ? `Pronostics & Grilles IA Quantum Markov (${tickets.length})`
          : isEm
            ? `Pronostics & Grilles IA EuroMillions (${tickets.length})`
            : `Pronostics & Grilles IA Keno (${tickets.length})`
      }
      subtitle={
        isSubscribed
          ? `Accès VIP Débloqué • Couverture ${distinctCovered} numéros distincts`
          : 'Sélection algorithmique Markov & Confluence réservée aux membres VIP (Aperçu Grille #1 ci-dessous)'
      }
      badge={isSubscribed ? '👑 IA VIP ACTIF' : '🔒 ABONNEMENT VIP'}
      headerRight={
        isSubscribed && onSaveGrids ? (
          <button
            type="button"
            onClick={onSaveGrids}
            className="px-3.5 py-1.5 rounded-[11px] bg-[#64D2FF]/15 hover:bg-[#64D2FF]/25 border border-[#64D2FF]/35 text-[#64D2FF] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span>Sauvegarder dans mon compte</span>
          </button>
        ) : (
          <Link
            href={isAuthenticated ? '/tarifs' : '/client'}
            className="px-3.5 py-1.5 rounded-[11px] bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 text-xs font-black inline-flex items-center gap-1.5"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{isAuthenticated ? 'Débloquer Pass VIP' : '3 Mois VIP Offerts'}</span>
          </Link>
        )
      }
    >
      <div className="space-y-5">
        {/* POOL DES 12 PÉPITES IA MARKOV */}
        {confluencePool.length > 0 || confluenceLockedCount > 0 ? (
          <div className="p-4 rounded-2xl bg-[#0e1525] border border-cyan-500/25 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  Pool Confluence IA Markov (Top 12 Numéros Haute Probabilité)
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                {isSubscribed
                  ? 'Cliquez sur une pépite pour l’injecter dans votre grille'
                  : '3 pépites en aperçu • 9 pépites verrouillées VIP'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {confluencePool.map((num) => (
                <button
                  key={`pool-${num}`}
                  type="button"
                  onClick={() => onSelectPoolBall?.(num)}
                  className="w-9 h-9 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 font-mono text-xs font-black flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.35)] hover:scale-105 transition-transform cursor-pointer"
                >
                  {String(num).padStart(2, '0')}
                </button>
              ))}

              {Array.from({ length: confluenceLockedCount }, (_, idx) => (
                <Link
                  key={`locked-pool-${idx}`}
                  href={isAuthenticated ? '/tarifs' : '/client'}
                  title="Réservé aux membres VIP"
                  className="w-9 h-9 rounded-xl bg-white/[0.04] border border-amber-400/30 text-amber-300/80 font-mono text-xs font-bold flex items-center justify-center hover:bg-amber-500/15 transition-colors"
                >
                  <LockIcon className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {saveMessage ? (
          <div className="p-3 rounded-[12px] bg-[#64D2FF]/12 border border-[#64D2FF]/30 text-xs text-cyan-200 flex items-center justify-between gap-2">
            <span>{saveMessage}</span>
            <Link href="/client" className="font-bold underline shrink-0">
              Espace Client
            </Link>
          </div>
        ) : null}

        {/* LISTE DES GRILLES IA (DÉBLOQUÉES VIP OU APERÇU VERROUILLÉ) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tickets.map((t: any, idx: number) => {
            const rank = t.rank ?? idx + 1;
            const key = `${game}-${rank}`;
            const locked = Boolean(t.vipLocked) || !isSubscribed;
            const visibleNums: number[] = Array.isArray(t.numbers) ? t.numbers : [];
            const hiddenCount = locked
              ? Number(t.lockedCount ?? Math.max(0, (isKeno ? 7 : 5) - visibleNums.length))
              : 0;
            const stars: number[] = Array.isArray(t.stars) ? t.stars : [];

            const lineTxt = isLoto
              ? `${visibleNums.map((n) => String(n).padStart(2, '0')).join(' - ')} + Chance ${t.chance}`
              : isEm
                ? `${visibleNums.map((n) => String(n).padStart(2, '0')).join(' - ')} + ★${stars.join(' ★')}`
                : visibleNums.join(' - ');

            return (
              <div
                key={key}
                className={`p-4 rounded-[16px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  locked
                    ? 'bg-[#101624]/90 border-amber-400/25'
                    : 'bg-[#121824] border-cyan-400/25 hover:border-cyan-400/45'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-black text-white">Grille IA #{rank}</span>
                    {t.score ? (
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10.5px] font-bold">
                        Indice IA {t.score}%
                      </span>
                    ) : null}
                    {t.sum ? (
                      <span className="text-[11px] text-slate-400 font-mono">
                        Σ {t.sum} • {t.evens}P
                      </span>
                    ) : null}
                    {locked ? (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[10px] font-black inline-flex items-center gap-1">
                        <LockIcon className="w-2.5 h-2.5" />
                        <span>{idx === 0 ? 'Aperçu VIP' : 'VIP'}</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {visibleNums.map((n: number) => (
                      <span
                        key={n}
                        className="w-9 h-9 rounded-[11px] bg-gradient-to-b from-[#1e2d45] to-[#141e30] border border-cyan-400/35 text-white font-mono text-xs font-black flex items-center justify-center shadow-inner"
                      >
                        {String(n).padStart(2, '0')}
                      </span>
                    ))}

                    {Array.from({ length: hiddenCount }, (_, hIdx) => (
                      <span
                        key={`hid-${hIdx}`}
                        className="w-9 h-9 rounded-[11px] bg-white/[0.04] border border-dashed border-amber-400/40 text-amber-300/80 font-mono text-xs font-black flex items-center justify-center select-none"
                      >
                        🔒
                      </span>
                    ))}

                    {isLoto ? (
                      <>
                        <span className="text-slate-500 font-bold mx-0.5">+</span>
                        {locked || t.chance === null || t.chance === undefined ? (
                          <span className="w-9 h-9 rounded-[11px] bg-rose-500/15 border border-dashed border-rose-400/40 text-rose-300 font-mono text-xs font-black flex items-center justify-center">
                            ★🔒
                          </span>
                        ) : (
                          <span className="w-9 h-9 rounded-[11px] bg-rose-500/25 border border-rose-400/50 text-rose-200 font-mono text-xs font-black flex items-center justify-center">
                            ★{t.chance}
                          </span>
                        )}
                      </>
                    ) : null}

                    {isEm ? (
                      <>
                        <span className="text-slate-500 font-bold mx-0.5">+</span>
                        {locked || stars.length === 0 ? (
                          <>
                            <span className="w-9 h-9 rounded-[11px] bg-amber-500/15 border border-dashed border-amber-400/40 text-amber-300 font-mono text-xs font-black flex items-center justify-center">
                              ★🔒
                            </span>
                            <span className="w-9 h-9 rounded-[11px] bg-amber-500/15 border border-dashed border-amber-400/40 text-amber-300 font-mono text-xs font-black flex items-center justify-center">
                              ★🔒
                            </span>
                          </>
                        ) : (
                          stars.map((s) => (
                            <span
                              key={`st-${s}`}
                              className="w-9 h-9 rounded-[11px] bg-amber-500/25 border border-amber-400/55 text-amber-200 font-mono text-xs font-black flex items-center justify-center"
                            >
                              ★{s}
                            </span>
                          ))
                        )}
                      </>
                    ) : null}
                  </div>
                </div>

                {locked ? (
                  <Link
                    href={isAuthenticated ? '/tarifs' : '/client'}
                    className="px-3 py-2 rounded-[10px] bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-xs font-black text-amber-200 inline-flex items-center gap-1.5 self-start sm:self-center shrink-0"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>Débloquer</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCopy?.(key, lineTxt)}
                    className="px-3 py-2 rounded-[10px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 self-start sm:self-center cursor-pointer shrink-0"
                  >
                    {copiedKey === key ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* BANNIÈRE D'ABONNEMENT VIP SI NON ABONNÉ */}
        {!isSubscribed ? (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/12 via-cyan-500/12 to-blue-600/12 border border-amber-400/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
                <Crown className="w-4 h-4" />
                <span>Accès Complet IA Loterie Pro + Salon Live + Turf &amp; Foot</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-white">
                {isAuthenticated
                  ? 'Activez votre Pass VIP pour débloquer les 10 grilles IA Markov, les scores Quantum et le générateur sur-mesure'
                  : 'Créez votre compte gratuitement et recevez 3 Mois d’Accès VIP Offerts sur toutes les grilles IA'}
              </h3>
              <p className="text-xs text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Les résultats officiels, rapports FDJ, archives et tableaux statistiques descriptifs restent 100% gratuits.
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isAuthenticated ? (
                <Link
                  href="/tarifs"
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg"
                >
                  <Crown className="w-4 h-4" />
                  <span>Choisir mon Abonnement VIP</span>
                </Link>
              ) : (
                <>
                  <Link
                    href="/#tirage-gratuit-pub"
                    className="px-4 py-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 font-black text-xs inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>5 Tirages / Jour avec Pub</span>
                  </Link>
                  <Link
                    href="/client"
                    className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs inline-flex items-center gap-2 shadow-lg"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Créer mon Compte (3 Mois VIP Offerts)</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </MacStudioWindow>
  );
}
