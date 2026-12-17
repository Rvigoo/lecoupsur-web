'use client';

import { FixtureList } from '@/components/PublishedOverview';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Trophy,
  RefreshCw,
  Lock as LockIcon,
  Sparkles,
  ShieldCheck,
  Database,
  Search,
  PlusCircle,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { getOptionalAccessToken } from '@/lib/supabase/client';
import {
} from '@/components/cinematic/CinematicComponents';
import { TeamCrest, LeagueBadge } from '@/components/sports/TeamCrest';
import { MacSegmentedControl, MacStudioWindow } from '@/components/macos/MacStudioControls';

const SPORT_TABS = [
  { key: 'ALL', label: 'Tous les Sports', icon: '🏆' },
  { key: 'football', label: 'Football', icon: '⚽' },
  { key: 'basketball', label: 'Basket NBA', icon: '🏀' },
  { key: 'hockey', label: 'Hockey NHL', icon: '🏒' },
  { key: 'american_football', label: 'NFL', icon: '🏈' },
  { key: 'rugby', label: 'Rugby Top 14', icon: '🏉' },
];

function buildMatchMarkets(m: any) {
  const scoreParts = String(m.predictedScore || '1-0')
    .split('-')
    .map((n) => parseInt(n.trim(), 10));
  const homeGoals = Number.isFinite(scoreParts[0]) ? scoreParts[0] : 1;
  const awayGoals = Number.isFinite(scoreParts[1]) ? scoreParts[1] : 0;
  const totalGoals = homeGoals + awayGoals;

  const odd1 = parseFloat(String(m.odds?.['1'] || '2.0'));
  const oddN = parseFloat(String(m.odds?.N || '3.3'));
  const odd2 = parseFloat(String(m.odds?.['2'] || '2.0'));

  let mainPick = m.predictionLabel || '1N2';
  let doubleChance = `1N (${m.homeTeam} ou Nul)`;
  if (homeGoals !== awayGoals && oddN >= 3.55 && Math.abs(odd1 - odd2) <= 0.9) {
    doubleChance = `12 (${m.homeTeam} ou ${m.awayTeam})`;
  } else if (homeGoals > awayGoals) {
    doubleChance = `1N (${m.homeTeam} ou Nul)`;
  } else if (awayGoals > homeGoals) {
    doubleChance = `N2 (Nul ou ${m.awayTeam})`;
  } else {
    doubleChance = odd1 <= odd2 ? `1N (${m.homeTeam} ou Nul)` : `N2 (Nul ou ${m.awayTeam})`;
  }

  const goalsMarket =
    totalGoals >= 3
      ? 'Plus de 2,5 buts'
      : totalGoals === 2
        ? 'Plus de 1,5 buts'
        : 'Moins de 2,5 buts';

  const btts =
    m.sport === 'football'
      ? homeGoals > 0 && awayGoals > 0
        ? 'Oui (Les 2 marquent)'
        : 'Non (Clean sheet)'
      : null;

  const winnerTeam =
    homeGoals > awayGoals ? m.homeTeam : awayGoals > homeGoals ? m.awayTeam : null;
  const coupPoker =
    m.sport === 'football'
      ? winnerTeam
        ? `Buteur clé (${winnerTeam}) + Victoire ${winnerTeam} + Score exact ${m.predictedScore}`
        : homeGoals > 0
          ? `1 Buteur de chaque équipe + Score exact ${m.predictedScore}`
          : `Match fermé + Score exact ${m.predictedScore}`
      : null;

  const cleanSummary = String(m.h2hSummary || '')
    .replace(/•?\s*Modèle\s*Dixon-Coles(\s*Anti-Clone)?/gi, '• Analyse statistique xG & Forme')
    .replace(/Anti-Clone/gi, 'IA')
    .trim();

  return {
    mainPick,
    doubleChance,
    goalsMarket,
    btts,
    coupPoker,
    cleanSummary,
  };
}

interface AiBriefSection {
  title: string;
  body: string;
  isMarkets?: boolean;
  isPoker?: boolean;
}

/**
 * Nettoie les dictionnaires Python bruts (ex: {'category': ...}) et les cotes mal suffixées par '%'.
 */
