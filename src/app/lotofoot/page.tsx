'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Trophy,
  RefreshCw,
  Sliders,
  ShieldCheck,
  Copy,
  Check,
  Download,
  History,
  Sparkles,
  Filter,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Search,
  Printer,
} from 'lucide-react';
import {
  CinematicDynamicIsland,
  CinematicOdometer,
  CinematicTextScramble,
} from '@/components/cinematic/CinematicComponents';
import { TeamCrest } from '@/components/sports/TeamCrest';
import { MacMinMaxRange, MacSegmentedControl, MacStudioWindow } from '@/components/macos/MacStudioControls';

type Sign1N2 = '1' | 'N' | '2';
type ReductionGuarantee = 'INTEGRAL' | 'N-1' | 'N-2' | 'N-3';
interface MinMaxRange {
  min: number;
  max: number;
}
type LotoFootExpertFilters = Record<string, any> & { avoidAlreadyDrawn: boolean };

function emptyBounds(m: number): LotoFootExpertFilters {
  return {
    nb1: { min: 0, max: m },
    nbN: { min: 0, max: m },
    nb2: { min: 0, max: m },
    cons1: { min: 0, max: m },
    consN: { min: 0, max: m },
    cons2: { min: 0, max: m },
    consMax: { min: 1, max: m },
    alternances: { min: 0, max: m - 1 },
    symetries: { min: 0, max: Math.floor(m / 2) },
    diagonales: { min: 0, max: Math.max(0, m - 2) },
    pairesDiff: { min: 1, max: Math.min(9, m - 1) },
    tripletsDiff: { min: 1, max: Math.min(27, Math.max(1, m - 2)) },
    quadrupletsDiff: { min: 1, max: Math.min(81, Math.max(1, m - 3)) },
    avoidAlreadyDrawn: true,
  };
}

type FormatNum = 7 | 8 | 12 | 14 | 15;
type PeriodKey = '6M' | '1Y' | 'ALL';

const PERIOD_TABS: Array<{ key: PeriodKey; label: string; short: string }> = [
  { key: '6M', label: '6 Mois', short: '6 mois' },
  { key: '1Y', label: '1 An', short: '1 an' },
  { key: 'ALL', label: 'Tous (2004–2026)', short: 'toutes saisons' },
];

const FORMAT_TABS: Array<{ fmt: FormatNum; label: string; sub: string }> = [
  { fmt: 7, label: 'Loto Foot 7', sub: '7 matchs' },
  { fmt: 8, label: 'Loto Foot 8', sub: '8 matchs' },
  { fmt: 12, label: 'Loto Foot 12', sub: '12 matchs' },
  { fmt: 14, label: 'Loto Foot 14', sub: '14 matchs' },
  { fmt: 15, label: 'Loto Foot 15', sub: '15 matchs' },
];

// Couleurs style SofaScore / FootStats / Pronosoft selon le pourcentage / indice IA
function pctBadgeStyle(pct: number, selected: boolean): string {
  if (selected) {
    if (pct >= 50) {
      return 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-[0_0_16px_rgba(6, 182, 212,0.45)] font-black';
    }
    if (pct >= 30) {
      return 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.4)] font-black';
    }
    return 'bg-rose-500 text-white border-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.4)] font-black';
  }
  if (pct >= 50) {
    return 'bg-cyan-500/12 text-cyan-300 border-cyan-500/35 hover:bg-cyan-500/22';
  }
  if (pct >= 30) {
    return 'bg-amber-500/12 text-amber-300 border-amber-500/35 hover:bg-amber-500/22';
  }
  return 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20';
}

function ratingPillStyle(rating: number): string {
  if (rating >= 7.8) return 'bg-cyan-500 text-slate-950 font-black';
  if (rating >= 6.9) return 'bg-amber-400 text-slate-950 font-black';
  return 'bg-rose-500 text-white font-black';
}

interface FilterRowDef {
  key: Exclude<keyof LotoFootExpertFilters, 'avoidAlreadyDrawn'>;
  label: string;
  hint: string;
  absMax: (m: number) => number;
}

const FILTER_ROWS: FilterRowDef[] = [
  { key: 'nb1', label: 'Nombre de pronostics [ 1 ]', hint: 'Victoires Domicile', absMax: (m) => m },
  { key: 'nbN', label: 'Nombre de pronostics [ N ]', hint: 'Matchs Nuls', absMax: (m) => m },
  { key: 'nb2', label: 'Nombre de pronostics [ 2 ]', hint: 'Victoires Extérieur', absMax: (m) => m },
  { key: 'cons1', label: 'Consécutifs [ 1 ] max', hint: 'Suite max de 1 d’affilée', absMax: (m) => m },
  { key: 'consN', label: 'Consécutifs [ N ] max', hint: 'Suite max de N d’affilée', absMax: (m) => m },
  { key: 'cons2', label: 'Consécutifs [ 2 ] max', hint: 'Suite max de 2 d’affilée', absMax: (m) => m },
  { key: 'consMax', label: 'Consécutifs 1N2 global', hint: 'Suite max tous signes confondus', absMax: (m) => m },
  { key: 'alternances', label: 'Nombre d’alternances', hint: 'Changements de signe i → i+1', absMax: (m) => m - 1 },
  { key: 'symetries', label: 'Pronostics symétriques', hint: 'Miroir haut/bas de la grille', absMax: (m) => Math.floor(m / 2) },
  { key: 'diagonales', label: 'Nombre de diagonales', hint: 'Motifs 1-N-2 ou 2-N-1', absMax: (m) => Math.max(0, m - 2) },
  { key: 'pairesDiff', label: 'Paires différentes', hint: '9 paires possibles (11, 1N…)', absMax: (m) => Math.min(9, m - 1) },
  { key: 'tripletsDiff', label: 'Triplets différents', hint: '27 triplets possibles (Tiercés)', absMax: (m) => Math.min(27, Math.max(1, m - 2)) },
  { key: 'quadrupletsDiff', label: 'Quadruplets différents', hint: '81 quadruplets possibles (Quartés)', absMax: (m) => Math.min(81, Math.max(1, m - 3)) },
];

