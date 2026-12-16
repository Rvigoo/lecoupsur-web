'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Crown,
  Lock as LockIcon,
} from 'lucide-react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import {
  MacMinMaxRange,
  MacSegmentedControl,
  MacStudioWindow,
} from '@/components/macos/MacStudioControls';
import {
  LotteryOfficialResultHero,
  LotteryPeriod,
} from '@/components/loterie/LotteryOfficialResultHero';
import { LotteryAdvancedStatsPanel } from '@/components/loterie/LotteryAdvancedStatsPanel';
import { LotteryVipAiTickets } from '@/components/loterie/LotteryVipPaywallCard';
import { LotterySaasMatrixTable } from '@/components/loterie/LotterySaasMatrixTable';
import { LotteryArchivesTable } from '@/components/loterie/LotteryArchivesTable';

type BoardMode = 'COMPOSE' | 'INCLUDE' | 'EXCLUDE';

export default function EuroMillionsProStudioPage() {
  const [period, setPeriod] = useState<LotteryPeriod>('all');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [genLoading, setGenLoading] = useState<boolean>(false);
  const [genError, setGenError] = useState<string>('');
  const [saveMessage, setSaveMessage] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [daysRemaining, setDaysRemaining] = useState<number>(0);

  // Plateau tactile 1-50 & 12 Étoiles
  const [boardMode, setBoardMode] = useState<BoardMode>('COMPOSE');
  const [composedBalls, setComposedBalls] = useState<number[]>([7, 16, 24, 35, 44]);
  const [composedStars, setComposedStars] = useState<number[]>([3, 11]);
  const [mandatoryBalls, setMandatoryBalls] = useState<number[]>([]);
  const [excludedBalls, setExcludedBalls] = useState<number[]>([]);
  const [mandatoryStars, setMandatoryStars] = useState<number[]>([]);
  const [excludedStars, setExcludedStars] = useState<number[]>([]);
  const [scanReport, setScanReport] = useState<any>(null);

  // 5 Cadres Min / Max EuroMillions
  const [sumRange, setSumRange] = useState<[number, number]>([104, 154]);
  const [evensRange, setEvensRange] = useState<[number, number]>([2, 3]);
  const [lowsRange, setLowsRange] = useState<[number, number]>([2, 3]);
  const [decadesRange, setDecadesRange] = useState<[number, number]>([3, 4]);
  const [spreadRange, setSpreadRange] = useState<[number, number]>([24, 45]);
  const [ticketCount, setTicketCount] = useState<'5' | '8' | '10'>('5');

  const [tickets, setTickets] = useState<any[]>([]);
  const [distinctCovered, setDistinctCovered] = useState<number>(22);

  const scannerRef = useRef<HTMLDivElement | null>(null);

  const getAuthHeaders = async (): Promise<Record<string, string>> => {
    try {
      const supabase = getSupabaseBrowser();
      const token = (await supabase.auth.getSession()).data.session?.access_token || '';
      return token ? { Authorization: `Bearer ${token}` } : {};
    } catch {
      return {};
    }
  };

  const loadEuroMillions = useCallback(async (targetPeriod: LotteryPeriod = period) => {
    setLoading(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`/api/euromillions?period=${encodeURIComponent(targetPeriod)}`, {
        headers: authHeaders,
      });
      const d = await res.json();
      if (d?.success) {
        setData(d);
        setIsSubscribed(Boolean(d.isSubscribed));
        setIsAuthenticated(Boolean(d.isAuthenticated));
        setDaysRemaining(Number(d.daysRemaining || 0));
        if (d.forecast?.sweetSpotMin && d.forecast?.sweetSpotMax) {
          setSumRange([d.forecast.sweetSpotMin, d.forecast.sweetSpotMax]);
        }
        if (Array.isArray(d.forecast?.tickets)) {
          setTickets(d.forecast.tickets);
        }
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, [period]);

  useEffect(() => {
    loadEuroMillions(period);
  }, [period, loadEuroMillions]);

  useEffect(() => {
    if (composedBalls.length !== 5) {
      setScanReport(null);
      return;
    }
    const timer = setTimeout(() => {
      fetch('/api/euromillions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'evaluate_combo',
          numbers: composedBalls,
          stars: composedStars,
        }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.success) setScanReport(d.report);
        })
        .catch(() => {});
    }, 120);
    return () => clearTimeout(timer);
  }, [composedBalls, composedStars]);

  const handleBallClick = (num: number) => {
    if (boardMode === 'COMPOSE') {
      setComposedBalls((prev) => {
        if (prev.includes(num)) return prev.filter((x) => x !== num);
        if (prev.length >= 5) return [...prev.slice(1), num].sort((a, b) => a - b);
        return [...prev, num].sort((a, b) => a - b);
      });
      return;
    }
    if (boardMode === 'INCLUDE') {
      setExcludedBalls((prev) => prev.filter((x) => x !== num));
      setMandatoryBalls((prev) => {
        if (prev.includes(num)) return prev.filter((x) => x !== num);
        if (prev.length >= 4) return [...prev.slice(1), num].sort((a, b) => a - b);
        return [...prev, num].sort((a, b) => a - b);
      });
      return;
    }
    setMandatoryBalls((prev) => prev.filter((x) => x !== num));
    setExcludedBalls((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleStarClick = (star: number) => {
    if (boardMode === 'COMPOSE') {
      setComposedStars((prev) => {
        if (prev.includes(star)) return prev.length > 1 ? prev.filter((x) => x !== star) : prev;
        if (prev.length >= 2) return [prev[1], star].sort((a, b) => a - b);
        return [...prev, star].sort((a, b) => a - b);
      });
      return;
    }
    if (boardMode === 'INCLUDE') {
      setExcludedStars((prev) => prev.filter((x) => x !== star));
      setMandatoryStars((prev) => {
        if (prev.includes(star)) return prev.filter((x) => x !== star);
        if (prev.length >= 2) return [prev[1], star].sort((a, b) => a - b);
        return [...prev, star].sort((a, b) => a - b);
      });
      return;
    }
    setMandatoryStars((prev) => prev.filter((x) => x !== star));
    setExcludedStars((prev) =>
      prev.includes(star) ? prev.filter((x) => x !== star) : [...prev, star].sort((a, b) => a - b)
    );
  };

  const injectSingleBall = (num: number) => {
    setBoardMode('COMPOSE');
    setComposedBalls((prev) => {
      if (prev.includes(num)) return prev;
      if (prev.length >= 5) return [...prev.slice(1), num].sort((a, b) => a - b);
      return [...prev, num].sort((a, b) => a - b);
    });
    scannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const injectSingleStar = (star: number) => {
    setBoardMode('COMPOSE');
    setComposedStars((prev) => {
      if (prev.includes(star)) return prev;
      if (prev.length >= 2) return [prev[1], star].sort((a, b) => a - b);
      return [...prev, star].sort((a, b) => a - b);
    });
    scannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const injectFullDrawToScanner = (nums: number[], specials: number[]) => {
    setBoardMode('COMPOSE');
    if (nums.length >= 5) {
      setComposedBalls(nums.slice(0, 5).sort((a, b) => a - b));
    }
    if (specials.length >= 2) {
      setComposedStars(specials.slice(0, 2).sort((a, b) => a - b));
    }
    scannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleGenerateGrids = async () => {
    setGenError('');
    if (!isSubscribed) {
      setGenError(
        'Le générateur IA EuroMillions Quantum Markov est réservé aux abonnés VIP (3 mois offerts à la création de compte).'
      );
      return;
    }
    setGenLoading(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/euromillions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          sumMin: sumRange[0],
          sumMax: sumRange[1],
          evensMin: evensRange[0],
          evensMax: evensRange[1],
          lowsMin: lowsRange[0],
          lowsMax: lowsRange[1],
          decadesMin: decadesRange[0],
          decadesMax: decadesRange[1],
          spreadMin: spreadRange[0],
          spreadMax: spreadRange[1],
          mandatoryBalls,
          excludedBalls,
          mandatoryStars: mandatoryStars.length ? mandatoryStars : composedStars.slice(0, 1),
          excludedStars,
          ticketCount: Number(ticketCount),
        }),
      });
      const d = await res.json();
      if (res.status === 403 || d?.vipRequired) {
        setGenError(d?.error || 'Abonnement VIP requis.');
      } else if (d?.success && Array.isArray(d.tickets)) {
        setTickets(d.tickets);
        setDistinctCovered(d.distinctBallsCovered || 20);
      }
    } catch {
      setGenError('Erreur réseau.');
    }
    setGenLoading(false);
  };

  const handleResetRanges = () => {
    setSumRange([
      data?.forecast?.sweetSpotMin ?? 104,
      data?.forecast?.sweetSpotMax ?? 154,
    ]);
    setEvensRange([2, 3]);
    setLowsRange([2, 3]);
    setDecadesRange([3, 4]);
    setSpreadRange([24, 45]);
    setMandatoryBalls([]);
    setExcludedBalls([]);
    setMandatoryStars([]);
    setExcludedStars([]);
  };

  const handleSaveGrids = async () => {
    setSaveMessage('Sauvegarde en cours…');
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/client/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          grids: tickets
            .filter((t) => !t.vipLocked && Array.isArray(t.numbers) && t.numbers.length === 5)
            .map((t) => ({
              game: 'EUROMILLIONS',
              numbers: t.numbers,
              chance: t.stars?.[0] || 3,
              score: t.score,
              note: `EuroMillions ★${(t.stars || [3, 11]).join('-★')} • Somme ${t.sum}`,
            })),
        }),
      });
      const d = await res.json();
      if (res.status === 401) {
        setSaveMessage('Connectez-vous dans votre Espace Client (/client) pour sauvegarder vos grilles.');
      } else if (d?.success) {
        setSaveMessage('✓ Vos grilles EuroMillions ont été enregistrées dans votre Espace Client.');
      } else {
        setSaveMessage(d?.error || 'Impossible de sauvegarder.');
      }
    } catch {
      setSaveMessage('Erreur réseau.');
    }
  };

  const copyText = (key: string, txt: string) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const latest = data?.latestDraw || {date:'',numbers:[],ranks:[]};
  const fc = data?.forecast;
  const hotNumbers = new Set<number>(fc?.confluencePool || []);
  const composedSum = composedBalls.reduce((a, b) => a + b, 0);
  const composedEvens = composedBalls.filter((n) => n % 2 === 0).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-7 tabular-nums">
      {/* 1. EN HAUT DE PAGE : RÉSULTAT OFFICIEL EUROMILLIONS + MY MILLION + RAPPORTS 13 RANGS */}
      <LotteryOfficialResultHero
        game="EUROMILLIONS"
        period={period}
        onPeriodChange={setPeriod}
        loading={loading}
        onRefresh={() => loadEuroMillions(period)}
        totalDraws={data?.totalHistoricalDraws || data?.recentDraws?.length || 0}
        periodDraws={data?.periodDrawsCount || data?.totalHistoricalDraws || data?.recentDraws?.length || 0}
        isSubscribed={isSubscribed}
        isAuthenticated={isAuthenticated}
        daysRemaining={daysRemaining}
        latestDraw={latest}
        recentDraws={data?.recentDraws || []}
        onTestDrawInScanner={injectFullDrawToScanner}
      />

      {/* 2. PRONOSTICS & GRILLES IA EUROMILLIONS (AVEC ABONNEMENT VIP) */}
      <LotteryVipAiTickets
        game="EUROMILLIONS"
        isSubscribed={isSubscribed}
        isAuthenticated={isAuthenticated}
        tickets={tickets}
        distinctCovered={distinctCovered}
        confluencePool={fc?.confluencePool || []}
        confluenceLockedCount={fc?.confluenceLockedCount || 0}
        copiedKey={copiedKey}
        onCopy={copyText}
        onSaveGrids={handleSaveGrids}
        saveMessage={saveMessage}
        onSelectPoolBall={injectSingleBall}
      />

      {/* 3. STATISTIQUES AVANCÉES + TABLEAU SAAS DES 5 POSITIONS (VIP) */}
      <LotteryAdvancedStatsPanel
        game="EUROMILLIONS"
        forecast={fc}
        positionalSummary={data?.positionalSummary || []}
        chanceOrStarsStats={data?.starsStats || []}
        isSubscribed={isSubscribed}
        isAuthenticated={isAuthenticated}
        onPickBall={injectSingleBall}
      />

      {/* 4. LE GRAND TABLEAU STATISTIQUE DU SAAS (50 BOULES & 12 ÉTOILES) */}
      {isSubscribed && <LotterySaasMatrixTable
        game="EUROMILLIONS"
        ballsStats={data?.numbersStats || []}
        specialStats={data?.starsStats || []}
        periodDrawsCount={data?.periodDrawsCount || data?.totalHistoricalDraws || data?.recentDraws?.length || 0}
        isSubscribed={isSubscribed}
        isAuthenticated={isAuthenticated}
        selectedBalls={composedBalls}
        selectedSpecials={composedStars}
        onPickBall={injectSingleBall}
        onPickSpecial={injectSingleStar}
      />}

      {/* 5. SCANNER 0-DOUBLON GRATUIT & GÉNÉRATEUR IA MULTI-FILTRES VIP */}
      <div ref={scannerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <MacStudioWindow
          className="lg:col-span-7"
          title="Scanner Combinatoire 0-Doublon (1 à 50 + 12 Étoiles)"
          subtitle="Testez gratuitement votre combinaison sur l’historique officiel EuroMillions & Loto"
          badge={
            boardMode === 'COMPOSE'
              ? `${composedBalls.length}/5 + ★${composedStars.length}/2`
              : `${mandatoryBalls.length} fav. • ${excludedBalls.length} excl.`
          }
          headerRight={
            <MacSegmentedControl
              size="sm"
              value={boardMode}
              onChange={setBoardMode}
              options={[
                { value: 'COMPOSE', label: 'Ma grille', count: `${composedBalls.length}/5` },
                { value: 'INCLUDE', label: 'Favoris +', count: mandatoryBalls.length },
                { value: 'EXCLUDE', label: 'Écarter ✕', count: excludedBalls.length },
              ]}
            />
          }
        >
          <div className="space-y-5">
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2">
              {Array.from({ length: 50 }, (_, i) => i + 1).map((num) => {
                const isComposed = boardMode === 'COMPOSE' && composedBalls.includes(num);
                const isMand = mandatoryBalls.includes(num);
                const isExcl = excludedBalls.includes(num);
                const isHot = hotNumbers.has(num);

                let keyStyle =
                  'bg-[#151D2C] hover:bg-[#1E293D] text-slate-200 border-white/[0.09] shadow-[0_2px_0_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]';
                if (isComposed || (boardMode !== 'COMPOSE' && isMand)) {
                  keyStyle =
                    'bg-gradient-to-b from-indigo-400 to-blue-600 text-white font-black border-indigo-300 shadow-[0_0_18px_rgba(99,102,241,0.45)] scale-[1.03]';
                } else if (isExcl) {
                  keyStyle = 'bg-[#FF453A]/16 text-[#FF6961] border-[#FF453A]/40 line-through opacity-75';
                } else if (isMand) {
                  keyStyle = 'bg-indigo-500/20 text-indigo-300 border-indigo-400/50 font-bold';
                }

                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleBallClick(num)}
                    className={`relative h-10 rounded-[11px] border text-xs sm:text-sm font-mono font-semibold flex items-center justify-center transition-all cursor-pointer ${keyStyle}`}
                  >
                    <span>{String(num).padStart(2, '0')}</span>
                    {isHot && !isComposed && !isExcl ? (
                      <span
                        title="Pépite IA Markov"
                        className="w-1.5 h-1.5 rounded-full bg-[#FFD60A] absolute top-1.5 right-1.5"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-[16px] bg-black/45 border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Dock Étoiles (1 à 12)</span>
                <span className="text-[11px] text-slate-400 font-mono">
                  Sélectionnées :{' '}
                  <strong className="text-[#FFD60A]">
                    {composedStars.map((s) => `★${s}`).join(' ')}
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((st) => {
                  const isComp = boardMode === 'COMPOSE' && composedStars.includes(st);
                  const isMand = mandatoryStars.includes(st);
                  const isExcl = excludedStars.includes(st);

                  let stStyle = 'bg-[#151D2C] hover:bg-[#1E293D] text-slate-300 border-white/10';
                  if (isComp || (boardMode !== 'COMPOSE' && isMand)) {
                    stStyle =
                      'bg-gradient-to-b from-[#FFD60A] to-[#FF9F0A] text-slate-950 border-amber-200 font-black shadow-[0_0_15px_rgba(255,159,10,0.45)] scale-105';
                  } else if (isExcl) {
                    stStyle = 'bg-[#FF453A]/16 text-[#FF6961] border-[#FF453A]/40 line-through opacity-75';
                  }

                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStarClick(st)}
                      className={`h-9 rounded-[10px] border text-xs font-mono font-bold transition-all cursor-pointer ${stStyle}`}
                    >
                      ★{st}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-[16px] bg-[#111826] border border-white/[0.09] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {composedBalls.map((b) => (
                    <span
                      key={b}
                      className="w-8 h-8 rounded-full bg-gradient-to-b from-indigo-400 to-blue-600 text-white font-mono text-xs font-black flex items-center justify-center shadow"
                    >
                      {String(b).padStart(2, '0')}
                    </span>
                  ))}
                  <span className="text-slate-500 font-bold mx-0.5">+</span>
                  {composedStars.map((st) => (
                    <span
                      key={st}
                      className="w-8 h-8 rounded-full bg-gradient-to-b from-[#FFD60A] to-[#FF9F0A] text-slate-950 font-mono text-xs font-black flex items-center justify-center shadow"
                    >
                      ★{st}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-slate-300">
                    Somme :{' '}
                    <strong className={composedSum >= 104 && composedSum <= 154 ? 'text-[#38BDF8]' : 'text-[#FF9F0A]'}>
                      {composedSum}
                    </strong>
                  </span>
                  <span className="text-slate-300">
                    Parité :{' '}
                    <strong className="text-[#64D2FF]">
                      {composedEvens}P / {composedBalls.length - composedEvens}I
                    </strong>
                  </span>
                </div>
              </div>

              {scanReport ? (
                <div
                  className={`px-3 py-2 rounded-[11px] text-xs font-semibold flex items-center justify-between gap-2 ${
                    scanReport.exactMatchesCount > 0
                      ? 'bg-[#FF453A]/15 border border-[#FF453A]/35 text-[#FF6961]'
                      : 'bg-[#38BDF8]/12 border border-[#38BDF8]/30 text-[#38BDF8]'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{scanReport.verdict}</span>
                  </span>
                  <span className="font-mono font-bold shrink-0">
                    Indice {scanReport.qualityScore}/100
                  </span>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Sélectionnez 5 numéros (1–50) et 2 étoiles pour vérifier l’unicité historique.
                </p>
              )}
            </div>
          </div>
        </MacStudioWindow>

        <MacStudioWindow
          className="lg:col-span-5"
          title="Générateur IA EuroMillions (Min / Max)"
          subtitle={
            isSubscribed
              ? 'Générez jusqu’à 10 grilles EuroMillions optimisées et certifiées 0 doublon'
              : 'Génération algorithmique réservée aux abonnés VIP'
          }
          badge={isSubscribed ? '👑 VIP' : '🔒 VIP'}
          headerRight={
            <button
              type="button"
              onClick={handleResetRanges}
              className="px-2.5 py-1 rounded-[9px] bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-semibold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Zone idéale</span>
            </button>
          }
        >
          <div className="space-y-3">
            <MacMinMaxRange
              label="Somme des 5 boules"
              hint="64% des jackpots tombent entre 104 et 154"
              absMin={15}
              absMax={240}
              step={1}
              minVal={sumRange[0]}
              maxVal={sumRange[1]}
              sweetMin={fc?.sweetSpotMin ?? 104}
              sweetMax={fc?.sweetSpotMax ?? 154}
              onChange={(mn, mx) => setSumRange([mn, mx])}
            />
            <MacMinMaxRange
              label="Nombre de boules paires"
              hint="Équilibre optimal 2 ou 3 pairs"
              absMin={0}
              absMax={5}
              step={1}
              minVal={evensRange[0]}
              maxVal={evensRange[1]}
              sweetMin={2}
              sweetMax={3}
              onChange={(mn, mx) => setEvensRange([mn, mx])}
            />
            <MacMinMaxRange
              label="Boules basses (1 à 25)"
              hint="Répartition moitié basse vs moitié haute (26 à 50)"
              absMin={0}
              absMax={5}
              step={1}
              minVal={lowsRange[0]}
              maxVal={lowsRange[1]}
              sweetMin={2}
              sweetMax={3}
              onChange={(mn, mx) => setLowsRange([mn, mx])}
            />
            <MacMinMaxRange
              label="Dizaines différentes représentées"
              hint="Tranches (1–10, 11–20, 21–30, 31–40, 41–50)"
              absMin={1}
              absMax={5}
              step={1}
              minVal={decadesRange[0]}
              maxVal={decadesRange[1]}
              sweetMin={3}
              sweetMax={4}
              onChange={(mn, mx) => setDecadesRange([mn, mx])}
            />
            <MacMinMaxRange
              label="Étendue de la grille (Max − Min)"
              hint="Évite les boules groupées"
              absMin={4}
              absMax={49}
              step={1}
              minVal={spreadRange[0]}
              maxVal={spreadRange[1]}
              sweetMin={24}
              sweetMax={45}
              onChange={(mn, mx) => setSpreadRange([mn, mx])}
            />

            {genError ? (
              <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-200 space-y-2">
                <p>{genError}</p>
                <Link
                  href={isAuthenticated ? '/tarifs' : '/client'}
                  className="inline-flex items-center gap-1.5 font-black text-amber-300 underline"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>
                    {isAuthenticated ? 'Activer mon Pass VIP →' : 'Créer mon Compte (3 Mois VIP Offerts) →'}
                  </span>
                </Link>
              </div>
            ) : null}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
              <MacSegmentedControl
                size="sm"
                value={ticketCount}
                onChange={setTicketCount}
                options={[
                  { value: '5', label: '5 grilles' },
                  { value: '8', label: '8 grilles' },
                  { value: '10', label: '10 grilles' },
                ]}
              />

              {isSubscribed ? (
                <button
                  type="button"
                  disabled={genLoading}
                  onClick={handleGenerateGrids}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-[13px] bg-gradient-to-b from-[#FFD60A] to-[#FF9F0A] hover:brightness-110 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(255,159,10,0.28)] cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{genLoading ? 'Calcul…' : `Générer ${ticketCount} grilles IA`}</span>
                </button>
              ) : (
                <Link
                  href={isAuthenticated ? '/tarifs' : '/client'}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-[13px] bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-2 shadow-lg"
                >
                  <LockIcon className="w-3.5 h-3.5" />
                  <span>Débloquer Générateur IA VIP</span>
                </Link>
              )}
            </div>
          </div>
        </MacStudioWindow>
      </div>

      {/* 6. TABLEAU SAAS COMPLET DES ARCHIVES OFFICIELLES EUROMILLIONS */}
      <LotteryArchivesTable
        game="EUROMILLIONS"
        draws={data?.recentDraws || []}
        totalHistoricalDraws={data?.totalHistoricalDraws || data?.recentDraws?.length || 0}
        onScanDraw={injectFullDrawToScanner}
      />
    </div>
  );
}