function sanitizeAiBriefText(raw: string): string {
  if (!raw) return '';
  let text = String(raw);

  // Remplacer tout objet dict Python brut {'category': ..., 'label': ..., 'odd': ..., 'confidence': ...}
  text = text.replace(/\{[^{}]*'(?:category|market|label|code|odd)'[^{}]*\}/g, (dictStr) => {
    const extract = (key: string) => {
      const m = dictStr.match(new RegExp(`'${key}'\\s*:\\s*(?:'([^']*)'|"([^"]*)"|([0-9.]+))`));
      return m ? (m[1] ?? m[2] ?? m[3] ?? '') : '';
    };
    const label = extract('label') || extract('market') || extract('code');
    const odd = extract('odd') || extract('oddNum');
    const conf = extract('confidence');
    const parts: string[] = [];
    if (label) parts.push(label);
    if (odd) parts.push(`@${odd}`);
    if (conf) parts.push(`Confiance ${conf}%`);
    return parts.join(' • ') || dictStr;
  });

  // Corriger les cotes affichées par erreur avec '%' (ex: "+2.5 buts: 1.94%" -> "+2.5 buts : @1.94")
  text = text.replace(
    /(\+2\.5\s*buts|-2\.5|BTTS\s*(?:Oui|Non))\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*%/gi,
    (_m, label, val) => `${label} : @${val}`
  );

  return text;
}

function parseAiBriefSections(raw: string): AiBriefSection[] {
  const cleaned = sanitizeAiBriefText(raw);
  const blocks = cleaned
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block) => {
    const stripped = block.replace(/^[•\-\*]\s*/, '');
    const colonIdx = stripped.indexOf(' : ');
    if (colonIdx > 0 && colonIdx < 60) {
      const title = stripped.slice(0, colonIdx).trim();
      const body = stripped.slice(colonIdx + 3).trim();
      const lower = title.toLowerCase();
      return {
        title,
        body,
        isMarkets: lower.includes('marchés') || lower.includes('synthèse'),
        isPoker: lower.includes('poker') || lower.includes('mymatch'),
      };
    }
    return { title: 'Analyse IA', body: stripped };
  });
}

