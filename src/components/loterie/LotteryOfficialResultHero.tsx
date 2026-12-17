'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePublished } from '@/components/PublishedOverview';
import { LotteryNav } from './LotteryNav';
import {
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Crown,
  Sparkles,
  Trophy,
  Calendar,
  Dices,
  Star,
  Sliders,
  SearchCheck,
} from 'lucide-react';

export type LotteryPeriod = '3m' | '6m' | '1y' | 'all';

interface DrawRank {
  rank: number;
  label: string;
  winners: number;
  prize: string;
}

interface LotteryOfficialResultHeroProps {
  game: 'LOTO' | 'EUROMILLIONS' | 'KENO' | 'AMIGO';
  period: LotteryPeriod;
  onPeriodChange?: (p: LotteryPeriod) => void;
  loading?: boolean;
  onRefresh?: () => void;
  totalDraws?: number;
  periodDraws?: number;
  isSubscribed?: boolean;
  isAuthenticated?: boolean;
  daysRemaining?: number;
  latestDraw: {
    date: string;
    numbers: number[];
    yellowNumbers?: number[];
    rankLabel?: string;
    chance?: number | null;
    stars?: number[];
    jackpot?: string;
    nextJackpot?: string;
    nextDrawDate?: string;
    myMillion?: string | null;
    heure?: string;
    multiplier?: number;
    numero7?: string | null;
    ranks?: DrawRank[];
  };
  recentDraws?: any[];
  onTestDrawInScanner?: (numbers: number[], special: number[]) => void;
}

