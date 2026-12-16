'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  Trophy,
  Coins,
  PlayCircle,
  ShoppingBag,
  Users,
  Sparkles,
  Clock,
  Lock,
  Ticket,
  TrendingUp,
  Zap,
  X,
  Medal,
  ShieldCheck,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import AdBannerSlot from '@/components/AdBannerSlot';

interface MatchOption {
  label: string;
  odds: number;
}

interface ArenaMatch {
  id: string;
  sport: 'FOOTBALL' | 'TENNIS' | 'BASKET';
  league: string;
  title: string;
  kickoff: string;
  options: MatchOption[];
}

interface SlipSelection {
  matchId: string;
  matchTitle: string;
  sport: 'FOOTBALL' | 'TENNIS' | 'BASKET';
  league: string;
  pick: string;
  odds: number;
}

interface CommunityTicket {
  id: string;
  playerName: string;
  sport: string;
  matchTitle: string;
  league: string;
  pick: string;
  odds: number;
  stake: number;
  potentialWin: number;
  status: string;
  createdAt: string;
}

interface LeaderboardRow {
  playerName: string;
  ticketsCount: number;
  totalStaked: number;
  maxPotential: number;
}

const CREDIT_PACKS = [
  { key: 'credits_2500', pts: '2 500', price: '2,99 €', tag: 'Starter', accent: 'border-cyan-400/30' },
  { key: 'credits_10000', pts: '10 000', price: '7,99 €', tag: 'Populaire', accent: 'border-amber-400/50 bg-amber-500/10' },
  { key: 'credits_30000', pts: '30 000', price: '19,99 €', tag: 'VIP Pro', accent: 'border-emerald-400/40' },
];

function splitTeams(title: string): [string, string] {
  const parts = title.split(/\s+vs\.?\s+/i);
  if (parts.length >= 2) return [parts[0].trim(), parts[1].trim()];
  return [title, 'Adversaire'];
}

function teamInitials(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9À-ÿ\s]/g, '').trim().split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 3).toUpperCase();
}

function sportMeta(sport: string) {
  if (sport === 'TENNIS') {
    return {
      icon: '🎾',
      badge: 'bg-lime-500/15 text-lime-300 border-lime-400/30',
      border: 'border-l-lime-400',
    };
  }
  if (sport === 'BASKET') {
    return {
      icon: '🏀',
      badge: 'bg-orange-500/15 text-orange-300 border-orange-400/30',
      border: 'border-l-orange-400',
    };
  }
  return {
    icon: '⚽',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    border: 'border-l-cyan-400',
  };
}

