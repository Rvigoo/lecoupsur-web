'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Hash, Newspaper, Trophy, Award } from 'lucide-react';

interface JockeyStat {
  driver: string;
  starts: number;
  wins: number;
  top3: number;
  top5: number;
  win_rate: number;
  top3_rate: number;
}

interface NumStat {
  num: number;
  starts: number;
  wins: number;
  top3: number;
  top5: number;
  win_rate: number;
  top3_rate: number;
  top5_rate: number;
}

interface QuinteArticle {
  date: string;
  dateStr: string;
  raceId: string;
  hippodrome: string;
  title: string;
  boss?: {
    found: boolean;
    pion_100?: number[];
    coup_sur?: number[];
    selection_2sur4?: number[];
  } | null;
  pmuPressTop8: number[];
  specialQuinte8: number[];
  topComments: { num: number; rang: number | null; coteProb: string; commentaire: string }[];
}

export function TurfEditorialAndStats() {
  const [tab, setTab] = useState<'articles' | 'jockeys' | 'nummax'>('articles');
  const [data, setData] = useState<{
    totalRaces: number;
    topJockeys: JockeyStat[];
    numeroMax: NumStat[];
    quinteArticles: QuinteArticle[];
  } | null>(null);

  useEffect(() => {
    fetch('/api/turf-stats')
      .then((r) => r.json())
      .then((d) => {
        if (d?.success) setData(d);
      })
      .catch(() => {});
  }, []);

  if (!data) return null;

  return (
    <section className="rounded-2xl bg-gradient-to-b from-[#0b1528] to-[#060c18] border border-cyan-400/25 p-4 sm:p-5 space-y-4 shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-300">
            Rédaction &amp; Data Lab • {data.totalRaces.toLocaleString('fr-FR')} Courses PMU Analysées
          </span>
          <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
            Articles Quinté+ Journal Boss &amp; Statistiques Drivers / Numéro Max
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'articles' as const, label: 'Articles Quinté+', icon: Newspaper },
            { id: 'jockeys' as const, label: 'Stats Drivers', icon: Trophy },
            { id: 'nummax' as const, label: 'Numéro Max', icon: Hash },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                    : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ONGLET 1 : VRAIS ARTICLES QUINTÉ+ (COMMENTAIRES OFFICIELS + JOURNAL BOSS) */}
      {tab === 'articles' ? (
        <div className="space-y-4">
          {data.quinteArticles.map((art) => (
            <article
              key={art.dateStr}
              className="p-4 rounded-2xl bg-[#071122] border border-white/10 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-[10px] font-black uppercase text-amber-200">
                    Quinté+ {art.date} • {art.hippodrome} ({art.raceId})
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-white mt-1.5">
                    Analyse complète : {art.title || `Quinté+ de ${art.hippodrome}`}
                  </h3>
                </div>
                {art.specialQuinte8.length > 0 ? (
                  <div className="flex items-center gap-1">
                    {art.specialQuinte8.slice(0, 5).map((n, i) => (
                      <span
                        key={n}
                        className={`w-7 h-7 rounded-lg font-mono font-black text-xs flex items-center justify-center border ${
                          i === 0
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-cyan-500/15 text-cyan-100 border-cyan-400/40'
                        }`}
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              {art.boss?.found ? (
                <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-cyan-500/10 border border-amber-400/30 flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-black text-amber-300 uppercase tracking-wider flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    Spécial Journal Boss :
                  </span>
                  {art.boss.pion_100?.length ? (
                    <span className="text-white font-bold">
                      Pion 100% : <strong className="text-amber-300 font-mono">N°{art.boss.pion_100.join(' - N°')}</strong>
                    </span>
                  ) : null}
                  {art.boss.coup_sur?.length ? (
                    <span className="text-white font-bold">
                      Coup Sûr : <strong className="text-cyan-200 font-mono">N°{art.boss.coup_sur.join(' - N°')}</strong>
                    </span>
                  ) : null}
                  {art.boss.selection_2sur4?.length ? (
                    <span className="text-slate-200 font-semibold">
                      2sur4 : <strong className="text-emerald-300 font-mono">[ {art.boss.selection_2sur4.join(' - ')} ]</strong>
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {art.topComments.map((c) => (
                  <div
                    key={c.num}
                    className="p-3 rounded-xl bg-[#050c19] border border-white/[0.07] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-cyan-200 font-mono">
                        N°{c.num} {c.rang ? `• Favori Presse #${c.rang}` : ''}
                      </span>
                      {c.coteProb ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-[10px] font-mono font-bold text-emerald-300">
                          Cote prob. {c.coteProb}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{c.commentaire}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {/* ONGLET 2 : STATISTIQUES DRIVERS & JOCKEYS */}
      {tab === 'jockeys' ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 px-2">#</th>
                <th className="py-2 px-2">Driver / Jockey</th>
                <th className="py-2 px-2 text-right">Courses</th>
                <th className="py-2 px-2 text-right">Victoires</th>
                <th className="py-2 px-2 text-right">% Gagne</th>
                <th className="py-2 px-2 text-right">% Podium (Top 3)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {data.topJockeys.map((j, idx) => (
                <tr key={j.driver} className="hover:bg-white/[0.03]">
                  <td className="py-2 px-2 font-mono font-black text-amber-300">{idx + 1}</td>
                  <td className="py-2 px-2 font-bold text-white">{j.driver}</td>
                  <td className="py-2 px-2 text-right font-mono text-slate-300">{j.starts}</td>
                  <td className="py-2 px-2 text-right font-mono font-black text-emerald-300">{j.wins}</td>
                  <td className="py-2 px-2 text-right font-mono text-cyan-200">{j.win_rate}%</td>
                  <td className="py-2 px-2 text-right">
                    <div className="inline-flex items-center gap-2 justify-end">
                      <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                          style={{ width: `${Math.min(100, j.top3_rate)}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold text-white w-10 text-right">{j.top3_rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* ONGLET 3 : NUMÉRO MAX (STATISTIQUES PAR NUMÉRO DE DOSSARD) */}
      {tab === 'nummax' ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {data.numeroMax.map((item, idx) => (
            <div
              key={item.num}
              className={`p-3 rounded-xl border space-y-1.5 ${
                idx < 5
                  ? 'bg-gradient-to-br from-amber-500/15 to-[#071226] border-amber-400/45'
                  : 'bg-[#071122] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-base text-white">N°{item.num}</span>
                {idx < 5 ? (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-[10px] font-black text-amber-300">
                    TOP {idx + 1}
                  </span>
                ) : null}
              </div>
              <div className="text-[11px] text-slate-300 flex justify-between">
                <span>Top 5</span>
                <strong className="font-mono text-cyan-200">{item.top5_rate}%</strong>
              </div>
              <div className="text-[11px] text-slate-300 flex justify-between">
                <span>Gagnant</span>
                <strong className="font-mono text-emerald-300">{item.win_rate}%</strong>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {item.wins} vict. / {item.starts} courses
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
