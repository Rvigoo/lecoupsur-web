'use client';

import React from 'react';
import Link from 'next/link';
import {
  BarChart3,
  TrendingUp,
  Scale,
  Layers,
  ShieldAlert,
  Star,
  Target,
  Lock as LockIcon,
  Crown,
} from 'lucide-react';
import { MacStudioWindow } from '@/components/macos/MacStudioControls';

interface LotteryAdvancedStatsPanelProps {
  game: 'LOTO' | 'EUROMILLIONS';
  forecast: any;
  positionalSummary?: any[];
  chanceOrStarsStats?: any[];
  isSubscribed?: boolean;
  isAuthenticated?: boolean;
  onPickBall?: (num: number) => void;
}

export function LotteryAdvancedStatsPanel({
  game,
  forecast,
  positionalSummary = [],
  chanceOrStarsStats = [],
  isSubscribed = false,
  isAuthenticated = false,
  onPickBall,
}: LotteryAdvancedStatsPanelProps) {
  if (!isSubscribed) {
    return (
      <MacStudioWindow
        title="Statistiques Avancées Markov, Loi Normale & Positions"
        subtitle="Distribution Pairs/Impairs Markov, courbe de Gauss des sommes, rebond des dizaines et matrice des 5 positions"
        badge="🔒 RÉSERVÉ VIP"
        headerRight={
          <Link
            href={isAuthenticated ? '/tarifs' : '/client'}
            className="px-3.5 py-1.5 rounded-[11px] bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 text-xs font-black inline-flex items-center gap-1.5"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{isAuthenticated ? 'Activer Pass VIP' : '3 Mois VIP Offerts'}</span>
          </Link>
        }
      >
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#0e1525] to-cyan-500/10 border border-amber-400/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
              <LockIcon className="w-4 h-4" />
              <span>Statistiques Avancées Verrouillées (VIP)</span>
            </div>
            <h3 className="text-base font-black text-white">
              Débloquez les probabilités de Markov, l’histogramme de Gauss des sommes et le tableau SaaS des 5 positions
            </h3>
            <p className="text-xs text-slate-300">
              Inclus gratuitement pendant <strong>3 mois</strong> dès la création de votre compte (et illimité pour les membres VIP &amp; Admin).
            </p>
          </div>
          <Link
            href={isAuthenticated ? '/tarifs' : '/client'}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shrink-0 shadow-lg"
          >
            <Crown className="w-4 h-4" />
            <span>{isAuthenticated ? 'Débloquer Stats Avancées' : 'Créer Compte (3M Offerts)'}</span>
          </Link>
        </div>
      </MacStudioWindow>
    );
  }

  if (!forecast) return null;

  const isLoto = game === 'LOTO';
  const parityFc = forecast.parityForecast;
  const sumFc = forecast.sumForecast;
  const hlFc = forecast.highLowForecast;
  const decFc = forecast.decadesForecast || forecast.decadeRebound;

  const parityProfiles: any[] = Array.isArray(parityFc?.profiles) ? parityFc.profiles : [];
  const sumBuckets: any[] = Array.isArray(sumFc?.buckets) ? sumFc.buckets : [];
  const decades: any[] = Array.isArray(decFc?.decades) ? decFc.decades : [];

  const topSpecials: any[] = isLoto
    ? [...chanceOrStarsStats]
        .sort((a, b) => (b.currentGap ?? b.current_gap ?? 0) - (a.currentGap ?? a.current_gap ?? 0))
        .slice(0, 4)
    : Array.isArray(forecast.topStars) && forecast.topStars.length > 0
      ? forecast.topStars
      : [...chanceOrStarsStats]
          .sort((a, b) => (b.currentGap ?? b.current_gap ?? 0) - (a.currentGap ?? a.current_gap ?? 0))
          .slice(0, 4);

  const maxBucketPct = Math.max(
    28,
    ...sumBuckets.map((b) => Number(b.condNextPct ?? b.historicalPct ?? 0))
  );

  return (
    <div className="space-y-6">
      {/* FENÊTRE 1 : STATISTIQUES AVANCÉES (PARITÉ MARKOV + COURBE DE GAUSS DES SOMMES) */}
      <MacStudioWindow
        title="Statistiques Avancées & Radar Mathématique"
        subtitle={`Analyse fréquentielle, transitions de Markov et loi normale sur ${(forecast.totalDrawsAnalyzed || 2000).toLocaleString('fr-FR')} tirages officiels`}
        badge="Analyse Quantitative"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* CARTE GAUCHE : DISTRIBUTION PAIRS / IMPAIRS */}
            <div className="lg:col-span-6 p-4 rounded-2xl bg-[#0e1525] border border-white/[0.08] space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5" />
                    <span>Distribution Pairs / Impairs</span>
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-white mt-0.5">
                    Duo optimal :{' '}
                    <span className="text-cyan-300">
                      {parityFc?.recommended?.shortLabel || '2P / 3I'}
                    </span>{' '}
                    &amp;{' '}
                    <span className="text-amber-300">
                      {parityFc?.runnerUp?.shortLabel || '3P / 2I'}
                    </span>
                  </h3>
                </div>
                {parityFc?.combinedTop2Pct ? (
                  <span className="px-2.5 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 font-mono text-xs font-black">
                    {parityFc.combinedTop2Pct}% des tirages
                  </span>
                ) : null}
              </div>

              <div className="space-y-2">
                {parityProfiles.map((p: any) => {
                  const pct = Number(p.probPct ?? p.historicalPct ?? 0);
                  const isOptimal = p.advice === 'OPTIMAL' || p.evens === 2 || p.evens === 3;
                  return (
                    <div key={`par-${p.evens}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className={isOptimal ? 'text-white font-black' : 'text-slate-400'}>
                          {p.shortLabel || `${p.evens}P / ${5 - p.evens}I`}
                          {isOptimal ? (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px]">
                              Cœur
                            </span>
                          ) : null}
                        </span>
                        <span className="text-slate-300">
                          <strong className={isOptimal ? 'text-cyan-300' : 'text-slate-300'}>
                            {pct.toFixed(1)}%
                          </strong>
                          {p.currentGap !== undefined ? (
                            <span className="text-slate-500 ml-2">Écart {p.currentGap}</span>
                          ) : null}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          style={{ width: `${Math.min(100, pct * 2.4)}%` }}
                          className={`h-full rounded-full ${
                            isOptimal
                              ? 'bg-gradient-to-r from-cyan-400 to-blue-500'
                              : 'bg-slate-600'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CARTE DROITE : COURBE DE GAUSS DES SOMMES */}
            <div className="lg:col-span-6 p-4 rounded-2xl bg-[#0e1525] border border-white/[0.08] space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Loi Normale &amp; Somme des 5 Boules</span>
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-white mt-0.5">
                    Zone Cœur :{' '}
                    <span className="text-emerald-300 font-mono">
                      Σ {sumFc?.sweetSpotMin ?? 104}–{sumFc?.sweetSpotMax ?? 150}
                    </span>{' '}
                    (Cible ~{sumFc?.predictedSum ?? 126})
                  </h3>
                </div>
                {sumFc?.regimeTag ? (
                  <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[10px] font-black">
                    {sumFc.regimeTag}
                  </span>
                ) : null}
              </div>

              {/* 3 KPIs Somme */}
              <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="p-2 rounded-xl bg-black/40 border border-white/[0.07]">
                  <div className="text-[10px] text-slate-400 font-sans">Dernier Tirage</div>
                  <div className="text-sm font-black text-white">Σ {sumFc?.lastDrawSum ?? '—'}</div>
                </div>
                <div className="p-2 rounded-xl bg-black/40 border border-white/[0.07]">
                  <div className="text-[10px] text-slate-400 font-sans">Moyenne Hist.</div>
                  <div className="text-sm font-black text-cyan-300">
                    Σ {sumFc?.historicalMean ?? 125}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-black/40 border border-emerald-400/30">
                  <div className="text-[10px] text-emerald-300 font-sans">Projection</div>
                  <div className="text-sm font-black text-emerald-300">
                    Σ ~{sumFc?.predictedSum ?? 126}
                  </div>
                </div>
              </div>

              {/* Histogramme en cloche des 7 tranches */}
              {sumBuckets.length > 0 ? (
                <div className="grid grid-cols-7 gap-1.5 pt-2 items-end h-28">
                  {sumBuckets.map((b: any) => {
                    const pct = Number(b.condNextPct ?? b.historicalPct ?? 0);
                    const barHeight = Math.max(14, Math.round((pct / maxBucketPct) * 76));
                    const highlight = Boolean(b.isPredictedCenter || b.isSweetSpot);
                    return (
                      <div
                        key={b.label}
                        className="flex flex-col items-center justify-end gap-1 h-full"
                      >
                        <span className="text-[10px] font-mono text-slate-300 font-bold">
                          {pct.toFixed(0)}%
                        </span>
                        <div
                          style={{ height: `${barHeight}px` }}
                          className={`w-full rounded-t-lg transition-all ${
                            b.isPredictedCenter
                              ? 'bg-gradient-to-t from-amber-500 to-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                              : highlight
                                ? 'bg-gradient-to-t from-cyan-600 to-cyan-300'
                                : 'bg-white/15'
                          }`}
                        />
                        <span className="text-[9.5px] font-mono text-slate-400 whitespace-nowrap">
                          {b.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {sumFc?.regimeExplanation ? (
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {sumFc.regimeExplanation}
                </p>
              ) : null}
            </div>
          </div>

          {/* 4 CARTES INDICATEURS PRO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {/* 1. Bas / Haut */}
            <div className="p-3.5 rounded-2xl bg-[#0e1525] border border-white/[0.08] space-y-1.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Équilibre Bas / Haut</span>
              </div>
              <div className="text-sm font-black text-white">
                {hlFc?.recommended?.shortLabel || '2B / 3H'} ({hlFc?.recommended?.probPct ?? 32.9}%)
              </div>
              <p className="text-[11px] text-slate-400">
                Second choix :{' '}
                <strong className="text-slate-200">
                  {hlFc?.runnerUp?.shortLabel || '3B / 2H'} ({hlFc?.runnerUp?.probPct ?? 32.1}%)
                </strong>
                . Évitez 5 boules du même côté (&lt; 3%).
              </p>
            </div>

            {/* 2. Dizaines en Rebond */}
            <div className="p-3.5 rounded-2xl bg-[#0e1525] border border-white/[0.08] space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Dizaines &amp; Alertes Rebond</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {decades.map((d: any) => {
                  const alert = d.status === 'REBOUND_ALERT' || (d.absentDrawsGap ?? 0) >= 1;
                  return (
                    <span
                      key={d.label}
                      className={`px-2 py-0.5 rounded-lg text-[10.5px] font-mono font-bold border ${
                        alert
                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                          : 'bg-white/[0.05] border-white/10 text-slate-300'
                      }`}
                    >
                      {d.label.split(' ')[0]} {alert ? `⚡Écart ${d.absentDrawsGap}` : '✓'}
                    </span>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400">
                88% des tirages couvrent <strong>3 ou 4 dizaines</strong> distinctes.
              </p>
            </div>

            {/* 3. Chance / Étoiles en Écart */}
            <div className="p-3.5 rounded-2xl bg-[#0e1525] border border-white/[0.08] space-y-2">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5" />
                <span>{isLoto ? 'N° Chance en Maturité' : 'Étoiles en Maturité'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {topSpecials.map((sp: any) => {
                  const num = sp.star ?? sp.number;
                  const gap = sp.gap ?? sp.currentGap ?? sp.current_gap ?? 0;
                  return (
                    <span
                      key={`sp-${num}`}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 font-mono text-xs font-black"
                    >
                      ★{num} <span className="text-[10px] font-normal text-amber-100/80">(Éc.{gap})</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400">
                {isLoto
                  ? 'Numéros Chance ayant dépassé ou approchant leur cycle moyen.'
                  : 'Étoiles 1–12 présentant la plus forte maturité statistique.'}
              </p>
            </div>

            {/* 4. Anti-Partage Rang 1 */}
            <div className="p-3.5 rounded-2xl bg-[#0e1525] border border-white/[0.08] space-y-1.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Stratégie Jackpot Solo</span>
              </div>
              <div className="text-sm font-black text-white">Inclure ≥ 2 boules &gt; 31</div>
              <p className="text-[11px] text-slate-400">
                Les joueurs humains sur-jouent les dates (1–31). Intégrer 32–{isLoto ? '49' : '50'}{' '}
                réduit le partage du Rang 1 de <strong>62%</strong>.
              </p>
            </div>
          </div>
        </div>
      </MacStudioWindow>

      {/* FENÊTRE 2 : TABLEAU SAAS DE SYNTHÈSE DES 5 POSITIONS (BOULE 1 À BOULE 5) */}
      {positionalSummary.length > 0 ? (
        <MacStudioWindow
          title="Tableau SaaS des 5 Positions de Tirage (1ère à 5ème Boule triée)"
          subtitle="Zones idéales, moyennes historiques et numéros dominants sur chaque position de sortie"
          badge="Tableau Positionnel SaaS"
        >
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0b101d]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-mono uppercase text-slate-400">
                  <th className="py-2.5 px-3">Position</th>
                  <th className="py-2.5 px-3">Zone Idéale</th>
                  <th className="py-2.5 px-3">Moyenne / Médiane</th>
                  <th className="py-2.5 px-3 hidden sm:table-cell">Parité Position</th>
                  <th className="py-2.5 px-3">Top 5 Numéros Historiques (Cliquables)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] font-mono">
                {positionalSummary.map((ps: any) => (
                  <tr key={`pos-${ps.position}`} className="hover:bg-white/[0.03]">
                    <td className="py-3 px-3 font-black text-cyan-300 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Position #{ps.position}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-black">
                        [{ps.idealMin} – {ps.idealMax}]
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-300">
                      Moy. <strong className="text-white">{ps.avgValue}</strong> • Méd.{' '}
                      <strong className="text-slate-200">{ps.medianValue}</strong>
                    </td>
                    <td className="py-3 px-3 text-slate-300 hidden sm:table-cell">
                      {ps.evenPct}% Pair / {ps.oddPct}% Impair
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(ps.topBalls || []).slice(0, 5).map((tb: any) => (
                          <button
                            key={`p${ps.position}-b${tb.number}`}
                            type="button"
                            onClick={() => onPickBall?.(Number(tb.number))}
                            title={`${tb.count} sorties en Position #${ps.position} (${tb.pct}%) • Écart actuel ${tb.currentGap}`}
                            className="px-2 py-1 rounded-lg bg-[#162033] hover:bg-cyan-500/25 border border-cyan-400/30 text-white text-[11px] font-black inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <span>{String(tb.number).padStart(2, '0')}</span>
                            <span className="text-[9.5px] text-cyan-300 font-normal">
                              ({tb.count}x)
                            </span>
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </MacStudioWindow>
      ) : null}
    </div>
  );
}
