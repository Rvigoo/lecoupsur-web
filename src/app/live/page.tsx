'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Montserrat } from 'next/font/google';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCheck,
  Lock as LockIcon,
  RefreshCw,
  Copy,
  Check,
  Pin,
  Crown,
  Smartphone,
  Sparkles,
  Flame,
  Target,
  ArrowRight,
  Bell,
  BellRing,
  X,
  ArrowUpDown,
  Image as ImageIcon,
  Play,
  Tv,
  ExternalLink,
} from 'lucide-react';

const broadcastFont = Montserrat({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  display: 'swap',
});
import { getOptionalAccessToken } from '@/lib/supabase/client';
import { TeamCrest } from '@/components/sports/TeamCrest';
import { MacSegmentedControl, MacStudioWindow } from '@/components/macos/MacStudioControls';
import { WhatsAppTicketRenderer } from '@/components/live/WhatsAppTicketRenderer';
import { TurfEditorialAndStats } from '@/components/turf/TurfEditorialAndStats';

type LiveChannelFilter = 'ALL' | 'QUINTE' | 'FOOT' | 'LOTO' | 'EUROMILLIONS';
type LiveSortMode = 'recent' | 'priority' | 'time' | 'confidence' | 'reunion';

const NOTIF_DURATION_SEC = 20;

interface LiveToast {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
}