export default function LotoFootProStudioPage() {
  const [mainTab, setMainTab] = useState<'REDUCER' | 'HISTORY'>('REDUCER');
  const [selectedFormat, setSelectedFormat] = useState<FormatNum>(15);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>('ALL');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState('');

  const [apiData, setApiData] = useState<any>(null);
  const [picks, setPicks] = useState<Sign1N2[][]>([]);
  const [guarantee, setGuarantee] = useState<ReductionGuarantee>('N-1');
  const [targetCoveragePct, setTargetCoveragePct] = useState<number>(90);
  const [filters, setFilters] = useState<LotoFootExpertFilters>(() => emptyBounds(15));
  const [reductionResult, setReductionResult] = useState<any>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [bulletinView, setBulletinView] = useState<'OFFICIAL' | 'SHEET'>('OFFICIAL');
  const [copiedSingleIdx, setCopiedSingleIdx] = useState<number | null>(null);

  // Onglet Historique 1 An
  const [historyFilterFmt, setHistoryFilterFmt] = useState<string>('ALL');
  const [historyGrids, setHistoryGrids] = useState<any[]>([]);
  const [loadingHistoryList, setLoadingHistoryList] = useState(false);
  const [comboCheckInput, setComboCheckInput] = useState('');
  const [comboCheckResult, setComboCheckResult] = useState<{
    alreadyCameOut: boolean;
    matchedLabel?: string | null;
    referenceCount: number;
  } | null>(null);

  const loadData = async (forceSync = false, periodArg: PeriodKey = selectedPeriod) => {
    if (forceSync) setSyncing(true);
    else setLoading(true);

    try {
      const res = await fetch(
        `/api/lotofoot?period=${periodArg}&limit=160${forceSync ? '&sync=1' : ''}`
      );
      const d = await res.json();
      if (d?.success) {
        setApiData(d);
        setHistoryGrids(d.drawnGrids || []);
        if (forceSync) {
          setSyncToast(
            `Synchronisé : ${d.periodsMeta?.ALL?.totalGrids || d.summary?.totalGrids || 0} grilles historiques enregistrées sur le SaaS + prochaines grilles LF 7/8/12/14/15 à jour.`
          );
          setTimeout(() => setSyncToast(''), 5000);
        }
      }
    } catch {
      // ignore
    }
    setLoading(false);
    setSyncing(false);
  };

  useEffect(() => {
    loadData(false, selectedPeriod);
  }, []);

  // Recharger l'historique filtré par format et période (6M / 1Y / ALL)
  useEffect(() => {
    if (!apiData) return;
    setLoadingHistoryList(true);
    fetch(`/api/lotofoot?period=${selectedPeriod}&format=${historyFilterFmt}&limit=160`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.drawnGrids) setHistoryGrids(d.drawnGrids);
      })
      .catch(() => {})
      .finally(() => setLoadingHistoryList(false));
  }, [mainTab, historyFilterFmt, selectedPeriod]);

  const activeGrid = useMemo(() => {
    const ag = apiData?.activeGrids || {};
    const key = `lf${selectedFormat}`;
    const found = ag[key];
    if (found && Array.isArray(found.matches) && found.matches.length > 0) {
      return found;
    }
    // Fallback propre si aucune grille ouverte sur ce format précis ce jour-là
    const fallbackCount = selectedFormat;
    return {
      format: fallbackCount,
      type: `Loto Foot ${fallbackCount}`,
      title: `Simulateur Officiel Loto Foot ${fallbackCount}`,
      validation: 'Prochaine ouverture FDJ',
      jackpot:
        fallbackCount >= 14
          ? '500 000 €'
          : fallbackCount === 12
          ? '200 000 €'
          : fallbackCount === 8
          ? '150 000 €'
          : '100 000 €',
      matchesCount: fallbackCount,
      matches: Array.from({ length: fallbackCount }, (_, idx) => ({
        num: idx + 1,
        homeTeam: `Équipe Domicile ${idx + 1}`,
        awayTeam: `Équipe Extérieur ${idx + 1}`,
        homeLogo: '',
        awayLogo: '',
        league: 'Compétition Européenne',
        odds: { '1': '2.05', N: '3.30', '2': '3.55' },
        probabilities: { '1': 46, N: 28, '2': 26 },
        publicRepartition: { '1': 49, N: 27, '2': 24 },
        bestSign: '1' as Sign1N2,
        recommendedPicks: (idx < 4 ? ['1', 'N'] : ['1']) as Sign1N2[],
        aiRating: 7.5,
        colorTier: idx < 4 ? 'orange' : 'green',
        strategyLabel: idx < 4 ? 'Double Sécurisé' : 'Base Solide IA',
        predictedScore: '2-1',
      })),
    };
  }, [apiData, selectedFormat]);

  const matchCount = activeGrid?.matches?.length || selectedFormat;
  const currentPeriodMeta =
    apiData?.periodsMeta?.[selectedPeriod] || apiData?.periodsMeta?.ALL || null;
  const formatProfile =
    currentPeriodMeta?.statisticalProfiles?.[String(matchCount)]?.metrics ||
    apiData?.statisticalProfiles?.[String(matchCount)]?.metrics;

  // Initialiser les pronostics IA intelligents et les filtres dès qu'on change de format/grille
  useEffect(() => {
    if (!activeGrid?.matches) return;
    const mLen = activeGrid.matches.length;
    // Par défaut : bases vertes en simple, jusqu'à 5 doubles oranges/rouges pour un budget réaliste immédiat
    let doublesUsed = 0;
    let triplesUsed = 0;
    const initPicks: Sign1N2[][] = activeGrid.matches.map((m: any) => {
      const recs: Sign1N2[] = m.recommendedPicks || [m.bestSign || '1'];
      if (recs.length === 3 && triplesUsed < 2) {
        triplesUsed++;
        return ['1', 'N', '2'];
      }
      if (recs.length >= 2 && doublesUsed < 5) {
        doublesUsed++;
        return recs.slice(0, 2) as Sign1N2[];
      }
      return [m.bestSign || '1'];
    });
    setPicks(initPicks);
    setFilters(emptyBounds(mLen));
  }, [activeGrid]);

  const historicalSetSize = useMemo(() => {
    return (
      currentPeriodMeta?.uniqueCombinationsByFormat?.[String(matchCount)] ??
      apiData?.summary?.uniqueCombinationsByFormat?.[String(matchCount)] ??
      (apiData?.historicalCombinations?.[String(matchCount)] || []).length
    );
  }, [currentPeriodMeta, apiData, matchCount]);

  // Appel au moteur Réducteur hébergé sur le SaaS (selon la période 6M / 1Y / ALL)
  useEffect(() => {
    if (!activeGrid?.matches || picks.length !== activeGrid.matches.length) {
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      const probs = activeGrid.matches.map(
        (m: any) => m.probabilities || { '1': 42, N: 29, '2': 29 }
      );
      fetch('/api/lotofoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          action: 'reduce',
          period: selectedPeriod,
          picks,
          probabilities: probs,
          filters,
          guarantee,
          targetCoveragePct,
          maxOutputGrids: 300,
        }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.result) setReductionResult(d.result);
        })
        .catch(() => {});
    }, 90);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [activeGrid, picks, filters, guarantee, targetCoveragePct, selectedPeriod]);

  const togglePick = (matchIdx: number, sign: Sign1N2) => {
    setPicks((prev) =>
      prev.map((row, idx) => {
        if (idx !== matchIdx) return row;
        if (row.includes(sign)) {
          if (row.length === 1) return row; // Garder au moins 1 signe coché par match
          return row.filter((s) => s !== sign);
        }
        return [...row, sign].sort((a, b) => '1N2'.indexOf(a) - '1N2'.indexOf(b));
      })
    );
  };

  const applyPresetPicks = (mode: 'AI_OPTIMAL' | 'BASES_ONLY' | 'MAX_COVER') => {
    if (!activeGrid?.matches) return;
    if (mode === 'BASES_ONLY') {
      setPicks(activeGrid.matches.map((m: any) => [m.bestSign || '1']));
      return;
    }
    if (mode === 'MAX_COVER') {
      let d = 0;
      let t = 0;
      setPicks(
        activeGrid.matches.map((m: any) => {
          if (m.colorTier === 'red' && t < 3) {
            t++;
            return ['1', 'N', '2'];
          }
          if (m.colorTier !== 'green' && d < 7) {
            d++;
            return (m.recommendedPicks?.slice(0, 2) || ['1', 'N']) as Sign1N2[];
          }
          return [m.bestSign || '1'];
        })
      );
      return;
    }
    // AI_OPTIMAL
    let d = 0;
    let t = 0;
    setPicks(
      activeGrid.matches.map((m: any) => {
        const recs: Sign1N2[] = m.recommendedPicks || [m.bestSign || '1'];
        if (recs.length === 3 && t < 2) {
          t++;
          return ['1', 'N', '2'];
        }
        if (recs.length >= 2 && d < 5) {
          d++;
          return recs.slice(0, 2);
        }
        return [m.bestSign || '1'];
      })
    );
  };

  const setFilterBoth = (
    key: Exclude<keyof LotoFootExpertFilters, 'avoidAlreadyDrawn'>,
    minVal: number,
    maxVal: number,
    absMax: number
  ) => {
    const mn = Math.max(0, Math.min(absMax, Number.isFinite(minVal) ? minVal : 0));
    const mx = Math.max(mn, Math.min(absMax, Number.isFinite(maxVal) ? maxVal : absMax));
    setFilters((prev) => ({ ...prev, [key]: { min: mn, max: mx } }));
  };

  const formatGridsForExport = () => {
    if (!reductionResult?.grids?.length) return '';
    const header = `# ${activeGrid.title} | Garantie ${guarantee} | Couverture ${reductionResult.achievedCoveragePct}% | ${reductionResult.finalGridsCount} grilles (${reductionResult.priceEur} €)`;
    const lines = reductionResult.grids.map(
      (g: any) => `Grille #${String(g.index).padStart(2, '0')} : ${g.signs.join('-')}`
    );
    return [header, ...lines].join('\n');
  };

  const handleCopyGrids = () => {
    const txt = formatGridsForExport();
    if (!txt) return;
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadTxt = () => {
    const txt = formatGridsForExport();
    if (!txt) return;
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lotofoot-${selectedFormat}-reduit-${guarantee.toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Vérification instantanée d'une combinaison dans l'archive du SaaS (selon période 6M / 1Y / ALL)
  const normalizedCheckCombo = comboCheckInput.toUpperCase().replace(/[^1N2]/g, '');
  useEffect(() => {
    if (normalizedCheckCombo.length < 7) {
      setComboCheckResult(null);
      return;
    }
    const timer = setTimeout(() => {
      fetch('/api/lotofoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'check_combo',
          combo: normalizedCheckCombo,
          period: selectedPeriod,
        }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.success) {
            setComboCheckResult({
              alreadyCameOut: Boolean(d.alreadyCameOut),
              matchedLabel: d.matchedLabel || null,
              referenceCount: Number(d.referenceCount || 0),
            });
          }
        })
        .catch(() => {});
    }, 150);
    return () => clearTimeout(timer);
  }, [normalizedCheckCombo, selectedPeriod]);

  const activePeriodTotal =
    currentPeriodMeta?.totalGrids ||
    apiData?.summary?.totalGrids ||
    apiData?.summary?.totalGrids1Year ||
    565;
  const activePeriodCounts =
    currentPeriodMeta?.countsByFormat || apiData?.summary?.countsByFormat || {};

  const singlesCount = picks.filter((p) => p.length === 1).length;
  const doublesCount = picks.filter((p) => p.length === 2).length;
  const triplesCount = picks.filter((p) => p.length === 3).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7 tabular-nums">
      <CinematicDynamicIsland
        icon="⚽"
        title="Studio Loto Foot Pro 7 • 8 • 12 • 14 • 15 & Réducteur Expert IA"
        subtitle={`${apiData?.periodsMeta?.ALL?.totalGrids || activePeriodTotal} grilles officielles enregistrées sur le SaaS (6 Mois • 1 An • Tous) • Réduction -1 / -2 / -3`}
        badge="ANTI-DOUBLON SAAS"
      />

      {/* EN-TÊTE PRINCIPAL + SÉLECTEUR PÉRIODE (6 MOIS / 1 AN / TOUS) & FORMAT */}
      <div className="spotlight-card rounded-3xl p-6 sm:p-7 border border-cyan-500/35 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs font-black">
                🎯 PRÉCISION IA • INDICES COULEURS SOFASCORE / FOOTSTATS / PRONOSOFT
              </span>
              <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-bold">
                Base SaaS : 6 Mois • 1 An • Toutes Saisons
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
              <Trophy className="w-7 h-7 text-cyan-400 shrink-0" aria-hidden="true" />
              <CinematicTextScramble text="Système Réducteur Loto Foot & Archives Multi-Années" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              <CinematicOdometer
                value={activePeriodTotal}
                className="font-black text-cyan-300"
              />{' '}
              grilles sorties actives sur le filtre{' '}
              <strong className="text-cyan-300">
                {PERIOD_TABS.find((p) => p.key === selectedPeriod)?.label}
              </strong>{' '}
              (LF7 : {activePeriodCounts['7'] || 0}, LF8 : {activePeriodCounts['8'] || 0}, LF12 :{' '}
              {activePeriodCounts['12'] || 0}, LF14/15 :{' '}
              {(activePeriodCounts['14'] || 0) + (activePeriodCounts['15'] || 0)}) — stockées dans le SaaS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMainTab('REDUCER')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-black inline-flex items-center gap-2 cursor-pointer transition-all ${
                mainTab === 'REDUCER'
                  ? 'bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 shadow-[0_8px_24px_rgba(6, 182, 212,0.3)]'
                  : 'bg-white/[0.05] text-slate-200 hover:bg-white/[0.1] border border-white/10'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Grille &amp; Réducteur (-1/-2/-3)</span>
            </button>

            <button
              type="button"
              onClick={() => setMainTab('HISTORY')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-black inline-flex items-center gap-2 cursor-pointer transition-all ${
                mainTab === 'HISTORY'
                  ? 'bg-gradient-to-r from-cyan-400 to-cyan-400 text-slate-950 shadow-[0_8px_24px_rgba(6,182,212,0.3)]'
                  : 'bg-white/[0.05] text-slate-200 hover:bg-white/[0.1] border border-white/10'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Historique ({activePeriodTotal.toLocaleString('fr-FR')})</span>
            </button>

            <button
              type="button"
              onClick={() => loadData(true, selectedPeriod)}
              disabled={syncing}
              className="px-3.5 py-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Sync…' : 'Synchroniser'}</span>
            </button>
          </div>
        </div>

        {/* BARRE GLOBALE DE FILTRE TEMPOREL : 6 MOIS • 1 AN • TOUS */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-300">
              Période d’analyse &amp; anti-doublon :
            </span>
            {PERIOD_TABS.map((p) => {
              const pCount = apiData?.periodsMeta?.[p.key]?.totalGrids;
              const isSelected = selectedPeriod === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setSelectedPeriod(p.key)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-400 text-slate-950 font-black shadow-md'
                      : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1] border border-white/10'
                  }`}
                >
                  <span>{p.label}</span>
                  {typeof pCount === 'number' ? (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                        isSelected ? 'bg-slate-950/20 text-slate-950' : 'bg-white/10 text-cyan-300'
                      }`}
                    >
                      {pCount.toLocaleString('fr-FR')}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {syncToast ? (
          <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-xs font-bold text-cyan-200">
            ✓ {syncToast}
          </div>
        ) : null}

        {/* SÉLECTEUR DE FORMAT LOTO FOOT 7 / 8 / 12 / 14 / 15 */}
        {mainTab === 'REDUCER' ? (
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {FORMAT_TABS.map((t) => {
                const active = selectedFormat === t.fmt;
                const hasLive = Boolean(apiData?.activeGrids?.[`lf${t.fmt}`]);
                return (
                  <button
                    key={t.fmt}
                    type="button"
                    onClick={() => setSelectedFormat(t.fmt)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500 text-slate-950 font-black shadow-md'
                        : 'bg-white/[0.04] text-slate-200 hover:bg-white/[0.09] border border-white/10'
                    }`}
                  >
                    <span>{t.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                        active ? 'bg-slate-950/20 text-slate-950' : 'bg-white/10 text-cyan-300'
                      }`}
                    >
                      {hasLive ? 'LIVE' : t.sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Légende officielle des couleurs SofaScore / FootStats / Pronosoft */}
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-cyan-300 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                Vert (≥50% • Base IA Forte)
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                Orange (30–49% • Double)
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-300 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                Rouge (&lt;30% • Surprise)
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {loading ? (
        <div className="spotlight-card rounded-3xl p-12 text-center text-sm text-slate-400">
          Chargement des grilles Loto Foot 7/8/12/14/15 et de l’historique 1 an…
        </div>
      ) : mainTab === 'REDUCER' ? (
        <>
          {/* =============================================================== */}
          {/* SECTION PRINCIPALE : FEUILLE LOTO FOOT (GAUCHE) + RÉDUCTEUR     */}
          {/* =============================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* COLONNE GAUCHE (6 col) : MINI GRILLE OFFICIELLE COMPACTE 1 / N / 2 */}
            <div className="lg:col-span-6 spotlight-card rounded-2xl p-3 sm:p-4 border border-white/10 space-y-2.5">
              <div className="flex flex-col gap-2 pb-2.5 border-b border-white/10">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-black text-white truncate">
                      {activeGrid.title}
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      <strong className="text-slate-200">{activeGrid.validation}</strong> •{' '}
                      <span className="text-cyan-300 font-semibold">
                        {singlesCount}B · {doublesCount}D · {triplesCount}T
                      </span>
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-black shrink-0">
                    {activeGrid.jackpot}
                  </span>
                </div>

                {/* Pré-sélections rapides compactes */}
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyPresetPicks('AI_OPTIMAL')}
                    className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-[10.5px] font-black cursor-pointer truncate"
                  >
                    ✨ IA Optimal
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetPicks('BASES_ONLY')}
                    className="px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 text-[10.5px] font-bold cursor-pointer truncate"
                  >
                    100% Simples
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPresetPicks('MAX_COVER')}
                    className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 text-[10.5px] font-bold cursor-pointer truncate"
                  >
                    Couvrir Pièges
                  </button>
                </div>
              </div>

              {/* MINI GRILLE COMPACTE : 1 LIGNE PAR MATCH (SANS SCROLL EXCESSIF) */}
              <div className="space-y-1">
                {activeGrid.matches.map((m: any, idx: number) => {
                  const rowPicks = picks[idx] || ['1'];
                  const p1 = Number(m.probabilities?.['1'] || 40);
                  const pN = Number(m.probabilities?.N || 30);
                  const p2 = Number(m.probabilities?.['2'] || 30);

                  return (
                    <div
                      key={m.num || idx}
                      className="px-2 py-1 rounded-xl bg-[#040a15]/90 border border-white/[0.07] hover:border-cyan-400/35 transition-colors flex items-center justify-between gap-2"
                    >
                      {/* Numéro + Logos un peu gros + Noms compacts */}
                      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                        <span className="w-5 h-5 rounded-md bg-white/[0.07] text-[10px] font-mono font-black text-slate-300 flex items-center justify-center shrink-0">
                          {m.num || idx + 1}
                        </span>
                        <TeamCrest name={m.homeTeam} logo={m.homeLogo} size="md" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] sm:text-xs font-extrabold text-white truncate leading-tight">
                            {m.homeTeam} <span className="text-slate-500 font-normal">vs</span> {m.awayTeam}
                          </div>
                        </div>
                        <TeamCrest name={m.awayTeam} logo={m.awayLogo} size="md" />
                      </div>

                      {/* Boutons compacts [ 1 ] [ N ] [ 2 ] sur la même ligne */}
                      <div className="grid grid-cols-3 gap-1 w-[108px] sm:w-[126px] shrink-0">
                        {(
                          [
                            { s: '1' as Sign1N2, pct: p1 },
                            { s: 'N' as Sign1N2, pct: pN },
                            { s: '2' as Sign1N2, pct: p2 },
                          ] as const
                        ).map((cell) => {
                          const isChecked = rowPicks.includes(cell.s);
                          return (
                            <button
                              key={cell.s}
                              type="button"
                              onClick={() => togglePick(idx, cell.s)}
                              className={`py-0.5 px-1 rounded-lg border text-center transition-all cursor-pointer ${pctBadgeStyle(
                                cell.pct,
                                isChecked
                              )}`}
                            >
                              <div className="text-[11px] leading-tight font-black">{cell.s}</div>
                              <div className="text-[8.5px] font-mono opacity-85 leading-none">
                                {Math.round(cell.pct)}%
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* COLONNE DROITE (6 col) : MODE RÉDUCTION (-1/-2/-3) + COUVERTURE % + 13 FILTRES */}
            <div className="lg:col-span-6 space-y-5">
              {/* CARTE 1 : MODE DE RÉDUCTION & POURCENTAGE D'OBJECTIF + PRIX EN EUROS */}
              <div className="spotlight-card rounded-3xl p-5 sm:p-6 border border-cyan-400/40 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Mode Réduction &amp; Couverture Objectif</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-mono font-black">
                    1 Grille = 1 €
                  </span>
                </div>

                {/* Boutons Garantie Intégral / -1 / -2 / -3 */}
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { k: 'INTEGRAL' as ReductionGuarantee, title: 'Intégral', sub: `${matchCount}/${matchCount}` },
                      { k: 'N-1' as ReductionGuarantee, title: 'Réduc -1', sub: `${matchCount - 1}/${matchCount}` },
                      { k: 'N-2' as ReductionGuarantee, title: 'Réduc -2', sub: `${matchCount - 2}/${matchCount}` },
                      { k: 'N-3' as ReductionGuarantee, title: 'Réduc -3', sub: `${matchCount - 3}/${matchCount}` },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.k}
                      type="button"
                      onClick={() => setGuarantee(g.k)}
                      className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                        guarantee === g.k
                          ? 'bg-gradient-to-b from-cyan-400 to-teal-400 text-slate-950 border-cyan-200 font-black shadow-lg'
                          : 'bg-[#040914] text-slate-300 border-white/10 hover:border-cyan-400/40'
                      }`}
                    >
                      <div className="text-xs font-black">{g.title}</div>
                      <div className="text-[10px] font-mono opacity-80">Gar. {g.sub}</div>
                    </button>
                  ))}
                </div>

                {/* Pourcentage de Couverture de l'Objectif (ex: 90%) */}
                <div className="p-3.5 rounded-2xl bg-[#040914] border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">
                      Couverture de l’objectif ({guarantee})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 font-mono font-black">
                      {targetCoveragePct}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min={15}
                    max={100}
                    step={5}
                    value={targetCoveragePct}
                    onChange={(e) => setTargetCoveragePct(Number(e.target.value))}
                    aria-label="Pourcentage de couverture de l'objectif"
                    className="w-full accent-cyan-400 cursor-pointer"
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {[70, 80, 90, 95, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setTargetCoveragePct(pct)}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-bold cursor-pointer ${
                          targetCoveragePct === pct
                            ? 'bg-cyan-400 text-slate-950 font-black'
                            : 'bg-white/[0.05] text-slate-300 hover:bg-white/[0.1]'
                        }`}
                      >
                        {pct}%{pct === 90 ? ' (Optimal)' : ''}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Synthèse du Prix & Économie Réalisée */}
                {reductionResult ? (
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/75 via-[#061512] to-[#040a16] border border-cyan-400/45 space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-black/30 border border-white/[0.06]">
                        <div className="text-[10px] text-slate-400">Prix Intégral</div>
                        <div className="text-sm font-black text-slate-300 line-through">
                          {reductionResult.rawPriceEur.toLocaleString('fr-FR')} €
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-black/30 border border-white/[0.06]">
                        <div className="text-[10px] text-slate-400">Après Filtres</div>
                        <div className="text-sm font-black text-cyan-300">
                          {reductionResult.afterFiltersCount.toLocaleString('fr-FR')} gr.
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-cyan-500/20 border border-cyan-400/50">
                        <div className="text-[10px] text-cyan-200 font-bold">À Jouer</div>
                        <div className="text-lg font-black text-cyan-300">
                          {reductionResult.priceEur} €
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-200 pt-1">
                      <span>
                        Économie :{' '}
                        <strong className="text-cyan-400">
                          -{reductionResult.savedPct}% (-
                          {reductionResult.savedEur.toLocaleString('fr-FR')} €)
                        </strong>
                      </span>
                      <span>
                        Probabilité IA couverte :{' '}
                        <strong className="text-cyan-300">
                          {reductionResult.probabilityMassCoveredPct}%
                        </strong>
                      </span>
                    </div>

                    {reductionResult.excludedHistoricalCount > 0 ? (
                      <div className="text-[11px] text-amber-300 font-bold flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {reductionResult.excludedHistoricalCount} grille(s) déjà sortie(s) dans l’historique ont été automatiquement éliminées !
                        </span>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* CARTE 2 : LES 13 FILTRES COMBINATOIRES EXPERTS + ANTI-DOUBLON HISTORIQUE */}
              <div className="spotlight-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Filter className="w-4 h-4 text-cyan-400" />
                    <span>Filtres Combinatoires Min / Max</span>
                  </h3>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        fetch('/api/lotofoot', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            action: 'default_filters',
                            period: selectedPeriod,
                            matchCount,
                            mode: 'historical',
                          }),
                        })
                          .then((r) => r.json())
                          .then((d) => {
                            if (d?.filters) setFilters(d.filters);
                          })
                          .catch(() => {});
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-[10.5px] font-black cursor-pointer"
                    >
                      Calibrer ({PERIOD_TABS.find((p) => p.key === selectedPeriod)?.short})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilters(emptyBounds(matchCount))}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-slate-300 text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Élargir</span>
                    </button>
                  </div>
                </div>

                {/* Toggle Anti-Grilles Déjà Sorties */}
                <label className="p-3 rounded-2xl bg-[#051411] border border-cyan-400/35 flex items-center justify-between gap-3 cursor-pointer">
                  <div className="space-y-0.5">
                    <div className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Éviter les grilles déjà sorties ({historicalSetSize} réf.)</span>
                    </div>
                    <div className="text-[10.5px] text-slate-400">
                      Exclut toute combinaison identique déjà tombée sur Loto Foot {matchCount}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={filters.avoidAlreadyDrawn}
                    onChange={(e) =>
                      setFilters((prev) => ({ ...prev, avoidAlreadyDrawn: e.target.checked }))
                    }
                    className="w-4 h-4 accent-cyan-400 cursor-pointer"
                  />
                </label>

                {/* Liste complète des 13 Filtres Min / Max (contrôles tactiles macOS) */}
                <div className="max-h-[580px] overflow-y-auto space-y-2.5 pr-1">
                  {FILTER_ROWS.map((row) => {
                    const range = filters[row.key] as MinMaxRange;
                    const maxAllowed = row.absMax(matchCount);
                    const stat = formatProfile?.[row.key];
                    const periodHint = stat
                      ? `${row.hint} • moy ${stat.average}`
                      : row.hint;

                    return (
                      <MacMinMaxRange
                        key={row.key}
                        compact
                        label={row.label}
                        hint={periodHint}
                        absMin={0}
                        absMax={maxAllowed}
                        step={1}
                        minVal={range.min}
                        maxVal={range.max}
                        sweetMin={stat?.recommendedMin}
                        sweetMax={stat?.recommendedMax}
                        onChange={(mn, mx) => setFilterBoth(row.key, mn, mx, maxAllowed)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* BULLETINS OFFICIELS LOTO FOOT PRÊTS À JOUER (FDJ / PARIONS)     */}
          {/* =============================================================== */}
          <MacStudioWindow
            title={`Bulletins Loto Foot ${matchCount} Officiels (${reductionResult?.finalGridsCount || 0} grille${(reductionResult?.finalGridsCount || 0) > 1 ? 's' : ''} • ${reductionResult?.priceEur || 0} €)`}
            subtitle={`Garantie ${guarantee} à ${reductionResult?.achievedCoveragePct || 0}% • 100% inédites sur l’historique Loto Foot ${matchCount}`}
            badge="Prêts à valider FDJ"
            headerRight={
              <div className="flex flex-wrap items-center gap-2">
                <MacSegmentedControl
                  size="sm"
                  value={bulletinView}
                  onChange={setBulletinView}
                  options={[
                    { value: 'OFFICIAL', label: 'Bulletins Officiels' },
                    { value: 'SHEET', label: 'Feuille Multi-Grilles' },
                  ]}
                />

                <button
                  type="button"
                  onClick={() => window.print()}
                  disabled={!reductionResult?.grids?.length}
                  className="px-3 py-1.5 rounded-[10px] bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Imprimer</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyGrids}
                  disabled={!reductionResult?.grids?.length}
                  className="px-3 py-1.5 rounded-[10px] bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  {copiedAll ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Tout copier</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  disabled={!reductionResult?.grids?.length}
                  className="px-3.5 py-1.5 rounded-[10px] bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exporter .TXT</span>
                </button>
              </div>
            }
          >
            {!reductionResult?.grids?.length ? (
              <div className="p-8 rounded-2xl bg-rose-950/30 border border-rose-500/35 text-center space-y-2">
                <AlertTriangle className="w-6 h-6 text-rose-400 mx-auto" />
                <p className="text-xs font-bold text-rose-200">
                  Aucune grille ne correspond aux bornes Min/Max actuelles. Cliquez sur « Élargir » ou « Calibrer » dans les filtres.
                </p>
              </div>
            ) : bulletinView === 'SHEET' ? (
              /* FEUILLE MULTI-GRILLES OFFICIELLE FDJ (COLONNES CÔTE À CÔTE) */
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#070d18]">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0d172a] text-[11px] font-black text-slate-200">
                      <th className="py-2.5 px-3 w-10 text-slate-400">#</th>
                      <th className="py-2.5 px-3 min-w-[200px]">Affiche Officielle</th>
                      {reductionResult.grids.slice(0, 24).map((g: any) => (
                        <th key={g.index} className="py-2.5 px-2 text-center font-mono text-cyan-300 min-w-[44px]">
                          G{String(g.index).padStart(2, '0')}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {(activeGrid?.matches || []).map((m: any, mIdx: number) => (
                      <tr key={mIdx} className="hover:bg-white/[0.02]">
                        <td className="py-2 px-3 font-mono font-bold text-slate-400">
                          {String(mIdx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-2 px-3 font-semibold text-slate-100 whitespace-nowrap">
                          {m.homeTeam} – {m.awayTeam}
                        </td>
                        {reductionResult.grids.slice(0, 24).map((g: any) => {
                          const s: Sign1N2 = g.signs[mIdx];
                          const badgeCls =
                            s === '1'
                              ? 'bg-cyan-500 text-slate-950'
                              : s === 'N'
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-cyan-400 text-slate-950';
                          return (
                            <td key={g.index} className="py-1.5 px-1.5 text-center">
                              <span
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-md font-mono text-[11px] font-black ${badgeCls}`}
                              >
                                {s}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reductionResult.grids.length > 24 ? (
                  <div className="px-4 py-2 text-[11px] text-slate-400 border-t border-white/10">
                    Affichage des 24 premières grilles sur {reductionResult.grids.length} — basculez sur « Bulletins Officiels » ou exportez en .TXT pour la liste complète.
                  </div>
                ) : null}
              </div>
            ) : (
              /* VRAIS BULLETINS VERTICAUX OFFICIELS LOTO FOOT (CASES [1] [N] [2] PAR MATCH) */
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-[680px] overflow-y-auto pr-1">
                {reductionResult.grids.slice(0, 60).map((g: any) => {
                  const gridLine = g.signs.join('-');
                  return (
                    <article
                      key={g.index}
                      className="rounded-2xl overflow-hidden bg-[#0a1220] border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.45)] flex flex-col justify-between"
                    >
                      {/* En-tête officiel du ticket Loto Foot */}
                      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#0d2746] via-[#0e3259] to-[#0b233f] border-b border-cyan-400/25 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-cyan-400 text-slate-950 font-black text-[10px] tracking-wide">
                            LOTO FOOT {matchCount}
                          </span>
                          <span className="text-xs font-black text-white font-mono">
                            GRILLE #{String(g.index).padStart(2, '0')}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-cyan-200 font-mono text-[10.5px] font-bold">
                          Mise 1,00 €
                        </span>
                      </div>

                      {/* Liste verticale officielle des matchs 1..N avec cases [1] [N] [2] */}
                      <div className="divide-y divide-white/[0.06] px-3 py-1.5">
                        {g.signs.map((s: Sign1N2, sIdx: number) => {
                          const matchInfo = activeGrid?.matches?.[sIdx];
                          const label = matchInfo
                            ? `${matchInfo.homeTeam} – ${matchInfo.awayTeam}`
                            : `Match ${String(sIdx + 1).padStart(2, '0')}`;
                          return (
                            <div
                              key={sIdx}
                              className="py-1.5 flex items-center justify-between gap-2 text-[11px]"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-4 text-right font-mono text-[10px] text-slate-500 shrink-0">
                                  {sIdx + 1}
                                </span>
                                <span className="text-slate-200 font-medium truncate">
                                  {label}
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0" aria-label={`Pronostic match ${sIdx + 1} : ${s}`}>
                                {(['1', 'N', '2'] as Sign1N2[]).map((opt) => {
                                  const ticked = s === opt;
                                  return (
                                    <span
                                      key={opt}
                                      className={`w-6 h-5 rounded-[5px] border text-[10.5px] font-mono font-black flex items-center justify-center transition-colors ${
                                        ticked
                                          ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                                          : 'bg-black/35 text-slate-600 border-white/[0.08]'
                                      }`}
                                    >
                                      {opt}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Pied de bulletin officiel */}
                      <div className="px-3.5 py-2 bg-[#060c16] border-t border-white/[0.08] flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="text-slate-400 font-mono">
                          Répartition : {g.metrics.nb1}×[1] • {g.metrics.nbN}×[N] • {g.metrics.nb2}×[2]
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(gridLine).catch(() => {});
                            setCopiedSingleIdx(g.index);
                            setTimeout(() => setCopiedSingleIdx(null), 1500);
                          }}
                          className="px-2 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.13] text-slate-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedSingleIdx === g.index ? (
                            <>
                              <Check className="w-3 h-3 text-cyan-400" />
                              <span>Copié</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copier</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </MacStudioWindow>
        </>
      ) : (
        /* ================================================================= */
        /* ONGLET 2 : HISTORIQUE COMPLET 1 AN (LOTO FOOT 7, 8, 12, 14 & 15)  */
        /* ================================================================= */
        <div className="space-y-6">
          {/* Vérificateur instantané Anti-Doublon + Filtre par Format */}
          <div className="spotlight-card rounded-3xl p-5 sm:p-6 border border-cyan-500/35 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { k: 'ALL', label: 'Tous Formats' },
                  { k: '7', label: 'LF 7' },
                  { k: '8', label: 'LF 8' },
                  { k: '12', label: 'LF 12' },
                  { k: '14', label: 'LF 14' },
                  { k: '15', label: 'LF 15' },
                ].map((tab) => (
                  <button
                    key={tab.k}
                    type="button"
                    onClick={() => setHistoryFilterFmt(tab.k)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      historyFilterFmt === tab.k
                        ? 'bg-cyan-500 text-slate-950 font-black'
                        : 'bg-white/[0.05] text-slate-300 hover:text-white border border-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Vérificateur de combinaison déjà sortie */}
              <div className="relative w-full lg:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={comboCheckInput}
                  onChange={(e) => setComboCheckInput(e.target.value)}
                  placeholder="Tester une grille (ex: 1-N-1-2-1-1-N)…"
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {comboCheckResult !== null ? (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  comboCheckResult.alreadyCameOut
                    ? 'bg-rose-500/20 border border-rose-400/40 text-rose-200'
                    : 'bg-cyan-500/20 border border-cyan-400/40 text-cyan-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {comboCheckResult.alreadyCameOut
                    ? `⚠️ ALERTE DOUBLON : La combinaison ${normalizedCheckCombo} (${normalizedCheckCombo.length} matchs) EST DÉJÀ SORTIE (${comboCheckResult.matchedLabel || 'historique'}) sur les ${comboCheckResult.referenceCount.toLocaleString('fr-FR')} grilles de référence !`
                    : `✓ INÉDITE : La combinaison ${normalizedCheckCombo} (${normalizedCheckCombo.length} matchs) n’est jamais sortie parmi les ${comboCheckResult.referenceCount.toLocaleString('fr-FR')} grilles (${PERIOD_TABS.find((p) => p.key === selectedPeriod)?.label}).`}
                </span>
              </div>
            ) : null}
          </div>

          {/* Liste des Grilles Sorties avec Rapports & Métriques Combinatoires */}
          {loadingHistoryList ? (
            <div className="p-10 text-center text-sm text-slate-400">
              Chargement des grilles historiques…
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {historyGrids.map((g: any) => (
                <article
                  key={g.gridKey}
                  className="spotlight-card rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10.5px] font-black mr-2">
                        Loto Foot {g.format}
                      </span>
                      <strong className="text-xs sm:text-sm text-white">{g.label}</strong>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{g.dateIso}</span>
                  </div>

                  {/* Combinaison officielle sortie */}
                  <div className="flex flex-wrap gap-1">
                    {String(g.combination || '')
                      .split('')
                      .map((s: string, i: number) => (
                        <span
                          key={i}
                          className={`w-6 h-6 rounded-md text-[11px] font-mono font-black flex items-center justify-center ${
                            s === '1'
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/35'
                              : s === 'N'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/35'
                              : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                          }`}
                        >
                          {s}
                        </span>
                      ))}
                  </div>

                  {/* Métriques Pronosoft de ce tirage */}
                  {g.metrics ? (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 text-[10px] font-mono text-slate-300 bg-[#040914] p-2.5 rounded-xl border border-white/[0.06]">
                      <span>
                        1/N/2: {g.metrics.nb1}/{g.metrics.nbN}/{g.metrics.nb2}
                      </span>
                      <span>
                        Cons: {g.metrics.cons1}/{g.metrics.consN}/{g.metrics.cons2}
                      </span>
                      <span>Alt: {g.metrics.alternances}</span>
                      <span>Sym: {g.metrics.symetries}</span>
                      <span>Diag: {g.metrics.diagonales}</span>
                      <span>
                        P/T/Q: {g.metrics.pairesDiff}/{g.metrics.tripletsDiff}/
                        {g.metrics.quadrupletsDiff}
                      </span>
                    </div>
                  ) : null}

                  {/* Rapports FDJ officiels */}
                  {Array.isArray(g.payouts) && g.payouts.length > 0 ? (
                    <div className="flex flex-wrap gap-2 text-[10.5px]">
                      {g.payouts.slice(0, 3).map((p: any, pi: number) => (
                        <span
                          key={pi}
                          className="px-2 py-0.5 rounded-lg bg-amber-400/10 border border-amber-400/25 text-amber-200 font-mono"
                        >
                          {p.correct}/{g.format} : <strong>{p.amount}</strong> ({p.winners} gagn.)
                        </span>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
