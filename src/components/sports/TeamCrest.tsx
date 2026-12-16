'use client';

import React, { useMemo, useState } from 'react';

function buildClientFallbackShield(name: string): string {
  const words = (name || 'FC')
    .replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['FC', 'AS', 'AC', 'SC', 'CF', 'FK', 'SK', 'DE'].includes(w.toUpperCase()));
  const initials =
    words.length >= 2
      ? (words[0][0] + words[1][0]).toUpperCase()
      : ((words[0] || name || 'FC').slice(0, 3)).toUpperCase();

  const palette = ['#06b6d4', '#06b6d4', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#14b8a6'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const color = palette[hash % palette.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${color}"/>
        <stop offset="100%" stop-color="#071324"/>
      </linearGradient>
    </defs>
    <path d="M48 6 L84 20 V48 C84 70 68 84 48 91 C28 84 12 70 12 48 V20 Z" fill="url(#g)" stroke="#e2e8f0" stroke-opacity="0.45" stroke-width="3"/>
    <text x="48" y="56" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="900" font-size="${initials.length > 2 ? 22 : 26}">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface TeamCrestProps {
  name: string;
  logo?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TeamCrestProps['size']>, string> = {
  xs: 'w-5 h-5 p-0.5 rounded-md',
  sm: 'w-7 h-7 p-1 rounded-lg',
  md: 'w-11 h-11 p-1.5 rounded-2xl',
  lg: 'w-14 h-14 p-2 rounded-2xl',
};

export function TeamCrest({ name, logo, size = 'md', className = '' }: TeamCrestProps) {
  const [errored, setErrored] = useState(false);
  const fallbackSrc = useMemo(() => buildClientFallbackShield(name), [name]);
  const src = !errored && logo ? logo : fallbackSrc;

  return (
    <div
      className={`relative shrink-0 bg-gradient-to-br from-white/[0.11] to-white/[0.03] border border-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.45)] flex items-center justify-center overflow-hidden ${SIZE_CLASSES[size]} ${className}`}
      title={name}
    >
      <img
        src={src}
        alt={name}
        loading="lazy"
        decoding="async"
        onError={() => setErrored(true)}
        className="w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
      />
    </div>
  );
}

interface LeagueBadgeProps {
  name: string;
  logo?: string | null;
  flag?: string;
  size?: 'xs' | 'sm' | 'md';
}

export function LeagueBadge({ name, logo, flag = '🏆', size = 'sm' }: LeagueBadgeProps) {
  const [errored, setErrored] = useState(false);

  if (!logo || errored) {
    const fallbackBox =
      size === 'xs'
        ? 'inline-flex items-center justify-center text-xs shrink-0'
        : size === 'sm'
        ? 'w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-sm shrink-0'
        : 'w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl shrink-0';
    return <span className={fallbackBox}>{flag}</span>;
  }

  const boxClass =
    size === 'xs'
      ? 'w-4 h-4 rounded-sm bg-white/95 p-[1px] inline-flex items-center justify-center shrink-0'
      : size === 'sm'
      ? 'w-7 h-7 rounded-lg bg-white/95 p-1 flex items-center justify-center shrink-0'
      : 'w-12 h-12 rounded-2xl bg-white/95 p-1.5 flex items-center justify-center shrink-0 shadow-md';

  return (
    <span className={boxClass} title={name}>
      <img
        src={logo}
        alt={name}
        loading="lazy"
        decoding="async"
        onError={() => setErrored(true)}
        className="w-full h-full object-contain"
      />
    </span>
  );
}
