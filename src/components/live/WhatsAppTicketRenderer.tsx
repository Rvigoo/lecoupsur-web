'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ChevronDown, ChevronUp, Clock, Crown, Flame, Flag, Image as ImageIcon, ShieldCheck, Sparkles, Target, Trophy, Zap } from 'lucide-react';

function stripWa(text: string): string {
  return text
    .replace(/\*+/g, '')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function shouldSkipLine(clean: string): boolean {
  if (!clean) return true;
  if (/^[━─=_-]{4,}$/.test(clean)) return true;
  const low = clean.toLowerCase();
  if (low.includes('généré par le modèle')) return true;
  if (low.includes('espace vip officiel')) return true;
  if (low.includes('auto-purge')) return true;
  if (low.includes('gestion de vos alertes')) return true;
  if (low.startsWith('répondez pause') || low.startsWith('répondez on') || low.startsWith('répondez off')) return true;
  if (low.startsWith('modèle poisson bivarié')) return true;
  if (low.startsWith('plateformes :')) return true;
  if (low.startsWith('date du jour :')) return true;
  return false;
}

interface ParsedMatch {
  header: string;
  market?: string;
  odds?: string;
}

interface ParsedExtraTicket {
  title: string;
  legs?: string;
}

interface ParsedSection {
  title: string;
  items: string[];
}

function getParisDateCode(text: string): string {
  const m = text.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return `${m[1]}${m[2]}${m[3]}`;
  const parts = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Paris',
  }).formatToParts(new Date());
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  const mo = parts.find((p) => p.type === 'month')?.value || '01';
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  return `${d}${mo}${y}`;
}

function buildSilkUrl(dateCode: string, raceCode: string | null, num: string): string | null {
  if (!raceCode) return null;
  const rc = raceCode.toUpperCase().replace(/\s+/g, '').match(/^R(\d+)C(\d+)$/);
  if (!rc) return null;
  const cleanNum = String(num || '').replace(/\D+/g, '');
  if (!cleanNum) return null;
  return `/api/turf-silk/${dateCode}-R${rc[1]}-C${rc[2]}-${cleanNum}.png`;
}

function HorseSilkPill({
  num,
  silkUrl,
  isPrimary,
  isHit,
  rankBadge,
  compact,
}: {
  num: string;
  silkUrl: string | null;
  isPrimary?: boolean;
  isHit?: boolean;
  rankBadge?: string;
  compact?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.04 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 backdrop-blur-sm transition-shadow ${
        isHit
          ? 'bg-gradient-to-br from-emerald-500/25 to-emerald-900/30 border-emerald-400/80 text-emerald-100 ring-1 ring-emerald-400/50 shadow-[0_0_18px_rgba(16,185,129,0.32)]'
          : isPrimary
            ? 'bg-gradient-to-br from-amber-400/25 via-amber-500/15 to-amber-900/25 border-amber-300/70 text-amber-100 shadow-[0_0_18px_rgba(245,158,11,0.28)]'
            : compact
              ? 'bg-indigo-500/15 border-indigo-400/40 text-indigo-100 hover:shadow-[0_0_14px_rgba(99,102,241,0.25)]'
              : 'bg-gradient-to-br from-cyan-500/15 to-slate-900/70 border-cyan-400/45 text-cyan-50 shadow-[0_4px_14px_rgba(6,182,212,0.16)] hover:border-cyan-300/70'
      }`}
    >
      {rankBadge ? (
        <span className="px-1.5 py-0.5 rounded-md bg-black/35 border border-white/15 text-[10px] font-black tracking-wide text-amber-300">
          {rankBadge}
        </span>
      ) : isPrimary && !compact ? (
        <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0 drop-shadow" />
      ) : null}
      {silkUrl && !imgFailed ? (
        <img
          src={silkUrl}
          alt={`Casaque N°${num}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={
            compact
              ? 'w-6 h-6 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]'
              : 'w-7 h-7 object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.7)]'
          }
        />
      ) : null}
      <span
        className={`font-mono font-black tracking-tight ${
          compact ? 'text-xs' : 'text-sm'
        } ${isHit ? 'text-emerald-200' : isPrimary ? 'text-amber-200' : 'text-white'}`}
      >
        N°{num}
      </span>
      {isHit ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : null}
    </motion.div>
  );
}

export interface LiveRaceResult {
  raceId: string;
  startTime?: string;
  state: 'DEFINITIF' | 'PROVISOIRE' | 'ENQUETE' | 'EN_COURS' | 'IMMINENT' | 'A_VENIR';
  label: string;
  isDefinitif: boolean;
  isProvisoire: boolean;
  isEnquete?: boolean;
  ordre: number[];
  top5?: { rank: string; num: number; name: string; odds?: number }[];
}

