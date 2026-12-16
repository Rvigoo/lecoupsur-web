'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Flame,
  RefreshCw,
  Lock as LockIcon,
  Sparkles,
  Trophy,
  Clock,
  Copy,
  Check,
  TrendingUp,
  Award,
  AlertCircle,
  ShieldCheck,
  Filter,
} from 'lucide-react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import {
  CinematicDynamicIsland,
  CinematicTextScramble,
} from '@/components/cinematic/CinematicComponents';
import { MacSegmentedControl, MacStudioWindow } from '@/components/macos/MacStudioControls';
import { TurfEditorialAndStats } from '@/components/turf/TurfEditorialAndStats';

interface RunnerItem {
  num: string;
  name: string;
  driver: string;
  trainer: string;
  trainerOpinion?: string;
  ageSexe?: string;
  corde?: string | number | null;
  oeilleres?: string;
  ferrure?: string;
  ferrureLabel?: string;
  gainsFormatted?: string;
  gainsCompact?: string;
  weightFormatted?: string;
  silkUrl?: string | null;
  musique?: string;
  musiqueLabel?: string;
  isNonPartant?: boolean;
  cote?: number | null;
  oddsTrend?: string;
  oddsDeltaPct?: number;
  driverSuccessRate?: number;
  jockeyWinsToday?: number;
  isEliteJockey?: boolean;
  vipLocked?: boolean;
  probPct?: number | null;
  evPct?: number | null;
  isValueBet?: boolean;
  isOverbetTrap?: boolean;
  kellyPct?: number | null;
  stakeEur?: number | null;
  rankIA?: number | null;
  scoreIA?: number | null;
  isBase?: boolean;
  isTocard?: boolean;
  inTicket?: boolean;
}

interface RaceSummary {
  id: string;
  reunion: string;
  course: string;
  hippo: string;
  title: string;
  startTime: string;
  diffMins: number;
  discipline: string;
  distance: string;
  allocation?: string;
  isQuinte: boolean;
  isPick5: boolean;
  status: string;
  runnersCount: number;
  arrival?: string[];
  vipLocked: boolean;
  ticket5: string[];
  ticket5Formatted: string;
  baseNum: string | null;
  tocardNum: string | null;
  confidence: number | null;
}

interface RaceDetail extends RaceSummary {
  pays?: string;
  runners: RunnerItem[];
}

function SilkBadge({ src, num }: { src?: string | null; num: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-500/20 border border-cyan-400/35 flex items-center justify-center font-mono font-black text-sm text-cyan-200 shrink-0">
        {num}
      </div>
    );
  }

  return (
    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center overflow-hidden shrink-0 p-1">
      <img
        src={src}
        alt={`Casaque N°${num}`}
        width={34}
        height={34}
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}