export default function LiveSalonPage() {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [plan, setPlan] = useState<string | null>(null);
  const [feedError, setFeedError] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [filter, setFilter] = useState<LiveChannelFilter>('ALL');
  const [reunionFilter, setReunionFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<LiveSortMode>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string>('');
  const [openImageIds, setOpenImageIds] = useState<Record<string, boolean>>({});
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [latestVideo, setLatestVideo] = useState<{
    videoId: string;
    title: string;
    thumbnailUrl?: string;
    embedUrl: string;
    watchUrl: string;
  } | null>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [toast, setToast] = useState<LiveToast | null>(null);
  const [toastSecondsLeft, setToastSecondsLeft] = useState<number>(NOTIF_DURATION_SEC);
  const seenIdsRef = useRef<Set<string>>(new Set());

  const showToast = (badge: string, title: string, subtitle: string) => {
    setToast({ id: `${Date.now()}`, badge, title, subtitle });
    setToastSecondsLeft(NOTIF_DURATION_SEC);
  };

  useEffect(() => {
    if (!toast) return;
    const hideTimer = setTimeout(() => {
      setToast(null);
    }, NOTIF_DURATION_SEC * 1000);
    const tick = setInterval(() => {
      setToastSecondsLeft((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => {
      clearTimeout(hideTimer);
      clearInterval(tick);
    };
  }, [toast?.id]);

  const loadLiveFeed = async (manual = false) => {
    setLoading(true);
    try {
      const token = await getOptionalAccessToken();
      const res = await fetch('/api/live', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error('Fil indisponible');
      setFeedError(false);
      if (data.success) {
        const nextMsgs: any[] = data.messages || [];
        setIsAuthenticated(Boolean(data.isAuthenticated));
        setIsSubscribed(Boolean(data.isSubscribed));
        setDaysRemaining(Number(data.daysRemaining || 0));
        setPlan(data.plan || null);
        setMessages(nextMsgs);

        const prevSeen = seenIdsRef.current;
        if (prevSeen.size === 0 && nextMsgs.length > 0) {
          nextMsgs.forEach((m) => prevSeen.add(String(m.id)));
          const imminent = nextMsgs.find(
            (m) => m.status === 'IMMINENT' || m.status === 'EN_COURS'
          );
          const highlight = imminent || nextMsgs[0];
          showToast(
            imminent ? 'Départ Imminent' : 'Direct Synchronisé',
            String(highlight.title || 'Flux Live actif').replace(/\*+/g, '').trim(),
            `${nextMsgs.length} tickets & courses chargés en direct`
          );
        } else {
          const newlyAdded = nextMsgs.filter((m) => !prevSeen.has(String(m.id)));
          nextMsgs.forEach((m) => prevSeen.add(String(m.id)));
          if (newlyAdded.length > 0) {
            const firstNew = newlyAdded[0];
            showToast(
              `+${newlyAdded.length} Nouveau`,
              String(firstNew.title || 'Nouveau ticket VIP').replace(/\*+/g, '').trim(),
              `${firstNew.channel} • ${firstNew.timeLabel}`
            );
          } else if (manual) {
            showToast(
              'Flux Actualisé',
              `${nextMsgs.length} tickets & courses à jour`,
              'Synchronisé avec WhatsApp & PMU en direct'
            );
          }
        }
      }
    } catch {
      setFeedError(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadLiveFeed(false);
    fetch('/api/youtube/latest')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.videos) && d.videos.length > 0) {
          setLatestVideo(d.videos[0]);
        }
      })
      .catch(() => {});
    const timer = setInterval(() => {
      loadLiveFeed(false);
    }, 45000);
    return () => clearInterval(timer);
  }, []);

  const availableReunions = Array.from(
    new Set(
      messages
        .map((m) => {
          const match = String(m.raceId || '').match(/^(R\d+)/i);
          return match ? match[1].toUpperCase() : null;
        })
        .filter(Boolean) as string[]
    )
  ).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));

  const q = searchQuery.trim().toLowerCase();
  const filtered = messages
    .filter((m) => {
      if (filter !== 'ALL' && m.channel !== filter) return false;
      if (reunionFilter === 'ACTIVE') {
        const st = String(m.status || '').toUpperCase();
        if (st === 'DEFINITIF' || st === 'TERMINE') return false;
      } else if (reunionFilter === 'RESULTS') {
        const hasArr = Array.isArray(m.raceResult?.ordre) && m.raceResult.ordre.length > 0;
        if (!hasArr) return false;
      } else if (reunionFilter !== 'ALL') {
        if (!String(m.raceId || '').toUpperCase().startsWith(reunionFilter)) return false;
      }
      if (!q) return true;
      return (
        String(m.title || '').toLowerCase().includes(q) ||
        String(m.raceId || '').toLowerCase().includes(q) ||
        String(m.ticketLine || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'recent') {
        const aWa = String(a.id || '').startsWith('wa-live-') ? 1 : 0;
        const bWa = String(b.id || '').startsWith('wa-live-') ? 1 : 0;
        if (aWa !== bWa) return bWa - aWa;
        const ta = Date.parse(String(a.createdAt || '')) || 0;
        const tb = Date.parse(String(b.createdAt || '')) || 0;
        if (tb !== ta) return tb - ta;
        return 0;
      }
      if (sortBy === 'confidence') {
        return Number(b.confidence || 0) - Number(a.confidence || 0);
      }
      if (sortBy === 'time') {
        const ta = /^\d{2}:\d{2}$/.test(String(a.timeLabel || '')) ? String(a.timeLabel) : '99:99';
        const tb = /^\d{2}:\d{2}$/.test(String(b.timeLabel || '')) ? String(b.timeLabel) : '99:99';
        return ta.localeCompare(tb);
      }
      if (sortBy === 'reunion') {
        const parseRc = (id: string) => {
          const m = String(id || '').match(/^R(\d+)C(\d+)$/i);
          return m ? Number(m[1]) * 100 + Number(m[2]) : 9999;
        };
        return parseRc(a.raceId) - parseRc(b.raceId);
      }
      return 0; // priority order already returned by /api/live
    });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5 tabular-nums relative">
      {/* Lightbox plein écran pour agrandir l'image WhatsApp HD */}
      <AnimatePresence>
        {lightboxUrl ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Fermer l'image"
              className="fixed top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxUrl}
              alt="Carte WhatsApp HD"
              className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl border border-white/15"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Notification Live auto-disparition après 20 secondes */}
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed top-4 right-4 z-50 w-[min(360px,calc(100vw-2rem))] rounded-2xl bg-[#07162e]/95 backdrop-blur-md border border-cyan-400/45 shadow-[0_14px_40px_rgba(6,182,212,0.22)] overflow-hidden"
          >
            <div className="p-3.5 flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center shrink-0 mt-0.5">
                <Bell className="w-4 h-4 text-cyan-300" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-[10px] font-black uppercase tracking-wider text-cyan-200">
                    {toast.badge}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {toastSecondsLeft}s
                  </span>
                </div>
                <p className="text-xs font-extrabold text-white mt-1 line-clamp-2 leading-snug">
                  {toast.title}
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5 truncate">{toast.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Fermer la notification"
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <motion.div
              key={`bar-${toast.id}`}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: NOTIF_DURATION_SEC, ease: 'linear' }}
              style={{ transformOrigin: 'left' }}
              className="h-1 bg-gradient-to-r from-cyan-400 to-amber-400"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <MacStudioWindow
        title="Canal Live WhatsApp VIP • Le Coup Sûr"
        subtitle="Réception en direct des tickets Turf PMU, Foot H2H & Loto • Historique récent conservé"
        badge={isSubscribed ? `VIP Actif (${daysRemaining}j)` : 'En direct'}
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://www.youtube.com/@lecoupsur?sub_confirmation=1"
              target="_blank"
              rel="noopener noreferrer"
              className={`${broadcastFont.className} px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black tracking-wide uppercase inline-flex items-center gap-1.5 shadow-[0_0_20px_rgba(239,68,68,0.45)] border border-red-400/50 transition-all hover:scale-[1.03]`}
            >
              <BellRing className="w-3.5 h-3.5 animate-bounce" aria-hidden="true" />
              <span>Abonne-toi</span>
            </a>

            <button
              type="button"
              onClick={() => setShowVideoPlayer((prev) => !prev)}
              className={`${broadcastFont.className} px-3 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer border ${
                showVideoPlayer
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border-cyan-400/40'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>{showVideoPlayer ? 'Masquer Vidéo' : 'Live Vidéo'}</span>
            </button>

            {!isSubscribed ? (
              <Link
                href={isAuthenticated ? '/tarifs' : '/client'}
                className="px-3.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LockIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isAuthenticated ? 'Renouveler VIP' : 'Activer 3 Mois Offerts'}</span>
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => loadLiveFeed(true)}
              aria-label="Actualiser le flux live"
              className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Bandeau Studio Émission Vidéo Quinté+ & Bouton Abonne-toi */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#091832] via-[#0d1f3d] to-[#1a0b1e] border border-rose-500/35 p-3.5 shadow-[0_10px_30px_rgba(244,63,94,0.14)]">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {latestVideo?.thumbnailUrl ? (
                  <button
                    type="button"
                    onClick={() => setShowVideoPlayer((prev) => !prev)}
                    className="relative w-20 h-12 rounded-xl overflow-hidden border border-white/20 shrink-0 group cursor-pointer"
                  >
                    <img
                      src={latestVideo.thumbnailUrl}
                      alt={latestVideo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute inset-0 bg-black/45 flex items-center justify-center">
                      <Play className="w-4 h-4 text-white fill-white" />
                    </span>
                  </button>
                ) : null}
                <div className="min-w-0">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-300 block">
                    Émission Officielle Quinté+ • YouTube @lecoupsur
                  </span>
                  <p className={`${broadcastFont.className} text-xs sm:text-sm font-black text-white truncate`}>
                    {latestVideo ? latestVideo.title : 'Vidéo Quinté+ quotidienne • Analyses & Tickets IA'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowVideoPlayer((prev) => !prev)}
                  className={`${broadcastFont.className} px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors`}
                >
                  <Play className="w-3.5 h-3.5 text-cyan-300 fill-cyan-300" />
                  <span>{showVideoPlayer ? 'Fermer Lecteur' : 'Regarder'}</span>
                </button>
                <a
                  href="https://www.youtube.com/@lecoupsur?sub_confirmation=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${broadcastFont.className} px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-500 hover:from-red-500 hover:to-rose-500 text-white text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 shadow-[0_6px_22px_rgba(239,68,68,0.45)] border border-red-400/60 transition-transform hover:scale-[1.03]`}
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Abonne-toi • Quinté+</span>
                </a>
              </div>
            </div>
          </div>

          {/* Lecteur Vidéo Live dépliable à la demande */}
          <AnimatePresence>
            {showVideoPlayer ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-3.5 rounded-2xl bg-[#071326] border border-rose-400/35 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                      <span className="text-xs font-black text-white">
                        {latestVideo ? latestVideo.title : 'Émission Vidéo & Direct Courses • Le Coup Sûr'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href="https://www.equidia.fr/directs"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Tv className="w-3.5 h-3.5" />
                        <span>Direct Courses PMU (Equidia)</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <a
                        href="https://www.youtube.com/@lecoupsur?sub_confirmation=1"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${broadcastFont.className} px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 border border-red-400/60 text-white text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1 shadow-[0_0_16px_rgba(239,68,68,0.4)] transition-colors`}
                      >
                        <BellRing className="w-3 h-3" />
                        <span>Abonne-toi</span>
                      </a>
                      <a
                        href={latestVideo?.watchUrl || 'https://www.youtube.com/@lecoupsur'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Ouvrir sur YouTube</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  {latestVideo?.embedUrl ? (
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/10 bg-black">
                      <iframe
                        src={`${latestVideo.embedUrl}?autoplay=1&rel=0`}
                        title={latestVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    </div>
                  ) : null}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
          {/* En-tête + Sélecteur segmenté */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
            <h1 className={`${broadcastFont.className} text-sm sm:text-base font-black tracking-tight uppercase text-white flex items-center gap-2`}>
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]" />
              <span className="bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
                Flux Direct Tickets Turf &amp; Sport
              </span>
            </h1>
            <MacSegmentedControl
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'ALL', label: 'Tous', count: messages.length },
                { value: 'QUINTE', label: 'Quinté+' },
                { value: 'FOOT', label: 'Football' },
                { value: 'LOTO', label: 'Loto FDJ' },
                { value: 'EUROMILLIONS', label: 'EuroMillions' },
              ]}
            />
          </div>

          {/* Recherche rapide + Tri + Filtres Réunions R1 à R5 */}
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une course ou un ticket (ex : R3C4, R1C3, Pau, Foot…)"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#071122] border border-white/10 focus:border-cyan-400/50 text-xs text-white placeholder:text-slate-500 outline-none transition-colors"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-slate-300 cursor-pointer shrink-0"
                  >
                    Effacer
                  </button>
                ) : null}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as LiveSortMode)}
                  aria-label="Trier les tickets"
                  className="px-3 py-2 rounded-xl bg-[#071122] border border-white/10 focus:border-cyan-400/50 text-xs font-bold text-slate-200 outline-none cursor-pointer"
                >
                  <option value="recent">Tri : Dernier reçu en haut</option>
                  <option value="priority">Tri : Priorité (Direct / Quinté+)</option>
                  <option value="time">Tri : Heure de départ</option>
                  <option value="reunion">Tri : Par réunion (R1 → R5)</option>
                  <option value="confidence">Tri : Confiance IA (%)</option>
                </select>
              </div>
            </div>

            {availableReunions.length > 0 && (filter === 'ALL' || filter === 'QUINTE') ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'ALL', label: `Toutes (${messages.length})` },
                  { id: 'ACTIVE', label: 'En cours / À venir' },
                  { id: 'RESULTS', label: 'Arrivées (Provisoire / Définitif)' },
                  ...availableReunions.map((r) => ({ id: r, label: r })),
                ].map((chip) => {
                  const active = reunionFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setReunionFilter(chip.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.07]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {feedError && <p className="draw-card" role="status">Actualisation du salon indisponible. {messages.length ? 'Les derniers messages chargés restent visibles.' : 'Réessayez dans quelques instants.'}</p>}
          {/* Flux des pronostics */}
          <div className="space-y-4 min-h-[380px]">
            {filtered.map((msg, idx) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.22, delay: Math.min(idx * 0.035, 0.18) }}
                className={`relative overflow-hidden max-w-3xl rounded-2xl rounded-tl-sm p-4 sm:p-5 border transition-all ${
                  msg.raceResult?.isDefinitif
                    ? 'bg-gradient-to-b from-[#0b1d2e] to-[#07111f] border-emerald-400/35 shadow-[0_12px_32px_rgba(16,185,129,0.10)] hover:border-emerald-400/60'
                    : msg.raceResult?.isProvisoire || msg.pinned
                      ? 'bg-gradient-to-b from-[#0e1f3a] to-[#081326] border-cyan-400/50 shadow-[0_12px_34px_rgba(6,182,212,0.16)] hover:border-cyan-300/75'
                      : 'bg-gradient-to-b from-[#0d172a] to-[#080f1d] border-white/[0.10] hover:border-cyan-400/35 shadow-[0_8px_24px_rgba(0,0,0,0.35)]'
                }`}
              >
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent ${
                    msg.raceResult?.isDefinitif
                      ? 'via-emerald-400'
                      : msg.raceResult?.isProvisoire
                        ? 'via-amber-400'
                        : 'via-cyan-400'
                  } to-transparent opacity-80`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.07]">
                  <div className="flex items-center gap-2">
                    {msg.pinned ? (
                      <Pin className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    ) : null}
                    <span className={`${broadcastFont.className} text-xs font-extrabold tracking-wide text-cyan-300`}>
                      {msg.sender}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/25 text-[10px] font-mono font-bold text-cyan-200">
                      {msg.channel} • {msg.confidence}% IA
                    </span>
                  </div>
                  <span className="text-[11px] text-cyan-400 font-mono font-bold flex items-center gap-1">
                    {msg.timeLabel}
                    <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>

                <h2
                  className={`${broadcastFont.className} text-base sm:text-lg font-black tracking-tight text-white mt-2.5 drop-shadow-sm`}
                >
                  {String(msg.title || '').replace(/\*+/g, '').trim()}
                </h2>

                {Array.isArray(msg.featuredClubs) && msg.featuredClubs.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {msg.featuredClubs.map((club: any) => (
                      <span
                        key={club.name}
                        className="px-2 py-1 rounded-xl bg-white/[0.04] border border-white/10 inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-200"
                      >
                        <TeamCrest name={club.name} logo={club.logo} size="xs" />
                        <span>{club.name}</span>
                      </span>
                    ))}
                    {msg.season ? (
                      <span className="px-2 py-1 rounded-lg bg-cyan-500/15 text-[10px] font-mono font-bold text-cyan-300">
                        Saison {msg.season}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {msg.locked ? (
                  <div className="mt-3 p-4 rounded-xl bg-slate-950/85 border border-amber-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-amber-200 font-bold">
                      <LockIcon className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
                      <span>{msg.ticketLine}</span>
                    </div>
                    <Link
                      href={isAuthenticated ? '/tarifs' : '/client'}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs shrink-0 inline-flex items-center justify-center gap-1.5"
                    >
                      <span>{isAuthenticated ? 'S’abonner VIP' : 'Débloquer (3 Mois Offerts)'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ) : (
                  <>
                    <WhatsAppTicketRenderer
                      text={String(msg.ticketLine || '')}
                      channel={msg.channel}
                      raceId={msg.raceId}
                      raceResult={msg.raceResult}
                      mediaUrl={msg.mediaUrl}
                      forceShowImage={Boolean(openImageIds[msg.id])}
                      onOpenLightbox={(url) => setLightboxUrl(url)}
                    />
                    {msg.details && !String(msg.details).toLowerCase().includes('diffusé en direct') ? (
                      <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{msg.details}</p>
                    ) : null}

                    <div className="mt-3 pt-2 border-t border-white/[0.05] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2 text-slate-400">
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.04] inline-flex items-center gap-1">
                          <Flame className="w-3 h-3 text-amber-400" aria-hidden="true" />
                          <span>Top Value</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.04] inline-flex items-center gap-1">
                          <Target className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                          <span>Validé IA</span>
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowVideoPlayer(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Tv className="w-3.5 h-3.5" />
                          <span>Live Vidéo</span>
                        </button>
                        {msg.mediaUrl ? (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenImageIds((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                            }
                            aria-label="Afficher la carte image WhatsApp"
                            className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors border ${
                              openImageIds[msg.id]
                                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                                : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-cyan-300'
                            }`}
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            <span>{openImageIds[msg.id] ? 'Masquer carte' : 'Image'}</span>
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(`${msg.title}\n${msg.ticketLine}`).catch(() => {});
                            setCopiedId(msg.id);
                            setTimeout(() => setCopiedId(''), 1800);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Copié</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copier le ticket</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>

          {!isSubscribed ? (
            <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/90 via-[#081829] to-indigo-950/90 border border-cyan-400/45 flex flex-col md:flex-row items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-cyan-300">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isAuthenticated
                      ? 'VOTRE PÉRIODE D’ESSAI EST EXPIRÉE — RENOUVELEZ VOTRE PASS VIP'
                      : 'ACTIVEZ VOS 3 MOIS D’ABONNEMENT VIP 100% OFFERTS'}
                  </span>
                </div>
                <h3 className="text-lg font-black text-white">
                  {isAuthenticated
                    ? 'Passez en Membre VIP Actif pour recevoir l’intégralité du Salon Live sans limite'
                    : 'Inscrivez votre e-mail pour débloquer le Salon Live + l’Application Mobile pendant 3 mois'}
                </h3>
                <p className="text-xs text-slate-300">
                  Synchronisation automatique entre ce Salon Web et l’application mobile officielle <strong>Le Coup Sûr VIP</strong>.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                {isAuthenticated ? (
                  <Link
                    href="/tarifs"
                    className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Crown className="w-4 h-4" aria-hidden="true" />
                    <span>Choisir mon Pass VIP</span>
                  </Link>
                ) : (
                  <Link
                    href="/client"
                    className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" aria-hidden="true" />
                    <span>Créer mon Compte (3 Mois Offerts)</span>
                  </Link>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </MacStudioWindow>

      <div className="mt-8">
        <TurfEditorialAndStats />
      </div>
    </div>
  );
}
