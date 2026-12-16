'use client';

import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Search,
  SlidersHorizontal,
  SearchCheck,
} from 'lucide-react';
import { MacStudioWindow } from '@/components/macos/MacStudioControls';

interface LotteryArchivesTableProps {
  game: 'LOTO' | 'EUROMILLIONS' | 'KENO';
  draws: any[];
  totalHistoricalDraws?: number;
  onScanDraw?: (numbers: number[], special: number[]) => void;
}

export function LotteryArchivesTable({
  game,
  draws = [],
  totalHistoricalDraws = 2000,
  onScanDraw,
}: LotteryArchivesTableProps) {
  const isLoto = game === 'LOTO';
  const isEm = game === 'EUROMILLIONS';
  const isKeno = game === 'KENO';

  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [dateSearch, setDateSearch] = useState<string>('');
  const [ballFilter, setBallFilter] = useState<string>('');
  const [parityFilter, setParityFilter] = useState<string>('ALL');
  const [visibleCount, setVisibleCount] = useState<number>(12);

  const lowCutoff = isLoto ? 24 : isEm ? 25 : 28;

  const filteredDraws = useMemo(() => {
    const wantedBalls = ballFilter
      .split(/[\s,;-]+/)
      .map((x) => Number(x.trim()))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 70);

    return draws.filter((dr) => {
      const dateTxt = String(dr.date_fr || dr.date || '').toLowerCase();
      if (dateSearch.trim() && !dateTxt.includes(dateSearch.trim().toLowerCase())) {
        return false;
      }

      const nums: number[] = (dr.numbers_sorted || dr.numbers || []).map(Number);
      if (wantedBalls.length > 0 && !wantedBalls.every((wb) => nums.includes(wb))) {
        return false;
      }

      if (!isKeno && parityFilter !== 'ALL') {
        const ev = nums.filter((n) => n % 2 === 0).length;
        if (String(ev) !== parityFilter) return false;
      }

      return true;
    });
  }, [draws, dateSearch, ballFilter, parityFilter, isKeno]);

  const displayed = filteredDraws.slice(0, visibleCount);

  return (
    <div id="archives-officielles">
      <MacStudioWindow
        title={`Tableau SaaS des Archives Officielles (${totalHistoricalDraws.toLocaleString('fr-FR')} tirages)`}
        subtitle="Historique vérifié des tirages avec Somme Σ, Parité, Bas/Haut et injection directe dans le scanner"
        badge={`${filteredDraws.length} affichables`}
        headerRight={
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            <span>{showFilters ? 'Masquer filtres' : 'Filtrer les tirages'}</span>
          </button>
        }
      >
        <div className="space-y-4">
          {showFilters ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-2xl bg-[#0c1220] border border-white/[0.08]">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  Date / Jour / Mois / Année
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={dateSearch}
                    onChange={(e) => setDateSearch(e.target.value)}
                    placeholder="Ex: Décembre 2026 ou Mardi"
                    className="w-full rounded-xl bg-black/50 border border-white/10 pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">
                  Contient le(s) numéro(s)
                </label>
                <input
                  type="text"
                  value={ballFilter}
                  onChange={(e) => setBallFilter(e.target.value)}
                  placeholder="Ex: 14 28"
                  className="w-full rounded-xl bg-black/50 border border-white/10 px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              {!isKeno ? (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Profil Pairs / Impairs
                  </label>
                  <select
                    value={parityFilter}
                    onChange={(e) => setParityFilter(e.target.value)}
                    className="w-full rounded-xl bg-black/50 border border-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="ALL">Toutes parités</option>
                    <option value="2">2 Pairs / 3 Impairs</option>
                    <option value="3">3 Pairs / 2 Impairs</option>
                    <option value="1">1 Pair / 4 Impairs</option>
                    <option value="4">4 Pairs / 1 Impair</option>
                    <option value="0">0 Pair / 5 Impairs</option>
                    <option value="5">5 Pairs / 0 Impair</option>
                  </select>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0a0f1c]">
            <table className={'archives-list w-full text-left border-collapse text-xs'+(isKeno?' keno-list':'')}>
              <thead>
                <tr className="bg-slate-900/95 border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                  <th className="py-2.5 px-3">Date du Tirage</th>
                  <th className="py-2.5 px-3">Combinaison Officielle</th>
                  <th className="py-2.5 px-3 text-center">Somme</th>
                  <th className="py-2.5 px-3 text-center hidden sm:table-cell">Pairs / Impairs</th>
                  <th className="py-2.5 px-3 text-center hidden md:table-cell">Bas / Haut</th>
                  {onScanDraw ? <th className="py-2.5 px-3 text-right">Action</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {displayed.map((dr: any, idx: number) => {
                  const nums: number[] = (dr.numbers_sorted || dr.numbers || []).map(Number);
                  const stars: number[] = (dr.stars_sorted || dr.stars || []).map(Number);
                  const chVal = dr.chance ?? dr.chance_number;
                  const sum = nums.reduce((a, b) => a + b, 0);
                  const evens = nums.filter((n) => n % 2 === 0).length;
                  const odds = Math.max(0, nums.length - evens);
                  const lows = nums.filter((n) => n <= lowCutoff).length;
                  const highs = Math.max(0, nums.length - lows);

                  return (
                    <tr
                      key={dr.id || `${dr.date}-${idx}`}
                      className="hover:bg-white/[0.04] transition-colors"
                    >
                      <td className="py-2.5 px-3 font-semibold text-white whitespace-nowrap">
                        <div>{dr.date_fr || dr.date}</div>
                        {isKeno && dr.heure ? (
                          <span className="text-[10px] font-mono uppercase text-emerald-300">
                            {dr.heure}{dr.multiplier ? ' · ×' + dr.multiplier : ''}
                          </span>
                        ) : null}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap items-center gap-1 font-mono tabular-nums">
                          {nums.map((n, bIdx) => (
                            <span
                              key={`${n}-${bIdx}`}
                              className="w-7 h-7 rounded-full bg-slate-800 border border-cyan-500/35 text-cyan-200 font-bold text-[11px] flex items-center justify-center"
                            >
                              {String(n).padStart(2, '0')}
                            </span>
                          ))}
                          {isLoto && chVal !== undefined ? (
                            <>
                              <span className="text-slate-500 font-bold mx-0.5">+</span>
                              <span className="w-7 h-7 rounded-full bg-rose-500/85 text-white font-black text-[11px] flex items-center justify-center">
                                {chVal}
                              </span>
                            </>
                          ) : null}
                          {isEm && stars.length > 0 ? (
                            <>
                              <span className="text-slate-500 font-bold mx-0.5">+</span>
                              {stars.map((s) => (
                                <span
                                  key={`s-${s}`}
                                  className="w-7 h-7 rounded-full bg-amber-500/85 text-slate-950 font-black text-[11px] flex items-center justify-center"
                                >
                                  ★{s}
                                </span>
                              ))}
                            </>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                          Σ {sum}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-slate-300 hidden sm:table-cell">
                        {evens}P / {odds}I
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-slate-400 hidden md:table-cell">
                        {lows}B / {highs}H
                      </td>
                      {onScanDraw ? (
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              onScanDraw(
                                nums,
                                isLoto && chVal !== undefined ? [Number(chVal)] : stars
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-cyan-400 text-cyan-200 hover:text-slate-950 border border-white/10 font-semibold text-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <SearchCheck className="w-3 h-3" />
                            <span>Scanner</span>
                          </button>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredDraws.length > 12 ? (
            <div className="flex justify-center gap-2 pt-1">
              {visibleCount < filteredDraws.length ? (
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 20)}
                  className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs font-black text-cyan-300 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                  <span>Voir la suite</span>
                </button>
              ) : null}
              {visibleCount > 12 ? (
                <button
                  type="button"
                  onClick={() => setVisibleCount(12)}
                  className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-xs font-bold text-slate-300 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                  <span>Réduire</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </MacStudioWindow>
    </div>
  );
}