export default function TurfPmuPage() {
  const [activeView, setActiveView] = useState<'RACE' | 'MULTICOURSES' | 'LEDGER'>('RACE');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [dateFormatted, setDateFormatted] = useState('');
  const [serverTime, setServerTime] = useState('');
  const [totalRaces, setTotalRaces] = useState(0);
  const [quinteId, setQuinteId] = useState<string | null>(null);
  const [races, setRaces] = useState<RaceSummary[]>([]);
  const [activeRace, setActiveRace] = useState<RaceDetail | null>(null);
  const [selectedRaceId, setSelectedRaceId] = useState<string>('');
  const [weeklyLedger, setWeeklyLedger] = useState<any>(null);
  const [calibrationStats, setCalibrationStats] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [filterRole, setFilterRole] = useState<'ALL' | 'TICKET' | 'VALUE' | 'NON_PARTANT'>('ALL');
  const [sortBy, setSortBy] = useState<'IA' | 'ODDS' | 'NUM' | 'DRIVER'>('IA');
  const [reunionFilter, setReunionFilter] = useState<string>('ALL');
  const [copiedTicket, setCopiedTicket] = useState(false);

  const fetchTurfData = useCallback(async (raceId?: string, silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setErrorMsg('');

    try {
      const supabase = getSupabaseBrowser();
      const token = (await supabase.auth.getSession()).data.session?.access_token || '';
      const q = raceId ? `?raceId=${encodeURIComponent(raceId)}` : '';
      const res = await fetch(`/api/turf${q}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (data?.success) {
        setIsSubscribed(Boolean(data.isSubscribed));
        setIsAuthenticated(Boolean(data.isAuthenticated));
        setDateFormatted(data.dateFormatted || '');
        setServerTime(data.serverTime || '');
        setTotalRaces(data.totalRaces || data.races?.length || 0);
        setQuinteId(data.quinteId || null);
        setRaces(data.races || []);
        setActiveRace(data.activeRace || null);
        if (data.activeRace?.id && !raceId) {
          setSelectedRaceId(data.activeRace.id);
        }
        setWeeklyLedger(data.weeklyLedger || null);
        setCalibrationStats(data.calibrationStats || null);
      } else {
        setErrorMsg(data?.error || 'Impossible de charger les courses PMU.');
      }
    } catch {
      setErrorMsg('Erreur réseau lors de la récupération du flux Turf PMU.');
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchTurfData();
  }, [fetchTurfData]);

  const handleSelectRace = (raceId: string) => {
    setSelectedRaceId(raceId);
    setActiveView('RACE');
    fetchTurfData(raceId, true);
  };

  const reunions = useMemo(() => {
    const set = new Set<string>();
    for (const r of races) {
      if (r.reunion) set.add(r.reunion);
    }
    return ['ALL', ...Array.from(set)];
  }, [races]);

  const filteredRaces = useMemo(() => {
    if (reunionFilter === 'ALL') return races;
    return races.filter((r) => r.reunion === reunionFilter);
  }, [races, reunionFilter]);

  const displayedRunners = useMemo(() => {
    const list = [...(activeRace?.runners || [])];
    const filtered = list.filter((r) => {
      if (filterRole === 'NON_PARTANT') return Boolean(r.isNonPartant);
      if (r.isNonPartant) return false;
      if (filterRole === 'TICKET') return Boolean(r.inTicket || r.isBase || r.isTocard);
      if (filterRole === 'VALUE') return Boolean(r.isValueBet);
      return true;
    });

    filtered.sort((a, b) => {
      if (a.isNonPartant !== b.isNonPartant) return a.isNonPartant ? 1 : -1;
      if (sortBy === 'IA') {
        const sA = a.scoreIA ?? -1;
        const sB = b.scoreIA ?? -1;
        if (sB !== sA) return sB - sA;
        return (a.cote ?? 999) - (b.cote ?? 999);
      }
      if (sortBy === 'ODDS') {
        return (a.cote ?? 999) - (b.cote ?? 999);
      }
      if (sortBy === 'DRIVER') {
        return (b.driverSuccessRate ?? 0) - (a.driverSuccessRate ?? 0);
      }
      return Number(a.num) - Number(b.num);
    });

    return filtered;
  }, [activeRace, filterRole, sortBy]);

  const copyTicket = () => {
    if (!activeRace?.ticket5?.length) return;
    navigator.clipboard.writeText(`${activeRace.id} (${activeRace.hippo}) : ${activeRace.ticket5.join(' - ')}`);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* BANNIÈRE CINÉMATIQUE DYNAMIC ISLAND */}
      <CinematicDynamicIsland
        icon="🐎"
        title={`Turf PMU & Quinté+ Quantique — ${totalRaces || 39} Courses Analysées`}
        subtitle={
          quinteId
            ? `Quinté+ Officiel : ${quinteId} • Casaques officielles • Cotes PMU en direct`
            : 'Programme Multi-Courses R1 à R5 • Base IA, Tocards d’Or & Value Bets'
        }
        badge={dateFormatted || 'LIVE PMU'}
        details={
          <p>
            Flux hippique temps réel propulsé par le moteur quantitatif Le Coup Sûr IA : cotes évolutives, réussite driver, ferrures (D4/DA/DP) et sélection Quinté+ en 5 chevaux.
          </p>
        }
      />

      {/* EN-TÊTE STUDIO */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            <CinematicTextScramble text="TURF IA • QUINTÉ+ & MULTI-COURSES PMU" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Pronostics Turf PMU &amp;{' '}
            <span className="bg-gradient-to-r from-amber-300 via-cyan-300 to-cyan-300 bg-clip-text text-transparent">
              Quinté+ du Jour
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Analyse algorithmique des réunions françaises &amp; internationales : casaques officielles, musique, réussite driver/jockey, Value Bets (EV%) et Tickets Quinté+ en 5 chevaux.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <MacSegmentedControl
            value={activeView}
            onChange={setActiveView}
            options={[
              { value: 'RACE', label: 'Course & Partants', count: activeRace?.runnersCount },
              { value: 'MULTICOURSES', label: 'Programme Jour', count: races.length },
              { value: 'LEDGER', label: 'Bilan & ROI' },
            ]}
          />
          <button
            type="button"
            onClick={() => fetchTurfData(selectedRaceId || undefined, true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{refreshing ? 'Sync…' : 'Actualiser'}</span>
          </button>
        </div>
      </div>

      {/* BANDEAU VIP SI NON ABONNÉ */}
      {!isSubscribed ? (
        <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-cyan-950/75 via-[#07151a] to-amber-950/50 border border-cyan-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-cyan-300">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>APERÇU DÉCOUVERTE ACTIF (2 COURSES DÉBLOQUÉES)</span>
            </div>
            <p className="text-xs text-slate-300">
              {isAuthenticated
                ? 'Activez votre Pass VIP (ou profitez des 3 mois offerts App Mobile) pour débloquer le Ticket IA du Quinté+ et toutes les courses du jour.'
                : 'Créez votre compte gratuitement (3 mois d’accès VIP offerts) pour débloquer la sélection Quinté+ en 5 chevaux, les Tocards d’Or et les Value Bets.'}
            </p>
          </div>
          <Link
            href="/client"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Débloquer Tout le Turf (3 Mois Offerts)</span>
          </Link>
        </div>
      ) : null}

      {errorMsg ? (
        <div className="rounded-2xl p-4 bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {/* BARRE DE SÉLECTION RAPIDE DES RÉUNIONS & COURSES */}
      <MacStudioWindow
        title="Sélecteur Multi-Courses PMU"
        subtitle={`${dateFormatted || 'Aujourd’hui'} • Heure serveur ${serverTime || '--:--:--'}`}
        badge={`${races.length} COURSES`}
        headerRight={
          <div className="flex flex-wrap items-center gap-1">
            {reunions.map((re) => (
              <button
                key={re}
                type="button"
                onClick={() => setReunionFilter(re)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  reunionFilter === re
                    ? 'bg-cyan-500/25 border border-cyan-400/50 text-cyan-200'
                    : 'bg-white/[0.04] border border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {re === 'ALL' ? 'Toutes' : re}
              </button>
            ))}
          </div>
        }
      >
        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">
            Chargement du programme PMU et des cotes en direct…
          </div>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {filteredRaces.map((r) => {
              const selected = activeRace?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelectRace(r.id)}
                  className={`shrink-0 text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer min-w-[155px] ${
                    selected
                      ? 'bg-cyan-500/18 border-cyan-400/60 shadow-[0_0_20px_rgba(6, 182, 212,0.2)]'
                      : 'bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-black text-xs text-white">{r.id}</span>
                    {r.isQuinte ? (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400/50 text-amber-200 text-[9px] font-black">
                        QUINTÉ+
                      </span>
                    ) : r.isPick5 ? (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[9px] font-black">
                        PICK 5
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-400">{r.startTime}</span>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-200 truncate mt-1">
                    {r.hippo}
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400 mt-1">
                    <span className="truncate">{r.discipline}</span>
                    <span className={r.status === 'TERMINE' ? 'text-emerald-300/90 font-semibold shrink-0' : 'text-cyan-400 font-bold shrink-0'}>
                      {r.startTime}{r.status === 'TERMINE' ? ' • Arrivée' : ''}
                    </span>
                  </div>
                  {dateFormatted ? (
                    <div className="text-[9px] font-mono text-slate-500 mt-0.5">
                      📅 {dateFormatted}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </MacStudioWindow>

      {/* VUE 1 : COURSE SÉLECTIONNÉE + TICKET IA + PARTANTS */}
      {activeView === 'RACE' && activeRace ? (
        <div className="space-y-6">
          {/* CARTE SYNTHÈSE + PRONOSTIC IA 5 CHEVAUX */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-3xl p-5 sm:p-6 bg-[#0B0F17]/95 border border-white/[0.1] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-mono font-black text-xs">
                    {activeRace.id}
                  </span>
                  {activeRace.isQuinte ? (
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/45 text-amber-200 font-black text-xs inline-flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>QUINTÉ+ OFFICIEL</span>
                    </span>
                  ) : null}
                  <span className="px-2 py-1 rounded-lg bg-white/[0.05] text-slate-300 text-xs font-semibold">
                    {activeRace.discipline} • {activeRace.distance}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 font-bold">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{activeRace.startTime}</span>
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  {activeRace.hippo} — {activeRace.title}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {activeRace.runnersCount} partants
                  {activeRace.allocation ? ` • Dotation ${activeRace.allocation}` : ''}
                  {activeRace.pays ? ` • ${activeRace.pays}` : ''}
                </p>
              </div>

              {Array.isArray(activeRace.arrival) && activeRace.arrival.length > 0 ? (
                <div className="p-3.5 rounded-2xl bg-cyan-950/45 border border-cyan-400/35 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black text-cyan-300 uppercase">Arrivée Officielle :</span>
                  {activeRace.arrival.map((num, idx) => (
                    <span
                      key={`${num}-${idx}`}
                      className="px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 font-mono font-black text-xs"
                    >
                      {idx + 1}. N°{num}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {/* TICKET IA 5 CHEVAUX */}
            <div className="lg:col-span-5 rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-[#0c1d18] via-[#0B0F17] to-[#0a1622] border border-cyan-400/35 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <h3 className="text-sm font-black text-white">Sélection IA en 5 Chevaux</h3>
                </div>
                {!activeRace.vipLocked && activeRace.ticket5?.length > 0 ? (
                  <button
                    type="button"
                    onClick={copyTicket}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs font-bold text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedTicket ? (
                      <Check className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                    )}
                    <span>{copiedTicket ? 'Copié' : 'Copier'}</span>
                  </button>
                ) : null}
              </div>

              {activeRace.vipLocked ? (
                <div className="p-4 rounded-2xl bg-black/45 border border-amber-400/30 space-y-3 text-center">
                  <LockIcon className="w-6 h-6 text-amber-300 mx-auto" aria-hidden="true" />
                  <p className="text-xs font-bold text-white">
                    Pronostic IA &amp; Tocard d’Or réservés aux membres VIP
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Activez votre accès gratuit de 3 mois pour voir le Ticket 5, les probabilités IA et les Value Bets EV%.
                  </p>
                  <Link
                    href="/client"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs"
                  >
                    <span>Activer mes 3 Mois Offerts</span>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {(activeRace.ticket5 || []).map((num, idx) => (
                      <div
                        key={num}
                        className={`px-3.5 py-2 rounded-xl font-mono font-black text-sm border ${
                          idx === 0
                            ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_0_16px_rgba(6, 182, 212,0.4)]'
                            : 'bg-white/[0.06] text-white border-white/15'
                        }`}
                      >
                        N°{num}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-black/35 border border-white/[0.07]">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Base Béton IA</div>
                      <div className="font-mono font-black text-cyan-300 text-sm mt-0.5">
                        {activeRace.baseNum ? `N°${activeRace.baseNum}` : '—'}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/35 border border-white/[0.07]">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Tocard Spéculatif</div>
                      <div className="font-mono font-black text-amber-300 text-sm mt-0.5">
                        {activeRace.tocardNum ? `N°${activeRace.tocardNum}` : '—'}
                      </div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <img
                      src={`/api/turf-ticket-card?reunion=${encodeURIComponent(activeRace.reunion)}&course=${encodeURIComponent(activeRace.course)}`}
                      alt={`Carte Ticket HD ${activeRace.reunion}${activeRace.course} ${activeRace.hippo}`}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                      className="w-full rounded-2xl border border-cyan-400/25 shadow-[0_12px_35px_rgba(0,0,0,0.6)]"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* TABLEAU DES PARTANTS AVEC CASAQUES */}
          <MacStudioWindow
            title={`Partants & Casaques — ${activeRace.id} ${activeRace.hippo}`}
            subtitle="Cotes PMU, réussite driver/jockey, ferrures, musique et probabilités quantitatives"
            badge={`${displayedRunners.length} CHEVAUX`}
            headerRight={
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Filter className="w-3 h-3" aria-hidden="true" />
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value as any)}
                    className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs text-white"
                  >
                    <option value="ALL">Tous les partants</option>
                    <option value="TICKET">Dans le Ticket IA</option>
                    <option value="VALUE">Value Bets (EV+)</option>
                    <option value="NON_PARTANT">Non-Partants</option>
                  </select>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-xs text-white"
                >
                  <option value="IA">Tri : Score IA</option>
                  <option value="ODDS">Tri : Cote PMU</option>
                  <option value="DRIVER">Tri : % Driver</option>
                  <option value="NUM">Tri : N° Corde/Programme</option>
                </select>
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[10.5px] uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">N° &amp; Casaque</th>
                    <th className="py-2.5 pr-3">Cheval / Musique</th>
                    <th className="py-2.5 pr-3">Driver / Entraîneur</th>
                    <th className="py-2.5 pr-3">Ferrure &amp; Gains</th>
                    <th className="py-2.5 pr-3 text-right">Cote PMU</th>
                    <th className="py-2.5 text-right">Indice IA / EV%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {displayedRunners.map((runner) => (
                    <tr
                      key={runner.num}
                      className={`hover:bg-white/[0.03] transition-colors ${
                        runner.isNonPartant ? 'opacity-45' : ''
                      }`}
                    >
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <SilkBadge src={runner.silkUrl} num={runner.num} />
                          <div>
                            <div className="font-mono font-black text-sm text-white">N°{runner.num}</div>
                            {runner.ageSexe ? (
                              <div className="text-[10px] text-slate-400">{runner.ageSexe}</div>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 pr-3 max-w-[260px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-extrabold text-white">{runner.name}</span>
                          {runner.isBase ? (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/45 text-cyan-300 text-[9px] font-black">
                              BASE
                            </span>
                          ) : null}
                          {runner.isTocard ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/45 text-amber-300 text-[9px] font-black">
                              TOCARD
                            </span>
                          ) : null}
                          {runner.inTicket && !runner.isBase && !runner.isTocard ? (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[9px] font-black">
                              TICKET
                            </span>
                          ) : null}
                        </div>
                        {runner.musique ? (
                          <div className="font-mono text-[10.5px] text-slate-400 truncate mt-0.5">
                            {runner.musique}
                          </div>
                        ) : null}
                      </td>

                      <td className="py-3 pr-3">
                        <div className="font-semibold text-slate-200">
                          {runner.driver || '—'}
                          {runner.driverSuccessRate ? (
                            <span className="ml-1.5 text-[10px] font-mono text-cyan-300">
                              ({runner.driverSuccessRate}%)
                            </span>
                          ) : null}
                        </div>
                        <div className="text-[11px] text-slate-400">{runner.trainer || '—'}</div>
                      </td>

                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-1.5">
                          {runner.ferrure ? (
                            <span className="px-1.5 py-0.5 rounded bg-white/[0.08] text-amber-200 font-mono font-bold text-[10px]">
                              {runner.ferrure}
                            </span>
                          ) : null}
                          {runner.oeilleres ? (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200 text-[10px] font-bold">
                              {runner.oeilleres}
                            </span>
                          ) : null}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {runner.gainsCompact || runner.gainsFormatted || runner.weightFormatted || '—'}
                        </div>
                      </td>

                      <td className="py-3 pr-3 text-right font-mono tabular-nums">
                        <div className="font-black text-sm text-white">
                          {runner.cote ? `${runner.cote.toFixed(1)}` : '—'}
                        </div>
                        {runner.oddsTrend && runner.oddsTrend !== 'STABLE' ? (
                          <div
                            className={`text-[10px] font-bold ${
                              runner.oddsTrend === 'BAISSE' ? 'text-cyan-400' : 'text-amber-400'
                            }`}
                          >
                            {runner.oddsTrend}
                          </div>
                        ) : null}
                      </td>

                      <td className="py-3 text-right font-mono tabular-nums">
                        {runner.vipLocked ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-300 font-bold">
                            <LockIcon className="w-3 h-3" aria-hidden="true" />
                            <span>VIP</span>
                          </span>
                        ) : (
                          <div>
                            <div className="font-black text-cyan-300">
                              {runner.scoreIA !== null && runner.scoreIA !== undefined
                                ? `${runner.scoreIA.toFixed(1)} pts`
                                : '—'}
                            </div>
                            {runner.evPct !== null && runner.evPct !== undefined ? (
                              <div
                                className={`text-[10px] font-bold ${
                                  runner.evPct > 0 ? 'text-cyan-300' : 'text-slate-400'
                                }`}
                              >
                                {runner.probPct ? `${runner.probPct}% • ` : ''}
                                {runner.evPct > 0 ? `+${runner.evPct}% EV` : `${runner.evPct}% EV`}
                              </div>
                            ) : null}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </MacStudioWindow>
        </div>
      ) : null}

      {/* VUE 2 : PROGRAMME COMPLET MULTI-COURSES */}
      {activeView === 'MULTICOURSES' ? (
        <MacStudioWindow
          title="Programme Complet Multi-Courses PMU"
          subtitle="Cliquez sur une course pour afficher les partants, casaques et cotes"
          badge={`${filteredRaces.length} COURSES`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredRaces.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleSelectRace(r.id)}
                className="text-left p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] space-y-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-xs text-cyan-300">
                    {r.id} • {r.hippo}
                  </span>
                  <span className="font-mono text-xs text-slate-400">{r.startTime}</span>
                </div>
                <div className="text-sm font-bold text-white truncate">{r.title}</div>
                <div className="text-[11px] text-slate-400">
                  {r.discipline} • {r.distance} • {r.runnersCount} partants
                </div>
                <div className="pt-1 font-mono text-xs font-bold text-cyan-200">
                  {r.vipLocked ? '🔒 Ticket IA VIP' : `Ticket : ${r.ticket5Formatted}`}
                </div>
              </button>
            ))}
          </div>
        </MacStudioWindow>
      ) : null}

      {/* VUE 3 : BILAN & ROI HEBDOMADAIRE */}
      {activeView === 'LEDGER' ? (
        <MacStudioWindow
          title="Registre & Performance Quinté+ IA"
          subtitle="Suivi transparent des tickets publiés et du ROI hebdomadaire"
          badge={weeklyLedger?.weekId || 'BILAN'}
        >
          {weeklyLedger ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                  <div className="text-[11px] text-slate-400">Bankroll Départ</div>
                  <div className="text-xl font-black text-white mt-1">
                    {weeklyLedger.startingBankroll} €
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                  <div className="text-[11px] text-slate-400">Bankroll Actuelle</div>
                  <div className="text-xl font-black text-cyan-300 mt-1">
                    {weeklyLedger.currentBankroll} €
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                  <div className="text-[11px] text-slate-400">Profit Net</div>
                  <div className="text-xl font-black text-cyan-300 mt-1">
                    +{weeklyLedger.totalProfitEur} €
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                  <div className="text-[11px] text-slate-400">ROI Global</div>
                  <div className="text-xl font-black text-amber-300 mt-1 inline-flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" aria-hidden="true" />
                    <span>+{weeklyLedger.globalRoiPct}%</span>
                  </div>
                </div>
              </div>

              {Array.isArray(weeklyLedger.recentRecords) && weeklyLedger.recentRecords.length > 0 ? (
                <div className="space-y-2">
                  {weeklyLedger.recentRecords.map((rec: any, idx: number) => (
                    <div
                      key={`${rec.date}-${rec.race}-${idx}`}
                      className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-white">{rec.date}</span>{' '}
                        <span className="text-cyan-300 font-bold">
                          • {rec.hippo} ({rec.race})
                        </span>
                      </div>
                      <div className="font-mono text-slate-200">
                        Ticket : {(rec.ticket || []).join(' - ')}
                      </div>
                      <div className="font-mono font-bold text-amber-300">{rec.status}</div>
                    </div>
                  ))}
                </div>
              ) : null}

              {calibrationStats ? (
                <div className="text-[11px] text-slate-400">
                  Calibration active : {JSON.stringify(calibrationStats)}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              Bilan hebdomadaire en cours de synchronisation.
            </div>
          )}
        </MacStudioWindow>
      ) : null}

      <div className="mt-8">
        <TurfEditorialAndStats />
      </div>
    </div>
  );
}
