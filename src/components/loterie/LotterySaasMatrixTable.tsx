'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpDown,
  Lock as LockIcon,
  Search,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  LayoutGrid,
  List,
  Flame,
  Snowflake,
} from 'lucide-react';
import { MacSegmentedControl, MacStudioWindow } from '@/components/macos/MacStudioControls';

type MatrixSortField =
  | 'NUMBER'
  | 'QUANTUM'
  | 'OUTPUTS'
  | 'CURRENT_GAP'
  | 'MAX_GAP'
  | 'RECENT_10';

type MatrixFilterStatus =
  | 'ALL'
  | 'HOT'
  | 'COLD'
  | 'PRIME'
  | 'EVEN'
  | 'ODD'
  | 'LOW'
  | 'HIGH';

interface LotterySaasMatrixTableProps {
  game: 'LOTO' | 'EUROMILLIONS' | 'KENO';
  ballsStats: any[];
  specialStats?: any[];
  periodDrawsCount?: number;
  isSubscribed?: boolean;
  isAuthenticated?: boolean;
  selectedBalls?: number[];
  selectedSpecials?: number[];
  onPickBall?: (num: number) => void;
  onPickSpecial?: (num: number) => void;
}

export function LotterySaasMatrixTable({
  game,
  ballsStats = [],
  specialStats = [],
  periodDrawsCount = 2000,
  isSubscribed = false,
  isAuthenticated = false,
  selectedBalls = [],
  selectedSpecials = [],
  onPickBall,
  onPickSpecial,
}: LotterySaasMatrixTableProps) {
  const isLoto = game === 'LOTO';
  const isEm = game === 'EUROMILLIONS';
  const isKeno = game === 'KENO';

  const [target, setTarget] = useState<'BALLS' | 'SPECIAL'>('BALLS');
  const [viewMode, setViewMode] = useState<'TABLE' | 'GRID'>('TABLE');
  const [sortField, setSortField] = useState<MatrixSortField>(
    isSubscribed ? 'QUANTUM' : 'OUTPUTS'
  );
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<MatrixFilterStatus>('ALL');
  const [posFilter, setPosFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAll, setShowAll] = useState<boolean>(false);

  const lowCutoff = isLoto ? 24 : isEm ? 25 : 28;
  const activeList = target === 'SPECIAL' && !isKeno ? specialStats : ballsStats;

  const toggleSort = (field: MatrixSortField) => {
    if (sortField === field) {
      setSortAsc((v) => !v);
    } else {
      setSortField(field);
      setSortAsc(field === 'NUMBER');
    }
  };

  const filteredList = useMemo(() => {
    let list = [...activeList];

    if (isKeno) {
      // Show active format balls first, keep all searchable
      if (!searchQuery.trim()) {
        list = list.filter((item) => item.activeInCurrentFormat !== false);
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim();
      list = list.filter((item) => String(item.number) === q || String(item.number).includes(q));
    }

    if (filterStatus === 'HOT') {
      list = list.filter(
        (n) => n.status === 'HOT_FORM' || (n.recent10Count ?? 0) >= 2
      );
    } else if (filterStatus === 'COLD') {
      list = list.filter(
        (n) =>
          n.status === 'COLD_GAP' ||
          n.sentiment === 'CRITICAL_GAP' ||
          (n.currentGap ?? n.current_gap ?? 0) >= (isKeno ? 6 : 11)
      );
    } else if (filterStatus === 'PRIME') {
      list = list.filter((n) => Boolean(n.isPrime));
    } else if (filterStatus === 'EVEN') {
      list = list.filter((n) => Number(n.number) % 2 === 0);
    } else if (filterStatus === 'ODD') {
      list = list.filter((n) => Number(n.number) % 2 !== 0);
    } else if (filterStatus === 'LOW') {
      list = list.filter((n) => Number(n.number) <= lowCutoff);
    } else if (filterStatus === 'HIGH') {
      list = list.filter((n) => Number(n.number) > lowCutoff);
    }

    if (posFilter !== 'ALL' && target === 'BALLS' && !isKeno) {
      const pNum = Number(posFilter.replace('POS', ''));
      list = list.filter((n) => Number(n[`pos${pNum}_count`] || 0) > 0);
    }

    list.sort((a, b) => {
      if (posFilter !== 'ALL' && target === 'BALLS' && !isKeno && sortField === 'OUTPUTS') {
        const pNum = Number(posFilter.replace('POS', ''));
        const pa = Number(a[`pos${pNum}_count`] || 0);
        const pb = Number(b[`pos${pNum}_count`] || 0);
        if (pb !== pa) return sortAsc ? pa - pb : pb - pa;
      }

      let va = 0;
      let vb = 0;
      if (sortField === 'NUMBER') {
        va = Number(a.number);
        vb = Number(b.number);
      } else if (sortField === 'QUANTUM') {
        va = Number(a.quantumScore ?? a.totalOutputs ?? a.outputs ?? 0);
        vb = Number(b.quantumScore ?? b.totalOutputs ?? b.outputs ?? 0);
      } else if (sortField === 'OUTPUTS') {
        va = Number(a.totalOutputs ?? a.outputs ?? 0);
        vb = Number(b.totalOutputs ?? b.outputs ?? 0);
      } else if (sortField === 'CURRENT_GAP') {
        va = Number(a.currentGap ?? a.current_gap ?? 0);
        vb = Number(b.currentGap ?? b.current_gap ?? 0);
      } else if (sortField === 'MAX_GAP') {
        va = Number(a.maxGap ?? a.max_gap ?? 0);
        vb = Number(b.maxGap ?? b.max_gap ?? 0);
      } else if (sortField === 'RECENT_10') {
        va = Number(a.recent10Count ?? 0);
        vb = Number(b.recent10Count ?? 0);
      }
      if (vb !== va) return sortAsc ? va - vb : vb - va;
      return Number(a.number) - Number(b.number);
    });

    return list;
  }, [activeList, filterStatus, posFilter, searchQuery, sortField, sortAsc, target, isKeno, lowCutoff]);

  const displayed = showAll || target === 'SPECIAL' ? filteredList : filteredList.slice(0, 15);

  const titleLabel = isLoto
    ? 'Grand Tableau Statistique SaaS — 49 Boules & 10 N° Chance'
    : isEm
      ? 'Grand Tableau Statistique SaaS — 50 Boules & 12 Étoiles'
      : 'Grand Tableau Statistique SaaS — Matrice Complète Keno';

  return (
    <MacStudioWindow
      title={titleLabel}
      subtitle={`Fréquences officielles, écarts actuels & max, forme 10 tirages, positions P1→P5 et affinités sur ${periodDrawsCount.toLocaleString('fr-FR')} tirages`}
      badge={`${filteredList.length} numéros`}
      headerRight={
        <div className="flex flex-wrap items-center gap-2">
          {!isKeno && specialStats.length > 0 ? (
            <MacSegmentedControl
              size="sm"
              value={target}
              onChange={(v) => setTarget(v as 'BALLS' | 'SPECIAL')}
              options={[
                { value: 'BALLS', label: isLoto ? '49 Boules' : '50 Boules' },
                { value: 'SPECIAL', label: isLoto ? '10 N° Chance' : '12 Étoiles' },
              ]}
            />
          ) : null}

          <div className="inline-flex rounded-xl bg-black/45 border border-white/10 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('TABLE')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'TABLE' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Tableau</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('GRID')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                viewMode === 'GRID' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grille</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* BARRE DE FILTRES PRO DU TABLEAU SAAS */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 rounded-2xl bg-[#0c1220] border border-white/[0.07]">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: 'Tous' },
                { id: 'HOT', label: '🔥 Chauds' },
                { id: 'COLD', label: '❄️ Écarts / Retards' },
                { id: 'EVEN', label: 'Pairs' },
                { id: 'ODD', label: 'Impairs' },
                { id: 'LOW', label: `Bas (1–${lowCutoff})` },
                { id: 'HIGH', label: `Hauts (${lowCutoff + 1}+)` },
                ...(!isKeno ? [{ id: 'PRIME', label: 'Premiers' }] : []),
              ] as Array<{ id: MatrixFilterStatus; label: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterStatus(f.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  filterStatus === f.id
                    ? 'bg-cyan-400 text-slate-950 font-black'
                    : 'bg-white/[0.04] hover:bg-white/[0.1] text-slate-300 border border-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isKeno && target === 'BALLS' ? (
              <select
                value={posFilter}
                onChange={(e) => setPosFilter(e.target.value)}
                className="rounded-xl bg-black/50 border border-white/10 px-2.5 py-1.5 text-xs font-bold text-slate-200 focus:outline-none focus:border-cyan-400"
              >
                <option value="ALL">Toutes positions (P1–P5)</option>
                <option value="POS1">Position 1 (Plus petite)</option>
                <option value="POS2">Position 2</option>
                <option value="POS3">Position 3 (Médiane)</option>
                <option value="POS4">Position 4</option>
                <option value="POS5">Position 5 (Plus grande)</option>
              </select>
            ) : null}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Chercher N°..."
                className="w-32 sm:w-36 rounded-xl bg-black/50 border border-white/10 pl-8 pr-2.5 py-1 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* RENDU VUE TABLEAU SAAS COMPLET */}
        {viewMode === 'TABLE' ? (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0a0f1c]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/95 border-b border-white/10 text-[11px] font-mono uppercase text-slate-400">
                  <th className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('NUMBER')}
                      className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                    >
                      <span>{target === 'SPECIAL' ? (isLoto ? 'Chance' : 'Étoile') : 'Boule'}</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('QUANTUM')}
                      className="inline-flex items-center gap-1 hover:text-amber-300 cursor-pointer"
                    >
                      <span>Score IA</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('OUTPUTS')}
                      className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                    >
                      <span>Sorties &amp; Fréq.</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('CURRENT_GAP')}
                      className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                    >
                      <span>Écart Actuel / Max</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 hidden md:table-cell">
                    <button
                      type="button"
                      onClick={() => toggleSort('RECENT_10')}
                      className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                    >
                      <span>10 Derniers</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  {!isKeno && target === 'BALLS' ? (
                    <th className="py-2.5 px-3 hidden lg:table-cell">Positions (P1→P5)</th>
                  ) : null}
                  {!isKeno ? (
                    <th className="py-2.5 px-3 hidden xl:table-cell">Top Affinités</th>
                  ) : null}
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06] font-mono tabular-nums">
                {displayed.map((item: any) => {
                  const num = Number(item.number);
                  const outs = Number(item.totalOutputs ?? item.outputs ?? 0);
                  const freqPct =
                    item.frequencyPct ||
                    `${((outs / Math.max(1, periodDrawsCount)) * 100).toFixed(2)}%`;
                  const curGap = Number(item.currentGap ?? item.current_gap ?? 0);
                  const maxGap = Number(item.maxGap ?? item.max_gap ?? Math.max(15, curGap + 5));
                  const avgGap = item.avgGap ?? item.avg_gap;
                  const gapRatio = Math.min(100, Math.round((curGap / Math.max(1, maxGap)) * 100));
                  const r10 = Number(item.recent10Count ?? 0);
                  const isHot = item.status === 'HOT_FORM' || r10 >= 2;
                  const isCold = item.status === 'COLD_GAP' || curGap >= (isKeno ? 7 : 12);
                  const isSelected =
                    target === 'SPECIAL'
                      ? selectedSpecials.includes(num)
                      : selectedBalls.includes(num);

                  return (
                    <tr
                      key={`${target}-${num}`}
                      className={`hover:bg-white/[0.04] transition-colors ${
                        isSelected ? 'bg-cyan-500/10' : ''
                      }`}
                    >
                      {/* Numéro */}
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center shadow ${
                              target === 'SPECIAL'
                                ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950'
                                : isEm
                                  ? 'bg-gradient-to-b from-indigo-400 to-blue-600 text-white'
                                  : isKeno
                                    ? 'bg-gradient-to-b from-emerald-400 to-teal-600 text-slate-950'
                                    : 'bg-gradient-to-b from-cyan-400 to-blue-600 text-slate-950'
                            }`}
                          >
                            {target === 'SPECIAL' ? `★${num}` : String(num).padStart(2, '0')}
                          </span>
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-sans">
                              {num % 2 === 0 ? 'Pair' : 'Impair'}
                              {item.primary_pos && target === 'BALLS' && !isKeno
                                ? ` • P${item.primary_pos}`
                                : ''}
                            </span>
                            {isHot ? (
                              <span className="text-[9.5px] text-emerald-300 font-sans font-bold inline-flex items-center gap-0.5">
                                <Flame className="w-2.5 h-2.5" /> Chaud
                              </span>
                            ) : isCold ? (
                              <span className="text-[9.5px] text-amber-300 font-sans font-bold inline-flex items-center gap-0.5">
                                <Snowflake className="w-2.5 h-2.5" /> En retard
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      {/* Score IA Quantum (VIP ou Verrouillé) */}
                      <td className="py-2.5 px-3">
                        {isSubscribed && item.quantumScore !== null && item.quantumScore !== undefined ? (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 font-black text-xs">
                            {Number(item.quantumScore).toFixed(1)}
                          </span>
                        ) : (
                          <Link
                            href={isAuthenticated ? '/tarifs' : '/client'}
                            className="px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10.5px] font-sans font-bold inline-flex items-center gap-1"
                          >
                            <LockIcon className="w-2.5 h-2.5" />
                            <span>IA VIP</span>
                          </Link>
                        )}
                      </td>

                      {/* Sorties & Fréquence */}
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-white">{outs}x</div>
                        <div className="text-[10.5px] text-cyan-300">{freqPct}</div>
                      </td>

                      {/* Écart Actuel / Max avec jauge */}
                      <td className="py-2.5 px-3 min-w-[140px]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span
                            className={`font-black ${
                              curGap === 0
                                ? 'text-emerald-300'
                                : isCold
                                  ? 'text-amber-300'
                                  : 'text-white'
                            }`}
                          >
                            {curGap === 0 ? 'Dernier tirage' : `Écart ${curGap}`}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {avgGap ? `Moy ${avgGap} • ` : ''}Max {maxGap}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                          <div
                            style={{ width: `${gapRatio}%` }}
                            className={`h-full rounded-full ${
                              gapRatio >= 65
                                ? 'bg-amber-400'
                                : gapRatio >= 35
                                  ? 'bg-cyan-400'
                                  : 'bg-emerald-400'
                            }`}
                          />
                        </div>
                      </td>

                      {/* Forme 10 Derniers */}
                      <td className="py-2.5 px-3 hidden md:table-cell">
                        <span
                          className={`px-2 py-0.5 rounded-md font-bold ${
                            r10 >= 2
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : r10 === 1
                                ? 'bg-cyan-500/15 text-cyan-200'
                                : 'bg-white/[0.04] text-slate-400'
                          }`}
                        >
                          {r10}/10
                        </span>
                      </td>

                      {/* Positions P1..P5 */}
                      {!isKeno && target === 'BALLS' ? (
                        <td className="py-2.5 px-3 hidden lg:table-cell">
                          <div className="flex items-center gap-1 text-[10.5px]">
                            {[1, 2, 3, 4, 5].map((p) => (
                              <span
                                key={`p-${p}`}
                                className={`px-1.5 py-0.5 rounded ${
                                  item.primary_pos === p
                                    ? 'bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-black'
                                    : 'bg-white/[0.04] text-slate-400'
                                }`}
                              >
                                P{p}:{item[`pos${p}_count`] || 0}
                              </span>
                            ))}
                          </div>
                        </td>
                      ) : null}

                      {/* Top Partenaires / Affinités */}
                      {!isKeno ? (
                        <td className="py-2.5 px-3 hidden xl:table-cell">
                          <div className="flex items-center gap-1">
                            {(item.topPartners || []).slice(0, 3).map((tp: any) => (
                              <span
                                key={`tp-${tp.number}`}
                                title={`${tp.count} sorties communes avec le N°${tp.number}`}
                                className="px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-200 text-[10.5px]"
                              >
                                N°{tp.number} <span className="text-slate-400">({tp.count})</span>
                              </span>
                            ))}
                          </div>
                        </td>
                      ) : null}

                      {/* Bouton Injecter */}
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            target === 'SPECIAL' ? onPickSpecial?.(num) : onPickBall?.(num)
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-400 text-slate-950 font-black'
                              : 'bg-white/[0.06] hover:bg-cyan-500/25 text-cyan-200 border border-white/10'
                          }`}
                        >
                          <PlusCircle className="w-3 h-3" />
                          <span>{isSelected ? 'Choisi' : 'Grille'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* VUE GRILLE THERMIQUE COMPACTE */
          <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-10 gap-2">
            {filteredList.map((item: any) => {
              const num = Number(item.number);
              const curGap = Number(item.currentGap ?? item.current_gap ?? 0);
              const outs = Number(item.totalOutputs ?? item.outputs ?? 0);
              const r10 = Number(item.recent10Count ?? 0);
              const isHot = item.status === 'HOT_FORM' || r10 >= 2;
              const isCold = item.status === 'COLD_GAP' || curGap >= 12;
              return (
                <button
                  key={`grid-${num}`}
                  type="button"
                  onClick={() =>
                    target === 'SPECIAL' ? onPickSpecial?.(num) : onPickBall?.(num)
                  }
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    isHot
                      ? 'bg-emerald-500/12 border-emerald-400/35 hover:bg-emerald-500/20'
                      : isCold
                        ? 'bg-amber-500/12 border-amber-400/35 hover:bg-amber-500/20'
                        : 'bg-[#121826] border-white/10 hover:border-cyan-400/40'
                  }`}
                >
                  <div className="text-sm font-mono font-black text-white">
                    {target === 'SPECIAL' ? `★${num}` : String(num).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] font-mono text-cyan-300 mt-0.5">{outs}x</div>
                  <div className="text-[9.5px] font-mono text-slate-400">Éc. {curGap}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* BOUTON AFFICHER TOUTE LA MATRICE */}
        {viewMode === 'TABLE' && target === 'BALLS' && filteredList.length > 15 ? (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-xs font-black text-cyan-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showAll ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>Réduire à 15 numéros</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  <span>Afficher les {filteredList.length} numéros du tableau SaaS</span>
                </>
              )}
            </button>
          </div>
        ) : null}
      </div>
    </MacStudioWindow>
  );
}
