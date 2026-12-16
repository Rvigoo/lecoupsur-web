'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=';

export function CinematicTextScramble({
  text,
  speed = 28,
  revealDuration = 850,
  className = '',
}: {
  text: string;
  speed?: number;
  revealDuration?: number;
  className?: string;
}) {
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayText(text);
      return;
    }
    let frame = 0;
    const totalFrames = Math.max(8, Math.floor(revealDuration / speed));

    const interval = setInterval(() => {
      frame++;
      const resolvedCount = Math.floor((frame / totalFrames) * text.length);
      let next = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ' || text[i] === '•' || text[i] === '—') {
          next += text[i];
        } else if (i < resolvedCount) {
          next += text[i];
        } else {
          next += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }
      setDisplayText(next);
      if (frame >= totalFrames) {
        clearInterval(interval);
        setDisplayText(text);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, revealDuration]);

  return <span className={className}>{displayText}</span>;
}

export function CinematicOdometer({
  value,
  prefix = '',
  suffix = '',
  duration = 1100,
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const [current, setCurrent] = useState(value);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCurrent(value);
      return;
    }
    let startTs: number | null = null;
    const from = 0;
    const raf = (ts: number) => {
      if (!startTs) startTs = ts;
      const p = Math.min((ts - startTs) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const nextVal = from + (value - from) * eased;
      setCurrent(Number.isInteger(value) ? Math.round(nextVal) : Number(nextVal.toFixed(1)));
      if (p < 1) {
        window.requestAnimationFrame(raf);
      } else {
        setCurrent(value);
      }
    };
    const id = window.requestAnimationFrame(raf);
    return () => window.cancelAnimationFrame(id);
  }, [value, duration]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {typeof current === 'number' ? current.toLocaleString('fr-FR') : current}
      {suffix}
    </span>
  );
}

export function CinematicDynamicIsland({
  icon = '⚡',
  title,
  subtitle,
  badge = 'LIVE 24/7',
  details,
}: {
  icon?: string;
  title: string;
  subtitle: string;
  badge?: string;
  details?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className={`text-left bg-[#030711]/95 border border-cyan-400/30 shadow-[0_12px_40px_rgba(0,0,0,0.75),0_0_24px_rgba(6, 182, 212,0.14)] transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
          expanded
            ? 'w-full max-w-2xl rounded-3xl px-5 py-4'
            : 'w-full max-w-md rounded-full px-4 py-2 hover:border-cyan-400/55'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-full bg-cyan-500/15 border border-cyan-400/35 flex items-center justify-center text-sm shrink-0">
              {icon}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-black text-white truncate">{title}</div>
              {!expanded ? (
                <div className="text-[10.5px] text-slate-400 truncate">{subtitle}</div>
              ) : null}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-black text-[10px] tracking-wider">
              {badge}
            </span>
            <span
              className={`text-[10px] text-slate-400 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            >
              ▼
            </span>
          </div>
        </div>

        {expanded ? (
          <div className="mt-3 pt-3 border-t border-white/10 text-xs text-slate-300 space-y-1.5">
            {details || <p>{subtitle}</p>}
          </div>
        ) : null}
      </button>
    </div>
  );
}

export interface SpotlightItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  href: string;
  icon: string;
  accent?: 'emerald' | 'cyan' | 'amber' | 'indigo';
}

export function CinematicSpotlightGrid({ items }: { items: SpotlightItem[] }) {
  const gridRef = useRef<HTMLDivElement>(null);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-spot-card]');
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
      card.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
    });
  };

  const colsClass =
    items.length === 6
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : items.length >= 5
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div
      ref={gridRef}
      onMouseMove={onMouseMove}
      className={`grid ${colsClass} gap-4`}
    >
      {items.map((item) => {
        const glow =
          item.accent === 'cyan'
            ? 'rgba(56, 189, 248, 0.16)'
            : item.accent === 'amber'
            ? 'rgba(245, 158, 11, 0.16)'
            : item.accent === 'indigo'
            ? 'rgba(99, 102, 241, 0.18)'
            : 'rgba(6, 182, 212, 0.16)';

        return (
          <Link
            key={item.id}
            href={item.href}
            data-spot-card
            className="group relative rounded-3xl p-5 bg-[#070e1b]/90 border border-white/[0.08] hover:border-cyan-400/40 overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: `radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${glow}, transparent 75%)`,
              }}
            />
            <div className="relative z-10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{item.icon}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-black text-cyan-300">
                  {item.badge}
                </span>
              </div>
              <h3 className="text-base font-black text-white flex items-center justify-between">
                <span>{item.title}</span>
                <span className="text-cyan-400 group-hover:translate-x-1 transition-transform">→</span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