export default function FootballAndSportsPage() {
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [matches, setMatches] = useState<any[]>([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeSeason, setActiveSeason] = useState('2026-2027');

  const [sportFilter, setSportFilter] = useState<string>('ALL');
  const [dayFilter, setDayFilter] = useState<'ALL' | 'TODAY' | 'TOMORROW'>('ALL');
  const [leagueFilter, setLeagueFilter] = useState<string>('ALL');
  const [matchSearch, setMatchSearch] = useState<string>('');
  const [onlyLive, setOnlyLive] = useState<boolean>(false);
  const [goalsFilter, setGoalsFilter] = useState<'ALL' | 'OVER15' | 'OVER25' | 'UNDER25'>('ALL');
  const [oddsFilter, setOddsFilter] = useState<'ALL' | 'FAV' | 'BAL' | 'HIGH' | 'SORT_ASC' | 'SORT_DESC'>('ALL');
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
  const [aiModalMatch, setAiModalMatch] = useState<any | null>(null);
  const [aiModalLoading, setAiModalLoading] = useState(false);
  const [aiModalText, setAiModalText] = useState<string>('');

  const openMatchAiBrief = async (m: any) => {
    setAiModalMatch(m);
    if (m.aiBrief) {
      setAiModalText(String(m.aiBrief));
      setAiModalLoading(false);
      return;
    }
    setAiModalLoading(true);
    setAiModalText('');
    try {
      const prompt = `Analyse détaillée pour le match ${m.homeTeam} vs ${m.awayTeam} (${m.league}, cotes ${m.odds?.['1']}/${m.odds?.N}/${m.odds?.['2']}, xG ${m.xg?.home || '?'} - ${m.xg?.away || '?'}). Donne en 4 points courts en français : 1) Forme des 2 équipes, 2) Joueurs clés / absents, 3) Météo / contexte stade, 4) Conseil pari cohérent.`;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt, email: 'foot-ai-brief' }),
      });
      const data = await res.json();
      if (data?.reply && !String(data.reply).includes('Top confiances du jour sur /foot')) {
        setAiModalText(String(data.reply));
        setAiModalLoading(false);
        return;
      }
    } catch {
      // fallback below
    }
    const mk = buildMatchMarkets(m);
    setAiModalText(
      [
        `• État de forme : ${m.homeTeam} (cote ${m.odds?.['1']}) affronte ${m.awayTeam} (cote ${m.odds?.['2']}) en ${m.league}. ${m.xg?.home ? `Puissance offensive estimée : ${m.xg.home} xG contre ${m.xg.away} xG.` : ''}`,
        `• Joueurs clés & impact : Surveillance des titulaires offensifs et du gardien ; l'écart de cotes (${m.odds?.['1']} vs ${m.odds?.['2']}) donne l'avantage tactique à ${Number(m.odds?.['1']) <= Number(m.odds?.['2']) ? m.homeTeam : m.awayTeam}.`,
        `• Météo & contexte : Conditions extérieures de saison (${m.time || 'horaire officiel'}) — rythme modéré à surveiller sur les coups de pied arrêtés.`,
        `• Synthèse IA : ${mk.mainPick} | Sécurité : ${mk.doubleChance} | ${mk.goalsMarket}.`,
      ].join('\n\n')
    );
    setAiModalLoading(false);
  };

  const fetchFootAndSports = async () => {
    setLoading(true);
    try {
      const token = await getOptionalAccessToken();
      const res = await fetch('/api/foot', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !Array.isArray(data.matches)) throw new Error('Résultats absents');
      setUnavailable(false);
      if (data.success) {
        setMatches(data.matches);
        setIsSubscribed(Boolean(data.isSubscribed));
        setIsAuthenticated(Boolean(data.isAuthenticated));
        if (data.activeSeason) setActiveSeason(data.activeSeason);
      }
    } catch {
      setUnavailable(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFootAndSports();
  }, []);

  // Ligues présentes dans les matchs filtrés par sport/jour
  const sportAndDayMatches = useMemo(() => {
    return matches.filter((m) => {
      const spOk = sportFilter === 'ALL' || (m.sport || 'football') === sportFilter;
      const dayOk =
        dayFilter === 'TODAY' ? m.isToday : dayFilter === 'TOMORROW' ? !m.isToday : true;
      return spOk && dayOk;
    });
  }, [matches, sportFilter, dayFilter]);

  const availableMatchLeagues = useMemo(() => {
    const map = new Map<string, { name: string; flag: string; logo: string; count: number }>();
    for (const m of sportAndDayMatches) {
      const key = m.league || 'Compétition Pro';
      const prev = map.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        map.set(key, {
          name: key,
          flag: m.flag || '⚽',
          logo: m.leagueLogo || '',
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [sportAndDayMatches]);

  const liveCount = useMemo(() => {
    return sportAndDayMatches.filter((m) => Boolean(m.isLive)).length;
  }, [sportAndDayMatches]);

  const displayedMatches = useMemo(() => {
    const q = matchSearch.trim().toLowerCase();
    let list = sportAndDayMatches.filter((m) => {
      if (leagueFilter !== 'ALL' && m.league !== leagueFilter) return false;
      if (onlyLive && !m.isLive) return false;
      if (q) {
        const hay = `${m.homeTeam || ''} ${m.awayTeam || ''} ${m.league || ''} ${m.country || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (goalsFilter !== 'ALL') {
        const parts = String(m.predictedScore || '1-0')
          .split('-')
          .map((n) => parseInt(n.trim(), 10));
        const total = (Number.isFinite(parts[0]) ? parts[0] : 1) + (Number.isFinite(parts[1]) ? parts[1] : 0);
        if (goalsFilter === 'OVER15' && total < 2) return false;
        if (goalsFilter === 'OVER25' && total < 3) return false;
        if (goalsFilter === 'UNDER25' && total >= 3) return false;
      }
      if (oddsFilter === 'FAV' || oddsFilter === 'BAL' || oddsFilter === 'HIGH') {
        const o1 = parseFloat(String(m.odds?.['1'] || '99'));
        const o2 = parseFloat(String(m.odds?.['2'] || '99'));
        const minOdd = Math.min(Number.isFinite(o1) ? o1 : 99, Number.isFinite(o2) ? o2 : 99);
        if (oddsFilter === 'FAV' && minOdd > 1.75) return false;
        if (oddsFilter === 'BAL' && (minOdd <= 1.75 || minOdd > 2.6)) return false;
        if (oddsFilter === 'HIGH' && minOdd <= 2.6) return false;
      }
      return true;
    });

    if (oddsFilter === 'SORT_ASC' || oddsFilter === 'SORT_DESC') {
      list = [...list].sort((a, b) => {
        const minA = Math.min(
          parseFloat(String(a.odds?.['1'] || '99')) || 99,
          parseFloat(String(a.odds?.['2'] || '99')) || 99
        );
        const minB = Math.min(
          parseFloat(String(b.odds?.['1'] || '99')) || 99,
          parseFloat(String(b.odds?.['2'] || '99')) || 99
        );
        return oddsFilter === 'SORT_ASC' ? minA - minB : minB - minA;
      });
    }
    return list;
  }, [sportAndDayMatches, leagueFilter, onlyLive, matchSearch, goalsFilter, oddsFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5 tabular-nums">
      <MacStudioWindow
        title="Programme sportif"
        subtitle={unavailable ? 'Actualisation du programme indisponible' : loading && !matches.length
          ? 'Programme publié · Actualisation en cours'
          : matches.length + ' rencontres publiées · ' + matches.filter(m => m.isLive === true).length + ' en direct'}
        badge={isSubscribed ? 'VIP Actif' : 'Matchs'}
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/lotofoot"
              className="px-3 py-1.5 rounded-[10px] text-xs font-bold inline-flex items-center gap-1.5 bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 transition-colors"
            >
              <span>Loto Foot Réducteur</span>
            </Link>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
              <Trophy className="w-6 h-6 text-cyan-400 shrink-0" aria-hidden="true" />
              <span>Matchs de football et autres sports</span>
            </h1>
            <span className="px-3 py-1 rounded-full bg-cyan-500/12 border border-cyan-400/30 text-cyan-200 text-xs font-semibold inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Saison {activeSeason}</span>
            </span>
          </div>

          <p className="pub-hint">Choisissez une date et un championnat ou cherchez une équipe. Le filtre « En direct » garde seulement les rencontres signalées en cours. <Link href="/developpeurs/fixtures" prefetch={false}>Consulter le programme par API</Link></p>
          {/* BARRE DE FILTRES SPORT + JOUR (VUE MATCHS) */}
            <div className="pt-3 border-t border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SPORT_TABS.map((sp) => (
                    <button
                      key={sp.key}
                      type="button"
                      onClick={() => {
                        setSportFilter(sp.key);
                        setLeagueFilter('ALL');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        sportFilter === sp.key
                          ? 'bg-cyan-500 text-slate-950 font-black'
                          : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/10'
                      }`}
                    >
                      <span>{sp.icon}</span>
                      <span>{sp.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <MacSegmentedControl
                    size="sm"
                    value={dayFilter}
                    onChange={setDayFilter}
                    options={[
                      { value: 'ALL', label: 'Tous' },
                      { value: 'TODAY', label: 'Auj.' },
                      { value: 'TOMORROW', label: 'Demain' },
                    ]}
                  />

                  <button
                    type="button"
                    onClick={() => setOnlyLive((v) => !v)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                      onlyLive
                        ? 'bg-rose-500/25 border-rose-400/55 text-rose-200'
                        : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-slate-300'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        liveCount > 0 ? 'bg-rose-500 animate-pulse' : 'bg-slate-500'
                      }`}
                    />
                    <span>Live ({liveCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={fetchFootAndSports}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Actualiser</span>
                  </button>
                </div>
              </div>

              {/* BARRE MODERNE : RECHERCHE DYNAMIQUE + LISTE LIGUES + FILTRES +/- (BUTS & COTES) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2">
                <div className="lg:col-span-5 relative flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={matchSearch}
                      onChange={(e) => setMatchSearch(e.target.value)}
                      placeholder="Rechercher équipe, ligue, pays…"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  {displayedMatches[0] ? (
                    <button
                      type="button"
                      onClick={() => openMatchAiBrief(displayedMatches[0])}
                      title="Analyse IA du match affiché"
                      className="px-3 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-xs font-black inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>IA</span>
                    </button>
                  ) : null}
                </div>

                <div className="lg:col-span-3">
                  <select
                    aria-label="Filtrer par ligue"
                    value={leagueFilter}
                    onChange={(e) => setLeagueFilter(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs font-bold text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="ALL">Toutes les ligues ({sportAndDayMatches.length})</option>
                    {availableMatchLeagues.map((lg) => (
                      <option key={lg.name} value={lg.name}>
                        {lg.flag} {lg.name} ({lg.count})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label="Filtrer par buts plus ou moins"
                    value={goalsFilter}
                    onChange={(e) => setGoalsFilter(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs font-bold text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="ALL">Buts : Tous (+/-)</option>
                    <option value="OVER15">+ 1,5 buts</option>
                    <option value="OVER25">+ 2,5 buts</option>
                    <option value="UNDER25">- 2,5 buts</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <select
                    aria-label="Filtrer ou trier par cote"
                    value={oddsFilter}
                    onChange={(e) => setOddsFilter(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs font-bold text-slate-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    <option value="ALL">Cotes : Toutes (+/-)</option>
                    <option value="FAV">Favoris (≤ 1.75)</option>
                    <option value="BAL">Équilibrés (1.75–2.60)</option>
                    <option value="HIGH">Grosses cotes (&gt; 2.60)</option>
                    <option value="SORT_ASC">Tri : Cote la + basse</option>
                    <option value="SORT_DESC">Tri : Cote la + haute</option>
                  </select>
                </div>
              </div>
            </div>
        </div>
      </MacStudioWindow>

      {/* ===================================================================== */}
      {/* VUE 1 : GRILLE BROADCAST DES MATCHS AVEC LOGOS D'ÉQUIPES & DE LIGUES  */}
      {/* ===================================================================== */}
      {
        unavailable && !loading ? (
          <div className="draw-card text-center" role="status">
            <p>Les rencontres sont momentanément indisponibles.</p>
            <button type="button" className="draw-button mt-3" onClick={fetchFootAndSports}>Réessayer</button>
          </div>
        ) : loading && !matches.length ? <FixtureList/> : displayedMatches.length === 0 ? (
          <div className="spotlight-card rounded-2xl p-8 text-center border border-white/10 space-y-2">
            <p className="text-sm font-bold text-white">
              {onlyLive && liveCount === 0
                ? 'Aucun match en direct en ce moment.'
                : 'Aucun match ne correspond à vos filtres.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setOnlyLive(false);
                setMatchSearch('');
                setLeagueFilter('ALL');
                setGoalsFilter('ALL');
                setOddsFilter('ALL');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-bold cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedMatches.map((m) => (
            <article
              key={m.id}
              className="spotlight-card rounded-3xl p-5 flex flex-col justify-between gap-4 border border-white/10 hover:border-cyan-400/35 transition-colors"
            >
              <div className="space-y-4">
                {/* En-tête Ligue + Saison + Heure */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <LeagueBadge name={m.league} logo={m.leagueLogo} flag={m.flag} size="xs" />
                    <span className="font-bold text-slate-200 truncate">{m.league}</span>
                    {m.season ? (
                      <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] text-slate-400 font-mono shrink-0">
                        {m.season}
                      </span>
                    ) : null}
                  </div>

                  {m.isLive ? (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 font-mono text-[10.5px] font-black shrink-0 animate-pulse">
                      {m.status || '🔴 LIVE'}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-mono text-[11px] font-bold shrink-0">
                      {m.isToday ? 'Auj.' : 'Demain'} • {m.time}
                    </span>
                  )}
                </div>

                {/* FACE-À-FACE ÉCUSSONS OFFICIELS DOMICILE vs EXTÉRIEUR */}
                <div className="p-3.5 rounded-2xl bg-[#040a15]/80 border border-white/[0.07] grid grid-cols-11 items-center gap-2">
                  <div className="col-span-4 flex flex-col items-center text-center gap-2">
                    <TeamCrest name={m.homeTeam} logo={m.homeLogo} size="lg" />
                    <span className="text-xs sm:text-[13px] font-black text-white leading-tight line-clamp-2">
                      {m.homeTeam}
                    </span>
                  </div>

                  <div className="col-span-3 flex flex-col items-center justify-center gap-1">
                    <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[10px] font-black text-cyan-300 tracking-wider">
                      VS
                    </span>
                    {m.xg?.home && m.xg?.away ? (
                      <span className="text-[10px] font-mono text-slate-400">
                        xG {m.xg.home}–{m.xg.away}
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-slate-500 uppercase">
                        {m.sport === 'football' ? 'H2H' : m.league}
                      </span>
                    )}
                  </div>

                  <div className="col-span-4 flex flex-col items-center text-center gap-2">
                    <TeamCrest name={m.awayTeam} logo={m.awayLogo} size="lg" />
                    <span className="text-xs sm:text-[13px] font-black text-white leading-tight line-clamp-2">
                      {m.awayTeam}
                    </span>
                  </div>
                </div>

                {/* Cotes 1 / N / 2 */}
                <div
                  className={`grid ${
                    m.odds?.N && m.odds.N !== '—' ? 'grid-cols-3' : 'grid-cols-2'
                  } gap-2 text-center text-xs`}
                >
                  <div className="p-2 rounded-xl bg-[#040914] border border-white/10">
                    <span className="text-[10px] text-slate-400 block">1 (Dom.)</span>
                    <strong className="text-white">{m.odds?.['1']}</strong>
                  </div>
                  {m.odds?.N && m.odds.N !== '—' ? (
                    <div className="p-2 rounded-xl bg-[#040914] border border-white/10">
                      <span className="text-[10px] text-slate-400 block">N (Nul)</span>
                      <strong className="text-white">{m.odds?.N}</strong>
                    </div>
                  ) : null}
                  <div className="p-2 rounded-xl bg-[#040914] border border-white/10">
                    <span className="text-[10px] text-slate-400 block">2 (Ext.)</span>
                    <strong className="text-white">{m.odds?.['2']}</strong>
                  </div>
                </div>

                {(() => {
                  const mk = buildMatchMarkets(m);
                  return (
                    <>
                      <p className="text-[11px] text-slate-400">{mk.cleanSummary}</p>
                    </>
                  );
                })()}
              </div>

              {m.vipLocked ? (
                <Link
                  href={isAuthenticated ? '/tarifs' : '/client'}
                  className="p-3.5 rounded-2xl bg-amber-500/12 hover:bg-amber-500/20 border border-amber-400/40 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-amber-200 flex items-center gap-1.5">
                    <LockIcon className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                    <span>{m.predictionLabel}</span>
                  </span>
                  <span className="font-black text-cyan-300 shrink-0">Débloquer →</span>
                </Link>
              ) : (() => {
                const mk = buildMatchMarkets(m);
                const isOpen = expandedMatchId === m.id;
                return (
                  <div className="p-3 rounded-2xl bg-cyan-950/45 border border-cyan-400/40 space-y-2">
                    <div className="flex items-center justify-between text-[11px] gap-2">
                      <span className="font-black text-cyan-300 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        Confiance {m.confidence}%
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-white/[0.07] text-slate-200 font-mono text-[10.5px] font-bold">
                          {m.predictedScore}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedMatchId(isOpen ? null : m.id)}
                          className="px-2 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-200 text-[10px] font-bold cursor-pointer"
                        >
                          {isOpen ? 'Masquer ▲' : 'Détails ▾'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openMatchAiBrief(m)}
                          className="px-2 py-0.5 rounded bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-[10px] font-black cursor-pointer inline-flex items-center gap-1"
                        >
                          <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>Info IA</span>
                        </button>
                      </div>
                    </div>

                    <div className="text-xs font-extrabold text-white truncate">
                      {mk.mainPick}
                    </div>

                    {isOpen ? (
                      <div className="pt-2 border-t border-white/10 grid grid-cols-1 gap-1 text-[11px]">
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400">Double Chance :</span>
                          <strong className="text-amber-200 truncate max-w-[185px]">{mk.doubleChance}</strong>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400">Total Buts :</span>
                          <strong className="text-cyan-200">{mk.goalsMarket}</strong>
                        </div>
                        {mk.btts ? (
                          <div className="flex items-center justify-between text-slate-300">
                            <span className="text-slate-400">2 équipes marquent :</span>
                            <strong className="text-white">{mk.btts}</strong>
                          </div>
                        ) : null}
                        {mk.coupPoker ? (
                          <div className="mt-1 p-2 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[10.5px] text-amber-200">
                            <span className="font-black text-amber-300">🎲 Coup Poker : </span>
                            <span>{mk.coupPoker}</span>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })()}
            </article>
          ))}
        </div>
        )}

      {!isSubscribed ? (
        <div className="spotlight-card rounded-3xl p-6 border border-cyan-400/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              DÉBLOQUEZ TOUS LES MATCHS FOOT &amp; SPORT PENDANT 3 MOIS GRATUITS
            </span>
            <p className="text-xs text-slate-300">
              Connectez votre e-mail pour débloquer l’intégralité des pronostics Football, Multi-Sports + le Salon Live VIP.
            </p>
          </div>
          <Link
            href={isAuthenticated ? '/tarifs' : '/client'}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-black text-xs shrink-0"
          >
            {isAuthenticated ? 'Passer VIP →' : 'Activer mes 3 Mois Offerts →'}
          </Link>
        </div>
      ) : null}
      {/* MODALE INFO IA (ÉQUIPES, JOUEURS CLÉS, MÉTÉO) */}
      {aiModalMatch ? (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
          onClick={() => setAiModalMatch(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-[#081224] border border-cyan-400/35 p-5 sm:p-6 space-y-4 shadow-[0_24px_80px_rgba(0,0,0,0.85)] max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5 shrink-0">
              <div>
                <div className="text-[11px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Brief IA • Équipes, Météo &amp; Joueurs Clés</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white mt-1 tracking-tight">
                  {aiModalMatch.homeTeam} <span className="text-slate-500 font-semibold">vs</span> {aiModalMatch.awayTeam}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 font-semibold">
                    {aiModalMatch.league}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-bold">
                    Confiance {aiModalMatch.confidence}%
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 font-bold">
                    Score estimé {aiModalMatch.predictedScore}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiModalMatch(null)}
                className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-xs font-bold text-slate-200 cursor-pointer transition-colors shrink-0"
              >
                Fermer ✕
              </button>
            </div>

            {aiModalLoading ? (
              <div className="py-10 text-center text-sm text-cyan-300 font-semibold animate-pulse">
                Analyse IA en cours (forme des équipes, joueurs clés, météo)…
              </div>
            ) : (
              <div className="overflow-y-auto pr-1 space-y-2.5">
                {parseAiBriefSections(aiModalText).map((sec, idx) => {
                  if (sec.isMarkets) {
                    const marketChips = sec.body
                      .split('|')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl bg-gradient-to-br from-cyan-500/[0.08] to-indigo-500/[0.06] border border-cyan-400/25 p-3.5 space-y-2"
                      >
                        <div className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                          {sec.title}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {marketChips.map((chip, cIdx) => {
                            const splitIdx = chip.indexOf(' : ');
                            const k = splitIdx > 0 ? chip.slice(0, splitIdx).trim() : '';
                            const v = splitIdx > 0 ? chip.slice(splitIdx + 3).trim() : chip;
                            return (
                              <div
                                key={cIdx}
                                className="rounded-xl bg-[#040a15]/80 border border-white/10 px-3 py-2 text-[12px] leading-snug"
                              >
                                {k ? (
                                  <>
                                    <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">
                                      {k}
                                    </div>
                                    <div className="font-semibold text-white">{v}</div>
                                  </>
                                ) : (
                                  <div className="font-semibold text-slate-200">{v}</div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  if (sec.isPoker) {
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl bg-amber-500/10 border border-amber-400/30 px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <span className="text-xs font-black text-amber-300 uppercase tracking-wide">
                          {sec.title}
                        </span>
                        <span className="text-sm font-black text-white">{sec.body}</span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#040a15]/90 border border-white/[0.08] px-4 py-3 space-y-1"
                    >
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
                        {sec.title}
                      </div>
                      <p className="text-[13px] text-slate-200/95 leading-relaxed font-normal">
                        {sec.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