function formatArenaPseudo(raw: string): string {
  const clean = String(raw || '').replace(/^@+/, '').trim();
  if (!clean) return 'Joueur';

  const stripped = clean.replace(/[0-9]{3,}$/, '').trim();
  const base = stripped.length >= 3 ? stripped : clean;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export default function ArenePage() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [points, setPoints] = useState<number>(1000);
  const [arenaPseudo, setArenaPseudo] = useState<string>('');
  const [adCooldown, setAdCooldown] = useState<number>(0);
  const [matches, setMatches] = useState<ArenaMatch[]>([]);
  const [tickets, setTickets] = useState<CommunityTicket[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);

  const [mainTab, setMainTab] = useState<'MATCHES' | 'TICKETS' | 'LEADERBOARD'>('MATCHES');
  const [sportFilter, setSportFilter] = useState<'ALL' | 'FOOTBALL' | 'TENNIS' | 'BASKET'>('ALL');
  const [slip, setSlip] = useState<SlipSelection[]>([]);
  const [stake, setStake] = useState<number>(100);

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const [adModalOpen, setAdModalOpen] = useState(false);
  const [adTimer, setAdTimer] = useState(15);
  const [claimingAd, setClaimingAd] = useState(false);
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [buyingPack, setBuyingPack] = useState('');

  const getToken = async () => {
    try {
      const supabase = getSupabaseBrowser();
      const { data } = await supabase.auth.getSession();
      return data.session?.access_token || '';
    } catch {
      return '';
    }
  };

  const loadArena = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch('/api/arena', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      });
      const data = await res.json();
      if (data?.success) {
        setAuthenticated(Boolean(data.authenticated));
        if (typeof data.userPoints === 'number') setPoints(data.userPoints);
        setAdCooldown(Number(data.adCooldownSeconds || 0));
        const mList: ArenaMatch[] = Array.isArray(data.matches) ? data.matches : [];
        setMatches(mList);
        if (mList.length > 0 && slip.length === 0) {
          const first = mList[0];
          if (first.options[0]) {
            setSlip([
              {
                matchId: first.id,
                matchTitle: first.title,
                sport: first.sport,
                league: first.league,
                pick: first.options[0].label,
                odds: first.options[0].odds,
              },
            ]);
          }
        }
        setTickets(Array.isArray(data.tickets) ? data.tickets : []);
        setLeaderboard(Array.isArray(data.leaderboard) ? data.leaderboard : []);
        if (data.arenaPseudo) setArenaPseudo(String(data.arenaPseudo));
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, [slip.length]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      if (p.get('payment') === 'success') {
        setStatusMsg('✓ Achat Stripe confirmé ! Vos crédits Arène ont été ajoutés.');
      }
    }
    loadArena();
  }, [loadArena]);

  useEffect(() => {
    if (adCooldown <= 0) return;
    const t = window.setInterval(() => setAdCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [adCooldown]);

  useEffect(() => {
    if (!adModalOpen || adTimer <= 0) return;
    const t = window.setInterval(() => setAdTimer((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [adModalOpen, adTimer]);

  const filteredMatches = useMemo(() => {
    if (sportFilter === 'ALL') return matches;
    return matches.filter((m) => m.sport === sportFilter);
  }, [matches, sportFilter]);

  const toggleSelection = (m: ArenaMatch, opt: MatchOption) => {
    setSlip((prev) => {
      const existing = prev.find((s) => s.matchId === m.id);
      if (existing && existing.pick === opt.label) {
        return prev.filter((s) => s.matchId !== m.id);
      }
      const withoutSameMatch = prev.filter((s) => s.matchId !== m.id);
      return [
        ...withoutSameMatch,
        {
          matchId: m.id,
          matchTitle: m.title,
          sport: m.sport,
          league: m.league,
          pick: opt.label,
          odds: opt.odds,
        },
      ].slice(0, 6);
    });
  };

  const totalOdds = useMemo(() => {
    if (slip.length === 0) return 0;
    return Number(slip.reduce((acc, s) => acc * s.odds, 1).toFixed(2));
  }, [slip]);

  const potentialWin = Math.round(stake * totalOdds);

  const handlePlaceTicket = async () => {
    if (slip.length === 0) return;
    setErrorMsg('');
    setStatusMsg('');
    setSubmitting(true);
    try {
      const token = await getToken();
      const res = await fetch('/api/arena', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          action: 'place_ticket',
          selections: slip,
          stake,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Impossible de valider le ticket.');
        if (data?.insufficientPoints) {
          setStoreModalOpen(true);
        }
      } else {
        setPoints(data.points);
        setTickets((prev) => [data.ticket, ...prev]);
        setStatusMsg(
          `🎟️ Ticket ${slip.length > 1 ? `Combiné (${slip.length} matchs)` : 'Simple'} validé ! Gain potentiel : ${data.ticket.potentialWin.toLocaleString('fr-FR')} pts.`
        );
        setSlip([]);
      }
    } catch {
      setErrorMsg('Erreur réseau lors de la validation.');
    }
    setSubmitting(false);
  };

  const handleClaimAdReward = async () => {
    if (adTimer > 0 || claimingAd) return;
    setClaimingAd(true);
    setErrorMsg('');
    try {
      const token = await getToken();
      const res = await fetch('/api/arena', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ action: 'watch_ad' }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Impossible de créditer le bonus.');
      } else {
        setPoints(data.points);
        setAdCooldown(data.adCooldownSeconds || 60);
        setStatusMsg(`🎬 +${data.added} points crédités ! Solde : ${data.points.toLocaleString('fr-FR')} pts.`);
        setAdModalOpen(false);
      }
    } catch {
      setErrorMsg('Erreur réseau.');
    }
    setClaimingAd(false);
  };

  const handleBuyCredits = async (packKey: string) => {
    setBuyingPack(packKey);
    setErrorMsg('');
    try {
      const supabase = getSupabaseBrowser();
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: packKey,
          email: user?.email || '',
          userId: user?.id || '',
        }),
      });
      const data = await res.json();
      if (res.ok && data?.url) {
        window.location.href = data.url;
        return;
      }
      setErrorMsg(data?.error || 'Paiement Stripe indisponible.');
    } catch {
      setErrorMsg('Impossible de lancer Stripe.');
    }
    setBuyingPack('');
  };

  return (
    <div className="max-w-[1400px] mx-auto px-3 sm:px-5 py-6 space-y-6 tabular-nums">
      {/* TOP BAR HUD (PORTFOLIO + PUB + BOUTIQUE) */}
      <div className="rounded-3xl border border-cyan-400/30 bg-gradient-to-r from-[#071933] via-[#070f21] to-[#050914] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_18px_50px_rgba(6,182,212,0.12)]">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-[10.5px] font-black uppercase tracking-wider">
            <Zap className="w-3 h-3 text-amber-300" aria-hidden="true" />
            <span>Arène Sportsbook • 1 000 Pts Offerts (Hors Turf)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Composez vos Tickets Simples &amp; Combinés en Direct
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-4 py-2 rounded-2xl bg-[#040914] border border-amber-400/40 flex items-center gap-2.5">
            <Coins className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <div>
              <div className="text-[9.5px] uppercase font-bold text-slate-400">Solde</div>
              <div className="text-lg font-black text-white font-mono leading-none">
                {authenticated ? points.toLocaleString('fr-FR') : '1 000'}{' '}
                <span className="text-[11px] text-amber-300">PTS</span>
              </div>
            </div>
          </div>

          {authenticated ? (
            <button
              type="button"
              disabled={adCooldown > 0}
              onClick={() => {
                setAdTimer(15);
                setAdModalOpen(true);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <PlayCircle className="w-4 h-4" aria-hidden="true" />
              <span>{adCooldown > 0 ? `Pub ${adCooldown}s` : '+250 pts (Pub)'}</span>
            </button>
          ) : (
            <Link
              href="/client"
              className="px-3.5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Activer 1 000 pts</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setStoreModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-amber-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>Crédits</span>
          </button>
        </div>
      </div>

      {statusMsg ? (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 font-semibold"
        >
          {statusMsg}
        </motion.div>
      ) : null}

      {errorMsg ? (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-2xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 font-semibold"
        >
          {errorMsg}
        </motion.div>
      ) : null}

      {/* ARCHITECTURE 3 COLONNES PRO SPORTSBOOK (SIDEBAR + BOARD + BET SLIP) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* COLONNE 1 (GAUCHE) : MENU SPORTS & MINI CLASSEMENT */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-3xl bg-[#070e1c]/95 border border-white/10 p-4 space-y-2">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-2 pb-1">
              Sports (Hors Turf)
            </div>
            {(
              [
                { id: 'ALL', label: 'Tous les matchs', icon: '🔥', count: matches.length },
                { id: 'FOOTBALL', label: 'Football H2H', icon: '⚽', count: matches.filter((m) => m.sport === 'FOOTBALL').length },
                { id: 'TENNIS', label: 'Tennis ATP/WTA', icon: '🎾', count: matches.filter((m) => m.sport === 'TENNIS').length },
                { id: 'BASKET', label: 'Basket NBA', icon: '🏀', count: matches.filter((m) => m.sport === 'BASKET').length },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSportFilter(item.id);
                  setMainTab('MATCHES');
                }}
                className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-bold cursor-pointer transition-all ${
                  sportFilter === item.id && mainTab === 'MATCHES'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'bg-black/30 text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                    sportFilter === item.id && mainTab === 'MATCHES'
                      ? 'bg-slate-950/20 text-slate-950'
                      : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          {/* MINI CLASSEMENT */}
          <div className="rounded-3xl bg-[#070e1c]/95 border border-white/10 p-4 space-y-3">
            {authenticated && arenaPseudo ? (
              <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/25 text-[11px]">
                <span className="text-slate-300 truncate">
                  Pseudo : <strong className="text-cyan-200 font-black">{arenaPseudo}</strong>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await fetch('/api/arena', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'set_pseudo', pseudo: 'random' }),
                      });
                      const d = await res.json();
                      if (d.success && d.arenaPseudo) setArenaPseudo(d.arenaPseudo);
                    } catch {}
                  }}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer shrink-0"
                  title="Générer un nouveau pseudo unique"
                >
                  🎲 Changer
                </button>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Medal className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Top Joueurs</span>
              </span>
              <button
                type="button"
                onClick={() => setMainTab('LEADERBOARD')}
                className="text-[11px] font-bold text-cyan-300 hover:underline cursor-pointer"
              >
                Voir tout →
              </button>
            </div>
            {leaderboard.length === 0 ? (
              <p className="text-[11px] text-slate-400">
                Placez un ticket pour entrer dans le classement !
              </p>
            ) : (
              <div className="space-y-1.5">
                {leaderboard.slice(0, 5).map((row, idx) => (
                  <div
                    key={row.playerName}
                    className="px-3 py-2 rounded-xl bg-black/35 border border-white/[0.06] flex items-center justify-between gap-2 text-[11px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full font-black text-[10px] flex items-center justify-center shrink-0 ${
                          idx === 0
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            : idx === 1
                            ? 'bg-slate-300/20 text-slate-200 border border-slate-300/35'
                            : idx === 2
                            ? 'bg-orange-400/20 text-orange-300 border border-orange-400/35'
                            : 'bg-white/[0.06] text-slate-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="font-bold text-slate-100 truncate">
                        {formatArenaPseudo(row.playerName)}
                      </span>
                    </div>
                    <span className="font-mono font-black text-cyan-300 shrink-0">
                      {row.totalStaked.toLocaleString('fr-FR')} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* COLONNE 2 (CENTRE) : TABLEAU DES COTES + TICKETS COMMUNAUTÉ + CLASSEMENT */}
        <main className="lg:col-span-6 space-y-4">
          {/* Navigation Onglets Centre */}
          <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#070e1c] border border-white/10">
            {[
              { id: 'MATCHES', label: 'Matchs & Cotes', icon: Trophy },
              { id: 'TICKETS', label: `Tickets (${tickets.length})`, icon: Users },
              { id: 'LEADERBOARD', label: 'Classement', icon: Medal },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMainTab(t.id as any)}
                  className={`py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    mainTab === t.id
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {mainTab === 'MATCHES' ? (
            loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 rounded-2xl bg-white/[0.03] border border-white/10 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMatches.map((m) => {
                  const [home, away] = splitTeams(m.title);
                  const meta = sportMeta(m.sport);
                  const chosen = slip.find((s) => s.matchId === m.id);
                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-4 bg-[#070e1c]/95 border transition-all ${
                        chosen ? 'border-cyan-400/55 bg-cyan-950/15' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${meta.badge}`}>
                          {meta.icon} {m.league}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-semibold">
                          <Clock className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                          {m.kickoff}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-[10px] font-black text-cyan-200 shrink-0">
                            {teamInitials(home)}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-white truncate">{home}</span>
                        </div>
                        <span className="text-[10px] font-black text-slate-500">VS</span>
                        <div className="flex items-center justify-end gap-2 min-w-0 flex-1 text-right">
                          <span className="text-xs sm:text-sm font-black text-white truncate">{away}</span>
                          <span className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-[10px] font-black text-amber-200 shrink-0">
                            {teamInitials(away)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {m.options.map((opt) => {
                          const active = chosen?.pick === opt.label;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => toggleSelection(m, opt)}
                              className={`px-2.5 py-2 rounded-xl border flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                                active
                                  ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black shadow-[0_0_16px_rgba(34,211,238,0.3)]'
                                  : 'bg-[#0b1528] border-white/10 text-slate-200 hover:border-cyan-400/45'
                              }`}
                            >
                              <span className="text-[10.5px] truncate">{opt.label}</span>
                              <span className={`text-xs font-mono font-black ${active ? 'text-slate-950' : 'text-amber-300'}`}>
                                {opt.odds.toFixed(2)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : mainTab === 'TICKETS' ? (
            <div className="space-y-3">
              {tickets.length === 0 ? (
                <div className="rounded-2xl bg-[#070e1c] border border-white/10 p-8 text-center text-xs text-slate-400">
                  Aucun ticket placé pour l’instant. Sélectionnez un match pour publier le premier !
                </div>
              ) : (
                tickets.map((t) => {
                  const sm = sportMeta(t.sport);
                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl bg-[#070e1c] border border-white/10 border-l-4 ${sm.border} p-4 space-y-2`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-black flex items-center justify-center">
                            {t.playerName.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="text-xs font-black text-white">@{t.playerName}</span>
                          <span className="text-[10px] text-slate-400">• {t.league}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(
                              `Ticket @${t.playerName} — ${t.matchTitle} : ${t.pick} (@${t.odds}) | Mise ${t.stake} pts -> ${t.potentialWin} pts`
                            );
                            setCopiedId(t.id);
                            setTimeout(() => setCopiedId(''), 1500);
                          }}
                          className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 cursor-pointer"
                          title="Copier ce ticket"
                        >
                          {copiedId === t.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <div className="text-xs font-bold text-slate-200">{t.matchTitle}</div>
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.06]">
                        <span className="text-emerald-300 font-bold">
                          {t.pick} (@{Number(t.odds).toFixed(2)})
                        </span>
                        <span className="font-mono text-amber-300 font-black">
                          {t.stake} → {t.potentialWin} pts
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#070e1c] border border-white/10 p-5 space-y-3">
              <h2 className="text-sm font-black text-white">Classement Général des Tipsters</h2>
              {leaderboard.length === 0 ? (
                <p className="text-xs text-slate-400">Aucun joueur classé pour le moment.</p>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((row, idx) => (
                    <div
                      key={row.playerName}
                      className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 font-black flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-black text-white">{formatArenaPseudo(row.playerName)}</div>
                          <div className="text-[10px] text-slate-400">{row.ticketsCount} ticket(s)</div>
                        </div>
                      </div>
                      <div className="text-right font-mono">
                        <div className="font-black text-amber-300">{row.totalStaked.toLocaleString('fr-FR')} pts misés</div>
                        <div className="text-[10px] text-emerald-300">Max {row.maxPotential.toLocaleString('fr-FR')} pts</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {/* COLONNE 3 (DROITE) : BET SLIP MULTI-MATCHS / COMBINÉ STICKY */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20">
          <div className="rounded-3xl bg-gradient-to-b from-[#0b162a] to-[#060c18] border border-cyan-400/35 shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden">
            <div className="px-4 py-3.5 bg-cyan-500/10 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                <span className="text-sm font-black text-white">
                  {slip.length > 1 ? `Combiné (${slip.length})` : 'Mon Ticket'}
                </span>
              </div>
              {slip.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSlip([])}
                  className="text-[11px] font-bold text-rose-300 hover:text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  <span>Vider</span>
                </button>
              ) : null}
            </div>

            <div className="p-4 space-y-4">
              {slip.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  Cliquez sur 1 cote (Simple) ou plusieurs matchs (Combiné) pour composer votre ticket.
                </p>
              ) : (
                <>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {slip.map((sel) => (
                      <div
                        key={sel.matchId}
                        className="p-2.5 rounded-xl bg-black/45 border border-white/10 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold text-cyan-300 truncate">{sel.matchTitle}</div>
                          <div className="text-xs font-black text-white truncate">{sel.pick}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-xs font-mono font-black text-amber-300">
                            {sel.odds.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            aria-label="Retirer"
                            onClick={() => setSlip((prev) => prev.filter((s) => s.matchId !== sel.matchId))}
                            className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Cote totale</span>
                      <span className="font-mono font-black text-amber-300">{totalOdds.toFixed(2)}x</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Mise</span>
                      <span className="font-mono font-black text-white">{stake} pts</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={Math.max(100, points)}
                      step={10}
                      value={Math.min(stake, Math.max(100, points))}
                      onChange={(e) => setStake(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <div className="grid grid-cols-5 gap-1">
                      {[50, 100, 250, 500].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setStake(v)}
                          className={`py-1 rounded-lg text-[10.5px] font-mono font-bold cursor-pointer border ${
                            stake === v
                              ? 'bg-amber-400 text-slate-950 border-amber-300'
                              : 'bg-black/40 text-slate-300 border-white/10'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setStake(Math.max(50, points))}
                        className="py-1 rounded-lg text-[10px] font-black cursor-pointer border bg-cyan-500/15 text-cyan-300 border-cyan-400/30"
                      >
                        MAX
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-cyan-950/40 border border-emerald-400/30 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Gain Potentiel</div>
                      <div className="text-lg font-black font-mono text-emerald-300">
                        +{potentialWin.toLocaleString('fr-FR')} pts
                      </div>
                    </div>
                    <TrendingUp className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                  </div>

                  {authenticated ? (
                    points >= 50 ? (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handlePlaceTicket}
                        className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 disabled:opacity-50 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/25 cursor-pointer"
                      >
                        {submitting ? 'Validation…' : `Valider (${stake} pts)`}
                      </button>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAdTimer(15);
                            setAdModalOpen(true);
                          }}
                          className="py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-[11px] cursor-pointer"
                        >
                          Pub +250
                        </button>
                        <button
                          type="button"
                          onClick={() => setStoreModalOpen(true)}
                          className="py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer"
                        >
                          Crédits
                        </button>
                      </div>
                    )
                  ) : (
                    <Link
                      href="/client"
                      className="w-full py-3 rounded-2xl bg-cyan-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Connexion (1 000 pts)</span>
                    </Link>
                  )}
                </>
              )}

              <div className="pt-2 border-t border-white/10 flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                <span>Jeu gratuit • Points virtuels</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* MODAL PUB RÉCOMPENSÉE */}
      {adModalOpen ? (
        <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#071122] border border-emerald-400/40 p-6 space-y-4 text-center shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Publicité Récompensée (+250 pts)</h3>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setAdModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-black/50 border border-white/10 p-3.5 space-y-3">
              <AdBannerSlot position="top" />
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-1000"
                  style={{ width: `${Math.round(((15 - adTimer) / 15) * 100)}%` }}
                />
              </div>
              <div className="text-xl font-mono font-black text-emerald-400">
                {adTimer > 0 ? `${adTimer}s restantes` : '✓ Bonus prêt !'}
              </div>
            </div>
            <button
              type="button"
              disabled={adTimer > 0 || claimingAd}
              onClick={handleClaimAdReward}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-black cursor-pointer"
            >
              {claimingAd ? 'Crédit en cours…' : adTimer > 0 ? `Patientez (${adTimer}s)` : 'Réclamer +250 pts'}
            </button>
          </div>
        </div>
      ) : null}

      {/* MODAL BOUTIQUE CRÉDITS STRIPE */}
      {storeModalOpen ? (
        <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#071122] border border-amber-400/40 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Boutique Crédits Arène</span>
              </h3>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setStoreModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Rechargez instantanément votre solde de points par paiement sécurisé Stripe.
            </p>
            <div className="space-y-2.5">
              {CREDIT_PACKS.map((pack) => (
                <div
                  key={pack.key}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${pack.accent}`}
                >
                  <div>
                    <div className="text-sm font-black text-white">
                      {pack.pts} pts{' '}
                      <span className="ml-1 px-2 py-0.5 rounded-full bg-white/10 text-amber-300 text-[10px]">
                        {pack.tag}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">{pack.price} • Paiement unique</div>
                  </div>
                  <button
                    type="button"
                    disabled={buyingPack === pack.key}
                    onClick={() => handleBuyCredits(pack.key)}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
                  >
                    {buyingPack === pack.key ? 'Stripe…' : 'Acheter'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
