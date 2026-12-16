'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Filter,
  Crown,
  Lock as LockIcon,
} from 'lucide-react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import {
  MacMinMaxRange,
  MacSegmentedControl,
  MacStudioWindow,
} from '@/components/macos/MacStudioControls';
import { LotteryOfficialResultHero } from '@/components/loterie/LotteryOfficialResultHero';
import { LotteryVipAiTickets } from '@/components/loterie/LotteryVipPaywallCard';
import { LotterySaasMatrixTable } from '@/components/loterie/LotterySaasMatrixTable';
import { LotteryArchivesTable } from '@/components/loterie/LotteryArchivesTable';

type BoardMode = 'COMPOSE' | 'INCLUDE' | 'EXCLUDE';

export default function KenoStudioPanel() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [genLoading, setGenLoading] = useState<boolean>(false);
  const [genError, setGenError] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [daysRemaining, setDaysRemaining] = useState<number>(0);

  // Filtres historiques complets Keno
  const [period, setPeriod] = useState<'all' | '30' | '100' | '365'>('all');
  const [unavailable, setUnavailable] = useState(false);
  const requestId = useRef(0);
  const [multFilter, setMultFilter] = useState<string>('all');
  const [searchNum, setSearchNum] = useState<string>('');

  // Plateau tactile
  const [boardMode, setBoardMode] = useState<BoardMode>('COMPOSE');
  const [composedBalls, setComposedBalls] = useState<number[]>([5, 12, 23, 28, 35, 46, 53]);
  const [mandatoryBalls, setMandatoryBalls] = useState<number[]>([]);
  const [excludedBalls, setExcludedBalls] = useState<number[]>([]);
  const [scanReport, setScanReport] = useState<any>(null);

  // Paramètres générateur IA Keno
  const [gridSize, setGridSize] = useState<number>(7);
  const [ticketCount, setTicketCount] = useState<'5' | '8' | '10'>('5');
  const [evensRange, setEvensRange] = useState<[number, number]>([2, 5]);
  const [lowsRange, setLowsRange] = useState<[number, number]>([2, 5]);
  const [tickets, setTickets] = useState<any[]>([]);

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

  const loadKeno = useCallback(async () => {
    const id=++requestId.current;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const qs = new URLSearchParams({period, mult:multFilter});
      if (Number.isInteger(Number(searchNum)) && Number(searchNum)>=1 && Number(searchNum)<=56) qs.set('num',searchNum);
      const res = await fetch('/api/keno?'+qs, { headers, cache:'no-store' });
      const json = await res.json();
      if(id!==requestId.current) return;
      if(!res.ok || !json?.success || !json.latest_draw) throw Error();
      setUnavailable(false);
      setData(json);
      setIsSubscribed(Boolean(json.isSubscribed));
      setIsAuthenticated(Boolean(json.isAuthenticated));
      setDaysRemaining(Number(json.daysRemaining || 0));
      setTickets(json.forecast?.tickets ?? []);
    } catch {
      if(id===requestId.current) setUnavailable(true);
    } finally { if(id===requestId.current) setLoading(false); }
  }, [period, multFilter, searchNum]);

  useEffect(() => {
    const timer=setTimeout(loadKeno,120);
    const poll=setInterval(()=> {
      const hour = Number(new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
      if(!document.hidden && hour>=20 && hour<22) loadKeno();
    },90000);
    return ()=>{clearTimeout(timer);clearInterval(poll);requestId.current++};
  }, [loadKeno]);

  useEffect(() => {
    setScanReport(null);
    if (composedBalls.length < 4 || !data?.total_draws) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch('/api/keno', {method:'POST', signal:controller.signal, headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ action:'evaluate_combo',numbers:composedBalls })})
        .then(r=>r.json()).then(d=>{if(d?.success && !controller.signal.aborted) setScanReport(d.report)}).catch(()=>{});
    }, 180);
    return () => {clearTimeout(timer); controller.abort()};
  }, [composedBalls, data?.total_draws]);

  const handleBallClick = (num: number) => {
    if (boardMode === 'COMPOSE') {
      setComposedBalls((prev) => {
        if (prev.includes(num)) return prev.filter((x) => x !== num);
        if (prev.length >= 10) return [...prev.slice(1), num].sort((a, b) => a - b);
        return [...prev, num].sort((a, b) => a - b);
      });
      return;
    }
    if (boardMode === 'INCLUDE') {
      setExcludedBalls((prev) => prev.filter((x) => x !== num));
      setMandatoryBalls((prev) => {
        if (prev.includes(num)) return prev.filter((x) => x !== num);
        if (prev.length >= gridSize) return [...prev.slice(1), num].sort((a, b) => a - b);
        return [...prev, num].sort((a, b) => a - b);
      });
      return;
    }
    setMandatoryBalls((prev) => prev.filter((x) => x !== num));
    setExcludedBalls((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const injectSingleBall = (num: number) => {
    setBoardMode('COMPOSE');
    setComposedBalls((prev) => {
      if (prev.includes(num)) return prev;
      if (prev.length >= 10) return [...prev.slice(1), num].sort((a, b) => a - b);
      return [...prev, num].sort((a, b) => a - b);
    });
    scannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleGenerate = async () => {
    setGenError('');
    if (!isSubscribed) {
      setGenError(
        'Le générateur IA Keno Multi-Filtres est réservé aux abonnés VIP (3 mois offerts à la création de compte).'
      );
      return;
    }
    setGenLoading(true);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch('/api/keno', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          action: 'generate_tickets',
          gridSize,
          ticketCount: Number(ticketCount),
          mandatoryBalls,
          excludedBalls,
          evensRange,
          lowsRange,
        }),
      });
      const json = await res.json();
      if (res.status === 403 || json?.vipRequired) {
        setGenError(json?.error || 'Abonnement VIP requis.');
      } else if (json?.success && Array.isArray(json.tickets)) {
        setTickets(json.tickets.map((t: any, i: number) => ({ ...t, rank: i + 1, vipLocked: false })));
      } else setGenError(json?.error || 'Aucune grille disponible.');
    } catch {
      setGenError('Erreur réseau.');
    }
    setGenLoading(false);
  };

  const copyLine = (key: string, txt: string) => {
    navigator.clipboard.writeText(txt).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1500);
  };

  const latest = data?.latest_draw ?? {};

  const hotSet = new Set<number>(data?.hot_numbers || []);
  const coldSet = new Set<number>(data?.cold_numbers || []);
  const dueSet = new Set<number>(data?.due_numbers || []);
  const maxBall = Number(data?.activeMaxBall || 56);

  return (
    <div className="space-y-7 tabular-nums">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <h1 className="draw-heading">Keno · Tirage du soir</h1>
        <a className="text-sm text-cyan-200 underline underline-offset-4" href="https://www.fdj.fr/jeux-de-tirage/keno/comment-jouer" target="_blank" rel="noopener noreferrer">Chaque jour à 20 h · Résultats vers 21 h</a>
      </div>
      {unavailable && <p role="status" className="text-amber-200">Actualisation indisponible. {data ? 'Le dernier résultat chargé reste affiché.' : 'Réessayez dans quelques instants.'}</p>}
      <LotteryOfficialResultHero
        game="KENO"
        period="all"
        loading={loading}
        onRefresh={loadKeno}
        totalDraws={data?.total_draws ?? 0}
        periodDraws={data?.filtered_draws_count ?? 0}
        isSubscribed={isSubscribed}
        isAuthenticated={isAuthenticated}
        daysRemaining={daysRemaining}
        latestDraw={{
          date: latest.date_label || latest.date_fr || latest.date || 'Dernier tirage Keno',
          numbers: latest.numbers || [],
          heure: latest.heure,
          multiplier: latest.multiplier,
          numero7: latest.numero7,
        }}
        recentDraws={data?.recent_draws || []}
        onTestDrawInScanner={(nums) => {
          setComposedBalls(nums.slice(0, 7));
          scannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
      />

      {/* 2. PRONOSTICS & GRILLES IA KENO (AVEC ABONNEMENT VIP) */}
      <LotteryVipAiTickets
        game="KENO"
        isSubscribed={isSubscribed}
        isAuthenticated={isAuthenticated}
        tickets={tickets}
        distinctCovered={new Set(tickets.flatMap(t=>t.numbers || [])).size}
        confluencePool={isSubscribed ? (data?.hot_numbers || []).slice(0, 12) : (data?.hot_numbers || []).slice(0, 3)}
        confluenceLockedCount={isSubscribed ? 0 : 9}
        copiedKey={copiedKey}
        onCopy={copyLine}
        onSelectPoolBall={injectSingleBall}
      />

      {/* 3. STATISTIQUES AVANCÉES KENO (RÉSERVÉ VIP) */}
      <MacStudioWindow
        title={`Statistiques Avancées Keno (${(data?.filtered_draws_count ?? 0).toLocaleString('fr-FR')} tirages analysés)`}
        subtitle="Depuis le 3 novembre 2025 · 16 numéros tirés parmi 56 · Multiplicateur ×2, ×3 ou ×5"
        badge={isSubscribed ? `Format actuel 16/${maxBall}` : '🔒 RÉSERVÉ VIP'}
      >
        {!isSubscribed ? (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#0e1525] to-cyan-500/10 border border-amber-400/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
                <LockIcon className="w-4 h-4" />
                <span>Statistiques Avancées Keno Verrouillées (VIP)</span>
              </div>
              <p className="text-xs text-slate-300">
                Filtres avancés (30, 100 ou 365 tirages, numéro et multiplicateur) + Top 10 Chauds/Écarts/Froids réservés aux membres VIP (3 mois offerts à l&apos;inscription).
              </p>
            </div>
            <Link
              href={isAuthenticated ? '/tarifs' : '/client'}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 shrink-0"
            >
              <Crown className="w-4 h-4" />
              <span>{isAuthenticated ? 'Activer Pass VIP' : '3 Mois VIP Offerts'}</span>
            </Link>
          </div>
        ) : (
          <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Fenêtre Statistique
            </label>
            <MacSegmentedControl
              value={period}
              onChange={(v) => setPeriod(v as any)}
              options={[
                { value: '30', label: '30 tir.' },
                { value: '100', label: '100' },
                { value: '365', label: '365' },
                { value: 'all', label: 'Tout' },
              ]}
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Multiplicateur
            </label>
            <select
              value={multFilter}
              onChange={(e) => setMultFilter(e.target.value)}
              className="w-full rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="all">Tous multiplicateurs</option>
              <option value="2">x2</option>
              <option value="3">x3</option>
              <option value="5">x5</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Filtrer par N°
            </label>
            <div className="relative">
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="number"
                min={1}
                max={56}
                value={searchNum}
                onChange={(e) => setSearchNum(e.target.value)}
                placeholder="Ex: 23"
                className="w-full rounded-xl bg-slate-900/90 border border-white/10 pl-8 pr-3 py-1.5 text-xs font-bold text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/25 p-3.5">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-300 mb-2">
              🔥 Top 10 Numéros Chauds
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(data?.hot_numbers || []).slice(0, 10).map((n: number) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => injectSingleBall(n)}
                  className="w-7 h-7 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 font-mono text-xs font-black flex items-center justify-center cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-amber-950/30 border border-amber-500/25 p-3.5">
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-300 mb-2">
              ⏳ Top 10 Écarts (En retard)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(data?.due_numbers || []).slice(0, 10).map((n: number) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => injectSingleBall(n)}
                  className="w-7 h-7 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 font-mono text-xs font-black flex items-center justify-center cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-sky-950/30 border border-sky-500/25 p-3.5">
            <div className="text-[11px] font-black uppercase tracking-wider text-sky-300 mb-2">
              ❄️ Top 10 Numéros Froids
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(data?.cold_numbers || []).slice(0, 10).map((n: number) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => injectSingleBall(n)}
                  className="w-7 h-7 rounded-full bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-200 font-mono text-xs font-black flex items-center justify-center cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>
          </>
        )}
      </MacStudioWindow>

      {/* 4. LE GRAND TABLEAU STATISTIQUE DU SAAS KENO */}
      {isSubscribed && data?.numbersStats?.length > 0 && <LotterySaasMatrixTable
        game="KENO"
        ballsStats={data?.numbersStats || []}
        periodDrawsCount={data?.filtered_draws_count ?? 0}
        isSubscribed={isSubscribed}
        isAuthenticated={isAuthenticated}
        selectedBalls={composedBalls}
        onPickBall={injectSingleBall}
      />}

      {/* 5. SCANNER KENO GRATUIT & GÉNÉRATEUR IA VIP */}
      <div ref={scannerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <MacStudioWindow
          className="lg:col-span-7"
          title={`Clavier Keno (1 à ${maxBall}) & Testeur Historique`}
          subtitle="Composez une grille de 4 à 10 numéros pour tester son meilleur score historique"
          headerRight={
            <MacSegmentedControl
              size="sm"
              value={boardMode}
              onChange={(v) => setBoardMode(v as BoardMode)}
              options={[
                { value: 'COMPOSE', label: `Grille (${composedBalls.length})` },
                { value: 'INCLUDE', label: `Favoris (${mandatoryBalls.length})` },
                { value: 'EXCLUDE', label: `Écarter (${excludedBalls.length})` },
              ]}
            />
          }
        >
          <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 mb-4">
            {Array.from({ length: maxBall }, (_, i) => i + 1).map((n) => {
              const isComp = composedBalls.includes(n);
              const isMand = mandatoryBalls.includes(n);
              const isExcl = excludedBalls.includes(n);
              const isHot = hotSet.has(n);
              const isDue = dueSet.has(n);
              const isCold = coldSet.has(n);

              let cls = 'bg-slate-900/90 border-white/10 text-slate-200 hover:border-emerald-400/60';
              if (isComp) cls = 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-lg';
              else if (isMand) cls = 'bg-cyan-400 text-slate-950 border-cyan-200';
              else if (isExcl) cls = 'bg-rose-500/30 text-rose-200 border-rose-500/60 line-through';
              else if (isHot) cls = 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200';
              else if (isDue) cls = 'bg-amber-950/40 border-amber-500/30 text-amber-200';
              else if (isCold) cls = 'bg-sky-950/30 border-sky-500/20 text-sky-200';

              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleBallClick(n)}
                  className={`h-9 rounded-lg border font-mono text-xs font-black transition-all cursor-pointer ${cls}`}
                >
                  {n}
                </button>
              );
            })}
          </div>

          {scanReport ? (
            <div className="rounded-xl bg-slate-900/80 border border-emerald-500/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-emerald-200 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>
                  Grille ({scanReport.count} n°) : {composedBalls.join(' - ')}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-mono text-slate-300">
                <span>Somme: <strong className="text-white">{scanReport.sum}</strong></span>
                <span>Pairs: <strong className="text-white">{scanReport.evens}</strong></span>
                <span>Record: <strong className="text-emerald-300">{scanReport.bestHit}/{scanReport.count}</strong> ({scanReport.bestHitDate})</span>
              </div>
            </div>
          ) : null}
        </MacStudioWindow>

        <MacStudioWindow
          className="lg:col-span-5"
          title="Générateur IA Keno Multi-Filtres"
          subtitle={
            isSubscribed
              ? 'Générez des grilles Keno filtrées (4 à 10 numéros)'
              : 'Générateur IA réservé aux membres VIP'
          }
          badge={isSubscribed ? '👑 VIP' : '🔒 VIP'}
          headerRight={
            <button
              type="button"
              onClick={() => {
                setMandatoryBalls([]);
                setExcludedBalls([]);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>RAZ</span>
            </button>
          }
        >
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1.5">
                Taille de grille ({gridSize} numéros)
              </label>
              <input
                type="range"
                min={4}
                max={10}
                value={gridSize}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setGridSize(v);
                  setMandatoryBalls(prev=>prev.slice(0,v));
                  setEvensRange([0, v]);
                  setLowsRange([0, v]);
                }}
                className="w-full accent-emerald-400"
              />
            </div>

            <MacMinMaxRange
              label="Nombre de Pairs"
              absMin={0}
              absMax={gridSize}
              minVal={evensRange[0]}
              maxVal={evensRange[1]}
              onChange={(a, b) => setEvensRange([a, b])}
            />
            <MacMinMaxRange
              label={`Numéros Bas (1–${Math.round(maxBall / 2)})`}
              absMin={0}
              absMax={gridSize}
              minVal={lowsRange[0]}
              maxVal={lowsRange[1]}
              onChange={(a, b) => setLowsRange([a, b])}
            />

            {genError ? (
              <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-200 space-y-1.5">
                <p>{genError}</p>
                <Link
                  href={isAuthenticated ? '/tarifs' : '/client'}
                  className="inline-flex items-center gap-1 font-black text-amber-300 underline"
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>
                    {isAuthenticated ? 'Activer Pass VIP →' : 'Créer Compte (3 Mois VIP Offerts) →'}
                  </span>
                </Link>
              </div>
            ) : null}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
              <MacSegmentedControl
                size="sm"
                value={ticketCount}
                onChange={(v) => setTicketCount(v as any)}
                options={[
                  { value: '5', label: '5 grilles' },
                  { value: '8', label: '8 grilles' },
                  { value: '10', label: '10 grilles' },
                ]}
              />

              {isSubscribed ? (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={genLoading}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-xs hover:brightness-110 cursor-pointer"
                >
                  <Sparkles className={`w-4 h-4 ${genLoading ? 'animate-spin' : ''}`} />
                  <span>{genLoading ? 'Calcul...' : `Générer ${ticketCount} grilles IA`}</span>
                </button>
              ) : (
                <Link
                  href={isAuthenticated ? '/tarifs' : '/client'}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-black text-xs"
                >
                  <LockIcon className="w-3.5 h-3.5" />
                  <span>Débloquer Générateur IA VIP</span>
                </Link>
              )}
            </div>
          </div>
        </MacStudioWindow>
      </div>

      {/* 6. TABLEAU SAAS DES ARCHIVES KENO */}
      <LotteryArchivesTable
        game="KENO"
        draws={data?.draws || []}
        totalHistoricalDraws={data?.total_draws ?? 0}
        onScanDraw={(nums) => {
          setComposedBalls(nums.slice(0, 7));
          scannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
      />
    </div>
  );
}