export function LotteryOfficialResultHero({
  game,
  period,
  onPeriodChange,
  loading = false,
  onRefresh,
  totalDraws = 0,
  periodDraws,
  isSubscribed = false,
  isAuthenticated = false,
  daysRemaining = 0,
  latestDraw: incoming,
  recentDraws = [],
  onTestDrawInScanner,
}: LotteryOfficialResultHeroProps) {
  const [showRanks, setShowRanks] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const isLoto = game === 'LOTO';
  const isEm = game === 'EUROMILLIONS';
  const isKeno = game === 'KENO';
  const isAmigo = game === 'AMIGO';

  const published = usePublished();
  const snapshot = (isLoto && published?.source === 'loto') || (isEm && published?.source === 'euromillions') ? published : null;
  const latestDraw: LotteryOfficialResultHeroProps['latestDraw'] = incoming?.numbers?.length ? incoming : snapshot?.draw ?? incoming;
  const archiveSize = totalDraws || snapshot?.count || 0;
  const nums = (latestDraw?.numbers || []).map(Number);
  const yellowNums = (latestDraw?.yellowNumbers || []).map(Number);
  const stars = (latestDraw?.stars || []).map(Number);
  const chance = latestDraw?.chance ?? null;
  const ranks = Array.isArray(latestDraw?.ranks) ? latestDraw.ranks : [];

  const sum = nums.reduce((a, b) => a + b, 0);
  const evens = nums.filter((n) => n % 2 === 0).length;
  const odds = Math.max(0, nums.length - evens);
  const lowThreshold = isLoto ? 24 : isEm ? 25 : isAmigo ? 14 : 28;
  const lows = nums.filter((n) => n <= lowThreshold).length;
  const highs = Math.max(0, nums.length - lows);
  const spread = nums.length >= 2 ? nums[nums.length - 1] - nums[0] : 0;

  const handleCopyResult = () => {
    let txt = '';
    if (isLoto) {
      txt = `Résultat Officiel Loto FDJ (${latestDraw.date}) : ${nums.map((n) => String(n).padStart(2, '0')).join(' - ')} + Chance ${chance} • Jackpot : ${latestDraw.jackpot || ''}`;
    } else if (isEm) {
      txt = `Résultat Officiel EuroMillions (${latestDraw.date}) : ${nums.map((n) => String(n).padStart(2, '0')).join(' - ')} + ★${stars.join(' ★')} • My Million : ${latestDraw.myMillion || ''} • Jackpot : ${latestDraw.jackpot || ''}`;
    } else if (isAmigo) {
      txt = `Résultat Officiel Amigo FDJ (${latestDraw.date} • Tirage n°${latestDraw.rankLabel || ''}) : Bleus ${nums.join(' - ')} | Jaunes ${yellowNums.join(' - ')}`;
    } else {
      txt = `Résultat Officiel Keno FDJ (${latestDraw.date} ${latestDraw.heure || ''}) : ${nums.join(' - ')}${latestDraw.multiplier ? ' • Multiplicateur ×' + latestDraw.multiplier : ''}`;
    }
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const accentBorder = isEm || isAmigo
    ? 'border-amber-400/40 shadow-[0_20px_60px_rgba(245,158,11,0.14)]'
    : isKeno
      ? 'border-emerald-400/40 shadow-[0_20px_60px_rgba(16,185,129,0.14)]'
      : 'border-cyan-400/40 shadow-[0_20px_60px_rgba(6,182,212,0.15)]';

  const accentBg = isEm || isAmigo
    ? 'from-[#1a1506]/95 via-[#0d1322]/95 to-[#090d18]'
    : isKeno
      ? 'from-[#061c17]/95 via-[#0d1322]/95 to-[#090d18]'
      : 'from-[#081a2e]/95 via-[#0d1322]/95 to-[#090d18]';

  return (
    <div className="space-y-4">
      {/* BARRE DE NAVIGATION LOTERIE PRO + SÉLECTEUR DE PÉRIODE + STATUT VIP */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3 rounded-2xl bg-[#0d1424]/90 border border-white/[0.08] backdrop-blur-xl">
        <LotteryNav active={game} />

        <div className="flex flex-wrap items-center gap-2">
          {onPeriodChange ? (
            <div className="inline-flex max-w-full flex-wrap items-center p-1 rounded-xl bg-black/45 border border-white/10">
              {(
                [
                  { id: '3m', label: '3 Mois' },
                  { id: '6m', label: '6 Mois' },
                  { id: '1y', label: '1 An' },
                  { id: 'all', label: archiveSize ? 'Tout (' + archiveSize.toLocaleString('fr-FR') + ')' : 'Tout' },
                ] as Array<{ id: LotteryPeriod; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onPeriodChange(opt.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    period === opt.id
                      ? 'bg-cyan-400 text-slate-950 font-black shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : null}

          {isSubscribed ? (
            <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-black inline-flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>IA VIP Actif{daysRemaining > 0 ? ` (${daysRemaining}j)` : ''}</span>
            </span>
          ) : (
            <Link
              href={isAuthenticated ? '/tarifs' : '/client'}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400/20 to-cyan-400/20 hover:from-amber-400/30 hover:to-cyan-400/30 border border-amber-400/40 text-amber-200 text-xs font-black inline-flex items-center gap-1.5"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              <span>{isAuthenticated ? 'Activer IA VIP' : 'Découvrir le VIP'}</span>
            </Link>
          )}

          {onRefresh ? (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualiser</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* CARTE PRINCIPALE EN HAUT : DERNIER RÉSULTAT OFFICIEL CERTIFIÉ FDJ */}
      {(isLoto || isEm) && <header className="pub-lead">
        <h1>{isLoto ? 'Résultats du Loto FDJ' : 'Résultats EuroMillions'}</h1>
        <p>{isLoto
          ? 'Vérifiez les cinq numéros et le numéro Chance de votre grille. Choisissez une période pour retrouver les tirages précédents.'
          : 'Comparez les cinq numéros de votre grille, puis les deux étoiles. Chaque tirage est classé par date dans l’historique.'}</p>
      </header>}
      {nums.length ? <section
        aria-label="Dernier résultat officiel"
        className={`relative overflow-hidden rounded-3xl border-2 bg-gradient-to-br ${accentBg} ${accentBorder} p-5 sm:p-7`}
      >
        <div
          className={`absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none ${
            isEm ? 'bg-amber-500/15' : isKeno ? 'bg-emerald-500/15' : 'bg-cyan-500/15'
          }`}
        />

        {/* En-tête du résultat officiel */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 border ${
                isEm
                  ? 'bg-amber-500/20 border-amber-400/45 text-amber-200'
                  : isKeno
                    ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                    : 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {isLoto
                  ? 'Résultat Officiel Loto FDJ'
                  : isEm
                    ? 'Résultat Officiel EuroMillions'
                    : isAmigo
                      ? `Résultat Officiel Amigo FDJ • Tirage #${latestDraw?.rankLabel || 'Live'}`
                      : 'Résultat Officiel Keno FDJ'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-black text-white">
              <Calendar className="w-4 h-4 text-cyan-300" />
              <span>{latestDraw?.date || 'Tirage officiel'}</span>
              {isKeno && latestDraw?.heure ? (
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-xs uppercase font-mono">
                  {latestDraw.heure}
                </span>
              ) : null}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {latestDraw?.jackpot ? (
              <div className="px-3.5 py-1.5 rounded-xl bg-black/50 border border-amber-400/35 text-xs">
                <span className="text-slate-400 mr-1.5">Jackpot :</span>
                <strong className="text-amber-300 font-black text-sm">{latestDraw.jackpot}</strong>
              </div>
            ) : null}

            {isEm && latestDraw?.myMillion ? (
              <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-mono">
                <span className="text-amber-200/80 mr-1.5">My Million :</span>
                <strong className="text-amber-200 font-black">{latestDraw.myMillion}</strong>
              </div>
            ) : null}

            {isKeno && latestDraw?.multiplier ? (
              <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs font-mono font-black text-amber-300">
                Multiplicateur x{latestDraw.multiplier}
              </div>
            ) : null}

            {isKeno && latestDraw?.numero7 ? (
              <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-mono text-emerald-200">
                Numéro 7 <strong>{latestDraw.numero7}</strong>
              </div>
            ) : null}
          </div>
        </div>

        {/* Sphères Officielles du Tirage + Métriques Clés */}
        <div className="relative z-10 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className={isKeno ? 'keno-draw-grid' : 'flex flex-wrap items-center gap-2 sm:gap-3'}>
            {nums.map((n, idx) => (
              <div
                key={`${n}-${idx}`}
                className={`${
                  isKeno ? 'w-10 h-10 sm:w-11 sm:h-11 text-sm' : 'w-12 h-12 sm:w-14 sm:h-14 text-base sm:text-lg'
                } rounded-full font-mono font-black flex items-center justify-center shadow-[0_8px_22px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.45)] ${
                  isEm
                    ? 'bg-gradient-to-b from-indigo-400 via-blue-600 to-indigo-900 text-white border border-indigo-300/60'
                    : isKeno
                      ? 'bg-gradient-to-b from-emerald-300 via-teal-500 to-teal-800 text-slate-950 border border-emerald-200/70'
                      : 'bg-gradient-to-b from-cyan-300 via-sky-500 to-blue-800 text-white border border-cyan-200/60'
                }`}
              >
                {String(n).padStart(2, '0')}
              </div>
            ))}

            {isLoto && chance !== null ? (
              <>
                <span className="text-xl font-black text-slate-400 mx-0.5">+</span>
                <div
                  title="Numéro Chance Officiel"
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-rose-400 via-rose-600 to-rose-900 text-white border-2 border-amber-300/70 font-mono text-base sm:text-lg font-black flex flex-col items-center justify-center shadow-[0_0_24px_rgba(244,63,94,0.45),inset_0_2px_4px_rgba(255,255,255,0.45)]"
                >
                  <span className="text-[8px] uppercase leading-none text-amber-200">Chance</span>
                  <span>{chance}</span>
                </div>
              </>
            ) : null}

            {isEm && stars.length > 0 ? (
              <>
                <span className="text-xl font-black text-slate-400 mx-0.5">+</span>
                {stars.map((s) => (
                  <div
                    key={`star-${s}`}
                    title="Étoile Officielle EuroMillions"
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-orange-700 text-slate-950 border-2 border-amber-100 font-mono text-base sm:text-lg font-black flex items-center justify-center shadow-[0_0_24px_rgba(245,158,11,0.45),inset_0_2px_4px_rgba(255,255,255,0.6)]"
                  >
                    ★{s}
                  </div>
                ))}
              </>
            ) : null}

            {isAmigo && yellowNums.length > 0 ? (
              <>
                <span className="text-xl font-black text-slate-400 mx-0.5">+</span>
                {yellowNums.map((y) => (
                  <div
                    key={`yel-${y}`}
                    title="Numéro Jaune Amigo"
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-amber-300 via-yellow-400 to-amber-600 text-slate-950 border-2 border-yellow-100 font-mono text-base sm:text-lg font-black flex items-center justify-center shadow-[0_0_20px_rgba(250,204,21,0.4),inset_0_2px_4px_rgba(255,255,255,0.6)]"
                  >
                    {String(y).padStart(2, '0')}
                  </div>
                ))}
              </>
            ) : null}
          </div>

          {/* Indicateurs Mathématiques du Tirage + Actions */}
          <div className="flex flex-col sm:items-start lg:items-end gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1.5 rounded-xl bg-black/45 border border-white/10 text-slate-300">
                Somme : <strong className="text-cyan-300">Σ {sum}</strong>
              </span>
              <span className="px-2.5 py-1.5 rounded-xl bg-black/45 border border-white/10 text-slate-300">
                Parité : <strong className="text-white">{evens}P / {odds}I</strong>
              </span>
              <span className="px-2.5 py-1.5 rounded-xl bg-black/45 border border-white/10 text-slate-300">
                Bas/Haut : <strong className="text-white">{lows}B / {highs}H</strong>
              </span>
              {!isKeno ? (
                <span className="px-2.5 py-1.5 rounded-xl bg-black/45 border border-white/10 text-slate-300">
                  Étendue : <strong className="text-amber-300">{spread}</strong>
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyResult}
                className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Résultat copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier le tirage</span>
                  </>
                )}
              </button>

              {onTestDrawInScanner && nums.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    onTestDrawInScanner(
                      nums,
                      isLoto && chance !== null ? [Number(chance)] : stars
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-xs font-bold text-cyan-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <SearchCheck className="w-3.5 h-3.5" />
                  <span>Analyser ce tirage</span>
                </button>
              ) : null}

              {ranks.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowRanks((v) => !v)}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-xs font-black text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {showRanks
                      ? 'Masquer les gains FDJ'
                      : `Rapports & Gains (${ranks.length} rangs)`}
                  </span>
                  {showRanks ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* TABLEAU OFFICIEL DES RAPPORTS & GAINS FDJ (RANGS 1..9 LOTO / 1..13 EUROMILLIONS) */}
        {showRanks && ranks.length > 0 ? (
          <div className="relative z-10 mt-2 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                <span>Tableau Officiel des Gains &amp; Gagnants ({latestDraw.date})</span>
              </h3>
              <span className="text-[11px] text-slate-400">Source : Rapports Officiels FDJ</span>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/45">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2 px-3">Rang</th>
                    <th className="py-2 px-3">Combinaison Gagnante</th>
                    <th className="py-2 px-3 text-right">Grilles Gagnantes</th>
                    <th className="py-2 px-3 text-right">Gain par Grille</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] font-mono">
                  {ranks.map((rk) => (
                    <tr key={rk.rank} className="hover:bg-white/[0.04]">
                      <td className="py-2 px-3 font-black text-cyan-300">#{rk.rank}</td>
                      <td className="py-2 px-3 font-sans font-semibold text-slate-200">
                        {rk.label}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-300">
                        {Number(rk.winners || 0).toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2 px-3 text-right font-black text-amber-300">
                        {rk.prize}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {/* RUBAN DES TIRAGES RÉCENTS EN HAUT POUR LECTURE IMMÉDIATE */}
        {recentDraws.length > 1 ? (
          <div className="relative z-10 mt-3 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                Tirages Officiels Précédents
              </span>
              <a
                href="#archives-officielles"
                className="text-[11px] font-bold text-cyan-300 hover:underline"
              >
                Voir l’historique ↓
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {recentDraws.slice(1, 5).map((dr: any, i: number) => {
                const dNums: number[] = (dr.blueBalls || dr.numbers_sorted || dr.numbers || []).map(Number);
                const dYellow: number[] = (dr.yellowBalls || []).map(Number);
                const dStars: number[] = (dr.stars_sorted || dr.stars || []).map(Number);
                const dChance = dr.chance ?? dr.chance_number;
                return (
                  <div
                    key={`${dr.id || dr.date}-${i}`}
                    className="p-2.5 rounded-xl bg-black/45 border border-white/[0.08] flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-300 font-semibold truncate">
                        {isAmigo ? `Tirage #${dr.rankLabel}` : dr.date_fr || dr.date}
                      </span>
                      {dr.heure ? (
                        <span className="text-[10px] uppercase font-mono text-emerald-300">
                          {dr.heure} {dr.multiplier ? `• x${dr.multiplier}` : ''}
                        </span>
                      ) : isAmigo ? (
                        <span className="text-[10px] font-mono text-amber-300">{dr.dateLabel}</span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-1 font-mono text-[11px] font-black">
                      {dNums.slice(0, isKeno ? 8 : 7).map((n: number, j: number) => (
                        <span
                          key={`${n}-${j}`}
                          className="w-6 h-6 rounded-md bg-white/[0.08] text-white flex items-center justify-center"
                        >
                          {String(n).padStart(2, '0')}
                        </span>
                      ))}
                      {isKeno && dNums.length > 8 ? (
                        <span className="text-[10px] text-slate-400">+{dNums.length - 8}</span>
                      ) : null}
                      {isLoto && dChance !== undefined ? (
                        <span className="w-6 h-6 rounded-md bg-rose-500/30 border border-rose-400/40 text-rose-200 flex items-center justify-center">
                          {dChance}
                        </span>
                      ) : null}
                      {isEm &&
                        dStars.map((st: number) => (
                          <span
                            key={`rs-${st}`}
                            className="w-6 h-6 rounded-md bg-amber-500/25 border border-amber-400/40 text-amber-300 flex items-center justify-center"
                          >
                            ★{st}
                          </span>
                        ))}
                      {isAmigo &&
                        dYellow.slice(0, 5).map((y: number) => (
                          <span
                            key={`ry-${y}`}
                            className="w-6 h-6 rounded-md bg-amber-500/25 border border-amber-400/40 text-amber-300 flex items-center justify-center"
                          >
                            {String(y).padStart(2, '0')}
                          </span>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Pied de carte : prochain tirage & moteur */}
        <div className="relative z-10 mt-4 pt-3 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              Historique{' '}
              <strong className="text-slate-200">
                {(periodDraws || archiveSize) ? (periodDraws || archiveSize).toLocaleString('fr-FR') : ''} tirages officiels
              </strong>{' '}
              
            </span>
          </span>
          {latestDraw?.nextDrawDate ? (
            <span>
              Prochain tirage <strong className="text-amber-300">{latestDraw.nextDrawDate}</strong>
            </span>
          ) : null}
        </div>
      </section> : <div className="draw-card text-slate-300" role="status">{loading ? 'Recherche du dernier tirage…' : 'Aucun résultat confirmé. Utilisez le bouton Actualiser pour réessayer.'}</div>}
    </div>
  );
}