export function WhatsAppTicketRenderer({
  text,
  raceId,
  raceResult,
  mediaUrl,
  forceShowImage,
  onOpenLightbox,
}: {
  text: string;
  channel?: string;
  raceId?: string;
  raceResult?: LiveRaceResult | null;
  mediaUrl?: string | null;
  forceShowImage?: boolean;
  onOpenLightbox?: (url: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [mediaErr, setMediaErr] = useState(false);
  const rawLines = String(text || '').split(/\r?\n/);
  const dateCode = getParisDateCode(text);
  const rcMatch = text.match(/\b(R\d+)\s*(C\d+)\b/i);
  const detectedMainRace =
    raceId ||
    (rcMatch ? `${rcMatch[1].toUpperCase()}${rcMatch[2].toUpperCase()}` : null);

  const metaPills: string[] = [];
  const quinteNums: string[] = [];
  const pick5Nums: string[] = [];
  let pick5Header = '';
  let basePick = '';
  let tocardPick = '';
  let valueBet = '';
  const pmuGames: { label: string; value: string }[] = [];
  const matches: ParsedMatch[] = [];
  const extraTickets: ParsedExtraTicket[] = [];
  const sections: ParsedSection[] = [];

  let currentSection: ParsedSection | null = null;
  let inPick5 = false;

  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i].trim();
    const clean = stripWa(raw);
    if (shouldSkipLine(clean)) continue;

    // Quinté / Pick 5 selection: [ 9 - 6 - 4 - 15 - 5 ]
    const bracketNums = clean.match(/\[\s*(\d+(?:\s*-\s*\d+){3,})\s*\]/);
    if (bracketNums && !clean.toLowerCase().includes('champ réduit')) {
      const nums = bracketNums[1].split('-').map((n) => n.trim()).filter(Boolean);
      if (inPick5) {
        if (pick5Nums.length === 0) pick5Nums.push(...nums);
        continue;
      } else if (quinteNums.length === 0) {
        quinteNums.push(...nums);
        continue;
      }
    }

    if (clean.includes('Base Solide')) {
      basePick = clean.replace(/^[^A-Za-zÀ-ÿ]*Base Solide\s*:\s*/i, '').trim();
      continue;
    }
    if (clean.includes('Tocard Spéculatif') || clean.toLowerCase().startsWith('💣 tocard')) {
      tocardPick = clean.replace(/^[^A-Za-zÀ-ÿ]*Tocard(?:\s+Spéculatif)?\s*:\s*/i, '').trim();
      continue;
    }
    if (clean.includes('VOS JEUX PMU') || clean.includes('VOS JEUX RENTABLES')) {
      inPick5 = false;
      currentSection = null;
      continue;
    }
    // Parse PMU games lines (Couplé, 2 sur 4, Trio, Multi 4/5/6/7, Mini-Multi, Super 4)
    if (
      /^(🥈|⚡|🥉|🔢|🎯|•)\s*(Couplé|2\s*sur\s*4|Trio|Multi|Mini-Multi|Super\s*4)/i.test(clean) &&
      clean.includes(':')
    ) {
      const noEmoji = clean.replace(/^(🥈|⚡|🥉|🔢|🎯|•)\s*/, '').trim();
      const cIdx = noEmoji.indexOf(':');
      if (cIdx > 0) {
        pmuGames.push({
          label: noEmoji.slice(0, cIdx).trim(),
          value: noEmoji.slice(cIdx + 1).trim(),
        });
        continue;
      }
    }
    if (clean.includes('NOUVEAU TICKET DU PICK 5') || clean.includes('PICK 5')) {
      inPick5 = true;
      pick5Header = clean.replace(/^🎯\s*/, '').replace(/^NOUVEAU TICKET DU\s*/i, '').replace(/:$/, '').trim();
      currentSection = null;
      continue;
    }

    // Compact metadata pills
    if (
      /^(📍|🏆|📏|📈|💶|🧠)/.test(clean) &&
      !clean.includes('DÉTAIL DES') &&
      !clean.includes('AUTRES TICKETS')
    ) {
      if (inPick5 && clean.startsWith('🏆')) {
        pick5Header = `${pick5Header} • ${clean.replace(/^🏆\s*/, '')}`;
      } else {
        const val = clean
          .replace(/^(📍|🏆|📏|📈|💶|🧠)\s*/, '')
          .replace(/^(Hippodrome|Épreuve|Conditions|Cote Totale Combinée)\s*:\s*/i, '')
          .trim();
        if (val) metaPills.push(val);
      }
      continue;
    }

    // Foot Match item
    if (/^[•\-]?\s*[1-9]️⃣/.test(clean)) {
      matches.push({ header: clean.replace(/^[•\-]?\s*[1-9]️⃣\s*/, '') });
      currentSection = null;
      continue;
    }

    if (clean.startsWith('└') && matches.length > 0 && !currentSection) {
      const sub = clean.replace(/^└\s*/, '').trim();
      const last = matches[matches.length - 1];
      if (sub.includes('📊') || sub.toLowerCase().includes('cote @')) {
        last.odds = sub.replace(/^📊\s*/, '');
      } else {
        last.market = sub.replace(/^🎯\s*/, '');
      }
      continue;
    }

    // Extra Foot Tickets
    if (clean.startsWith('🎫') && clean.toUpperCase().includes('TICKET PRO')) {
      if (clean.includes('#1')) {
        metaPills.unshift(clean.replace(/^🎫\s*/, ''));
      } else {
        extraTickets.push({ title: clean.replace(/^🎫\s*/, '') });
      }
      currentSection = null;
      continue;
    }
    if (clean.startsWith('👉') && extraTickets.length > 0 && !currentSection) {
      extraTickets[extraTickets.length - 1].legs = clean.replace(/^👉\s*/, '');
      continue;
    }

    // Section headers
    if (
      /^(📊|💎|⚡|🔥|📋|🎟️)/.test(clean) &&
      (clean.endsWith(':') || clean === clean.toUpperCase() || clean.length < 75)
    ) {
      if (clean.includes('SÉLECTION OFFICIELLE') || clean.includes('DÉTAIL DES MARCHÉS') || clean.includes('AUTRES TICKETS')) {
        inPick5 = false;
        currentSection = null;
        continue;
      }
      inPick5 = false;
      const title = clean
        .replace(/^(📊|💎|⚡|🔥|📋|🎟️)\s*/, '')
        .replace(/:$/, '')
        .trim();
      currentSection = { title, items: [] };
      sections.push(currentSection);
      continue;
    }

    if (currentSection && currentSection.title.toLowerCase().includes('value bet')) {
      valueBet = valueBet ? `${valueBet} • ${clean.replace(/^[•👉]\s*/, '')}` : clean.replace(/^[•👉]\s*/, '');
      continue;
    }

    const cleanedItem = clean.replace(/^[•👉└]\s*/, '').trim();
    if (!cleanedItem) continue;

    if (currentSection) {
      if (clean.startsWith('└') && currentSection.items.length > 0) {
        currentSection.items[currentSection.items.length - 1] += ` — ${cleanedItem}`;
      } else {
        currentSection.items.push(cleanedItem);
      }
    } else if (inPick5) {
      let pSec = sections.find((s) => s.title === 'Pick 5');
      if (!pSec) {
        pSec = { title: 'Pick 5', items: [] };
        sections.push(pSec);
      }
      pSec.items.push(cleanedItem);
    } else {
      let defSec = sections.find((s) => s.title === 'Détails');
      if (!defSec) {
        defSec = { title: 'Détails', items: [] };
        sections.push(defSec);
      }
      defSec.items.push(cleanedItem);
    }
  }

  const visibleSections = sections.filter((s) => s.items.length > 0);
  const hasStructuredHero = quinteNums.length > 0 || matches.length > 0;
  const validMedia = Boolean(mediaUrl && !mediaErr);
  const hasExpandable =
    (hasStructuredHero && (visibleSections.length > 0 || extraTickets.length > 0)) || validMedia;
  const showImageNow = validMedia && (Boolean(forceShowImage) || expanded);

  const arrNums = Array.isArray(raceResult?.ordre) ? raceResult!.ordre.map((n) => String(n)) : [];
  const arrSet = new Set(arrNums);
  const hitCount = quinteNums.filter((n) => arrSet.has(String(n))).length;
  const baseWon = arrNums.length > 0 && quinteNums.length > 0 && String(quinteNums[0]) === arrNums[0];
  const tocardNumMatch = tocardPick.match(/N°\s*(\d+)/i);
  const tocardHit = Boolean(tocardNumMatch && arrSet.has(tocardNumMatch[1]));

  return (
    <div className="mt-3 space-y-2.5">
      {/* 0. Bandeau RÉSULTAT EN DIRECT (Provisoire / Enquête / Définitif / En cours) intégré dans le ticket */}
      {raceResult ? (
        <div
          className={`p-3 rounded-xl border space-y-2 ${
            raceResult.isDefinitif
              ? 'bg-emerald-950/35 border-emerald-400/45'
              : raceResult.isProvisoire
                ? 'bg-amber-950/35 border-amber-400/50'
                : raceResult.state === 'EN_COURS' || raceResult.state === 'IMMINENT'
                  ? 'bg-cyan-950/35 border-cyan-400/45'
                  : 'bg-white/[0.03] border-white/10'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {raceResult.isDefinitif ? (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-black uppercase tracking-wider text-emerald-200 inline-flex items-center gap-1">
                  <Flag className="w-3 h-3 text-emerald-300" />
                  Arrivée Définitive
                </span>
              ) : raceResult.isProvisoire ? (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-[10px] font-black uppercase tracking-wider text-amber-200 inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  {raceResult.isEnquete ? 'Provisoire • Enquête' : 'Arrivée Provisoire (Non définitive)'}
                </span>
              ) : raceResult.state === 'EN_COURS' || raceResult.state === 'IMMINENT' ? (
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-[10px] font-black uppercase tracking-wider text-cyan-200 inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  {raceResult.label}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-bold text-slate-300 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {raceResult.label}
                </span>
              )}
            </div>

            {arrNums.length > 0 && (hitCount > 0 || tocardHit) ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-black text-emerald-100">
                {baseWon
                  ? `🏆 Base N°${quinteNums[0]} Gagnante (${hitCount}/${Math.min(5, arrNums.length)} dans le ticket)`
                  : hitCount >= 3
                    ? `🔥 Trio / Multi touché (${hitCount} chx à l'arrivée)`
                    : hitCount === 2
                      ? `✅ Couplé / 2sur4 touché (2 chx à l'arrivée)`
                      : tocardHit
                        ? `💣 Tocard N°${tocardNumMatch?.[1]} à l'arrivée !`
                        : `✓ ${hitCount} cheval placé`}
              </span>
            ) : null}
          </div>

          {arrNums.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {arrNums.map((num, idx) => {
                const inOurTicket =
                  quinteNums.includes(num) || Boolean(tocardNumMatch && tocardNumMatch[1] === num);
                return (
                  <HorseSilkPill
                    key={`arr-${idx}-${num}`}
                    num={num}
                    silkUrl={buildSilkUrl(dateCode, detectedMainRace, num)}
                    rankBadge={idx === 0 ? '1er' : `${idx + 1}e`}
                    isHit={inOurTicket}
                    compact
                  />
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 1. Bandeau compact d'infos clés (max 4 pills) */}
      {metaPills.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {metaPills.slice(0, 4).map((pill, idx) => {
            const isOdds = pill.includes('@') || pill.toLowerCase().includes('gain');
            const isConf = pill.toLowerCase().includes('confiance') || pill.toLowerCase().includes('value');
            return (
              <span
                key={idx}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                  isOdds
                    ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                    : isConf
                      ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-200'
                }`}
              >
                {pill}
              </span>
            );
          })}
        </div>
      ) : null}

      {/* 2. ESSENTIEL TURF : 5 chevaux + Base + Tocard + Pick 5 + Jeux PMU avec effets Broadcast Pro */}
      {quinteNums.length > 0 ? (
        <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-[#071833] via-[#091c3a] to-[#050e21] border border-cyan-400/40 shadow-[0_10px_30px_rgba(6,182,212,0.12)] space-y-3">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent opacity-80" />
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs font-black uppercase tracking-[0.12em] bg-gradient-to-r from-amber-200 via-cyan-200 to-cyan-400 bg-clip-text text-transparent flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              Sélection Officielle IA
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {quinteNums.map((num, idx) => (
                <HorseSilkPill
                  key={idx}
                  num={num}
                  silkUrl={buildSilkUrl(dateCode, detectedMainRace, num)}
                  isPrimary={idx === 0}
                  isHit={arrSet.has(String(num))}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {basePick ? (
              <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-xs flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase text-emerald-300">Base</span>
                <span className="font-bold text-white truncate">{basePick}</span>
              </div>
            ) : null}
            {tocardPick ? (
              <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/25 text-xs flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase text-amber-300">Tocard</span>
                <span className="font-bold text-white truncate">{tocardPick}</span>
              </div>
            ) : null}
          </div>

          {pick5Nums.length > 0 ? (
            <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-indigo-300 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                {pick5Header || 'Pick 5'}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {pick5Nums.map((num, idx) => {
                  const pick5Race = pick5Header.match(/\b(R\d+C\d+)\b/i)?.[1]?.toUpperCase() || detectedMainRace;
                  return (
                    <HorseSilkPill
                      key={idx}
                      num={num}
                      silkUrl={buildSilkUrl(dateCode, pick5Race, num)}
                      compact
                    />
                  );
                })}
              </div>
            </div>
          ) : null}

          {pmuGames.length > 0 ? (
            <div className="pt-2.5 border-t border-white/[0.09] grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {pmuGames.map((gm, gIdx) => (
                <div
                  key={gIdx}
                  className="px-3 py-1.5 rounded-xl bg-[#040b18]/90 hover:bg-[#08152c] border border-cyan-400/15 hover:border-cyan-400/40 transition-colors flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="font-extrabold uppercase tracking-wider text-[10px] text-slate-300 truncate">
                    {gm.label}
                  </span>
                  <span className="font-mono font-black text-cyan-200 shrink-0 drop-shadow-sm">
                    {gm.value}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* 3. ESSENTIEL FOOT : Grille compacte des matchs */}
      {matches.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {matches.map((m, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded-xl bg-[#060f20] border border-white/10 space-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-extrabold text-white leading-snug">{m.header}</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono text-[10px] font-black shrink-0">
                  #{idx + 1}
                </span>
              </div>
              {m.market ? (
                <p className="text-[11px] font-bold text-cyan-200 leading-snug">{m.market}</p>
              ) : null}
              {m.odds ? (
                <p className="text-[11px] font-mono font-semibold text-emerald-300">{m.odds}</p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {/* 4. Fallback si message court (Loto / EuroMillions) */}
      {!hasStructuredHero && visibleSections.length > 0 ? (
        <div className="p-3 rounded-xl bg-[#060d1c] border border-white/[0.08] space-y-1">
          {visibleSections.flatMap((s) => s.items).map((item, idx) => (
            <p key={idx} className="text-xs text-slate-200 leading-relaxed">
              {item}
            </p>
          ))}
        </div>
      ) : null}

      {/* 4b. Aperçu Carte HD WhatsApp quand l'utilisateur clique sur l'icône Image ou Afficher plus */}
      {showImageNow && mediaUrl ? (
        <div className="rounded-xl overflow-hidden border border-cyan-400/35 bg-[#050b17] p-1.5">
          <img
            src={mediaUrl}
            alt="Carte officielle envoyée sur WhatsApp"
            loading="lazy"
            onError={() => setMediaErr(true)}
            onClick={() => onOpenLightbox?.(mediaUrl)}
            className="w-full max-h-[520px] object-contain rounded-lg cursor-zoom-in mx-auto"
          />
        </div>
      ) : null}

      {/* 5. Bouton discret Afficher plus pour déplier l'image WhatsApp + l'analyse détaillée */}
      {hasExpandable ? (
        <div>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full py-1.5 px-3 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] font-bold text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
                <span>Masquer</span>
              </>
            ) : (
              <>
                {validMedia ? (
                  <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
                )}
                <span>
                  {validMedia && visibleSections.length === 0 && extraTickets.length === 0
                    ? 'Afficher plus (voir la carte WhatsApp HD)'
                    : extraTickets.length > 0
                      ? `Afficher plus (${validMedia ? 'carte HD + ' : ''}${extraTickets.length} autres tickets)`
                      : `Afficher plus (${validMedia ? 'carte HD + ' : ''}analyse complète)`}
                </span>
              </>
            )}
          </button>

          {expanded ? (
            <div className="mt-2.5 space-y-2.5">
              {valueBet ? (
                <div className="px-3 py-2 rounded-lg bg-cyan-500/10 border border-cyan-400/25 text-xs flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                  <span className="text-slate-100 font-semibold">{valueBet}</span>
                </div>
              ) : null}

              {extraTickets.length > 0 ? (
                <div className="space-y-2">
                  {extraTickets.map((t, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[#071122] border border-amber-400/20 space-y-1.5"
                    >
                      <div className="text-xs font-extrabold text-amber-200 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.title}</span>
                      </div>
                      {t.legs ? (
                        <div className="flex flex-wrap gap-1.5">
                          {t.legs
                            .split('|')
                            .map((leg) => leg.trim())
                            .filter(Boolean)
                            .map((leg, lIdx) => (
                              <span
                                key={lIdx}
                                className="px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/10 text-[11px] text-slate-200"
                              >
                                {leg}
                              </span>
                            ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              {visibleSections.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {visibleSections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-[#060d1c] border border-white/[0.08] space-y-1"
                    >
                      <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <ShieldCheck className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span>{sec.title}</span>
                      </div>
                      <ul className="space-y-1">
                        {sec.items.map((item, iIdx) => (
                          <li
                            key={iIdx}
                            className="text-[11px] text-slate-200 leading-relaxed pl-2 border-l-2 border-cyan-500/30"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
