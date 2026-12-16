'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ChevronDown } from 'lucide-react';

/* ============================================================================
 * 1. CADRE FENÊTRE macOS SEQUOIA PRO STUDIO (<MacStudioWindow />)
 * ========================================================================== */
interface MacStudioWindowProps {
  title: string;
  subtitle?: string;
  badge?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function MacStudioWindow({
  title,
  subtitle,
  badge,
  headerRight,
  children,
  className = '',
}: MacStudioWindowProps) {
  return (
    <section
      className={`rounded-[22px] bg-[#0B0F17]/95 backdrop-blur-2xl border border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_28px_70px_rgba(0,0,0,0.72)] overflow-hidden ${className}`}
    >
      {/* Barre de titre macOS en aluminium brossé sombre */}
      <div className="px-4 sm:px-5 py-3 bg-gradient-to-b from-white/[0.065] to-white/[0.015] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Feux tricolores macOS authentiques */}
          <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]" />
            <span className="w-3 h-3 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]" />
            <span className="w-3 h-3 rounded-full bg-[#28C840] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-[15px] font-bold text-slate-100 tracking-tight truncate">
                {title}
              </h2>
              {badge ? (
                <span className="px-2 py-0.5 rounded-md bg-[#38BDF8]/15 border border-[#38BDF8]/35 text-[#38BDF8] text-[10.5px] font-semibold shrink-0">
                  {badge}
                </span>
              ) : null}
            </div>
            {subtitle ? (
              <p className="text-[11.5px] text-slate-400 truncate mt-0.5">{subtitle}</p>
            ) : null}
          </div>
        </div>

        {headerRight ? <div className="flex items-center gap-2 shrink-0">{headerRight}</div> : null}
      </div>

      <div className="p-4 sm:p-6">{children}</div>
    </section>
  );
}

/* ============================================================================
 * 2. CONTRÔLE SEGMENTÉ STYLE macOS (<MacSegmentedControl />)
 * ========================================================================== */
export interface MacSegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number | string;
}

export function MacSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
}: {
  options: Array<MacSegmentOption<T>>;
  value: T;
  onChange: (next: T) => void;
  size?: 'sm' | 'md';
}) {
  const layoutGroupId = useId();
  return (
    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[13px] bg-black/55 border border-white/[0.09] shadow-[inset_0_1px_3px_rgba(0,0,0,0.65)]">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`relative ${
              size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
            } rounded-[9px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {active ? (
              <motion.span
                layoutId={`mac-seg-${layoutGroupId}`}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-[9px] bg-[#252E40] shadow-[0_2px_8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)]"
              />
            ) : null}
            <span className="relative z-10">{opt.label}</span>
            {opt.count !== undefined ? (
              <span
                className={`relative z-10 px-1.5 py-0.2 rounded text-[10px] font-mono tabular-nums ${
                  active ? 'bg-[#38BDF8]/20 text-[#38BDF8]' : 'bg-white/[0.06] text-slate-400'
                }`}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 3. CADRE MIN / MAX TACTILE macOS AVEC ROUE / POPOVER DE CHIFFRES & DOUBLE RAIL
 * ========================================================================== */
interface MacMinMaxRangeProps {
  label: string;
  hint?: string;
  absMin?: number;
  absMax: number;
  minVal: number;
  maxVal: number;
  sweetMin?: number;
  sweetMax?: number;
  step?: number;
  unit?: string;
  compact?: boolean;
  onChange: (nextMin: number, nextMax: number) => void;
}

export function MacMinMaxRange({
  label,
  hint,
  absMin = 0,
  absMax,
  minVal,
  maxVal,
  sweetMin,
  sweetMax,
  step = 1,
  unit = '',
  compact = false,
  onChange,
}: MacMinMaxRangeProps) {
  const [openPicker, setOpenPicker] = useState<'min' | 'max' | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openPicker) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenPicker(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openPicker]);

  const safeSpan = Math.max(1, absMax - absMin);
  const clampedMin = Math.max(absMin, Math.min(absMax, minVal));
  const clampedMax = Math.max(clampedMin, Math.min(absMax, maxVal));

  const leftPct = ((clampedMin - absMin) / safeSpan) * 100;
  const rightPct = ((clampedMax - absMin) / safeSpan) * 100;

  const sweetLeftPct =
    sweetMin !== undefined ? Math.max(0, ((sweetMin - absMin) / safeSpan) * 100) : null;
  const sweetWidthPct =
    sweetMin !== undefined && sweetMax !== undefined
      ? Math.max(0, Math.min(100, ((sweetMax - sweetMin) / safeSpan) * 100))
      : null;

  // Générer la liste des valeurs choisissables dans le sélecteur tambour macOS
  const pickerValues: number[] = [];
  const pStep = safeSpan > 60 ? Math.max(step, 5) : step;
  for (let v = absMin; v <= absMax; v += pStep) {
    pickerValues.push(v);
  }
  if (pickerValues[pickerValues.length - 1] !== absMax) {
    pickerValues.push(absMax);
  }

  const adjustMin = (delta: number) => {
    const next = Math.max(absMin, Math.min(clampedMax, clampedMin + delta));
    onChange(next, clampedMax);
  };

  const adjustMax = (delta: number) => {
    const next = Math.max(clampedMin, Math.min(absMax, clampedMax + delta));
    onChange(clampedMin, next);
  };

  return (
    <div
      ref={containerRef}
      className={`relative rounded-[16px] bg-[#121824] border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ${
        compact ? 'p-2.5 space-y-2' : 'p-3.5 space-y-2.5'
      } tabular-nums`}
    >
      {/* En-tête du cadre Min / Max */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-100 truncate">{label}</div>
          {hint ? <div className="text-[10.5px] text-slate-400 truncate">{hint}</div> : null}
        </div>

        {sweetMin !== undefined && sweetMax !== undefined ? (
          <button
            type="button"
            onClick={() => onChange(sweetMin, sweetMax)}
            title="Appliquer la zone idéale"
            className="px-2 py-0.5 rounded-md bg-[#38BDF8]/12 hover:bg-[#38BDF8]/22 border border-[#38BDF8]/30 text-[#38BDF8] text-[10px] font-mono font-semibold shrink-0 cursor-pointer transition-colors"
          >
            Idéal {sweetMin}–{sweetMax}
          </button>
        ) : null}
      </div>

      {/* Contrôle macOS : Capsule Min + Double Curseur Liquide + Capsule Max */}
      <div className="flex items-center gap-2.5">
        {/* Capsule Min */}
        <div className="inline-flex items-center rounded-[10px] bg-black/50 border border-white/[0.11] p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => adjustMin(-step)}
            aria-label={`Diminuer ${label} minimum`}
            className="w-6 h-6 rounded-[7px] hover:bg-white/[0.09] text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setOpenPicker(openPicker === 'min' ? null : 'min')}
            className="px-2 h-6 rounded-[7px] hover:bg-white/[0.08] text-xs font-mono font-bold text-[#38BDF8] inline-flex items-center gap-0.5 cursor-pointer"
            title="Choisir la borne Min"
          >
            <span>
              {clampedMin}
              {unit}
            </span>
            <ChevronDown className="w-2.5 h-2.5 opacity-60" />
          </button>
          <button
            type="button"
            onClick={() => adjustMin(step)}
            aria-label={`Augmenter ${label} minimum`}
            className="w-6 h-6 rounded-[7px] hover:bg-white/[0.09] text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        {/* Rail Double Curseur macOS */}
        <div className="relative flex-1 h-6 flex items-center select-none">
          <div className="relative w-full h-2 rounded-full bg-black/65 border border-white/[0.08] overflow-hidden">
            {/* Zone idéale historique en filigrane */}
            {sweetLeftPct !== null && sweetWidthPct !== null ? (
              <div
                style={{ left: `${sweetLeftPct}%`, width: `${sweetWidthPct}%` }}
                className="absolute top-0 bottom-0 bg-[#38BDF8]/20"
              />
            ) : null}

            {/* Ruban actif Min → Max */}
            <div
              style={{
                left: `${leftPct}%`,
                width: `${Math.max(2, rightPct - leftPct)}%`,
              }}
              className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#38BDF8] to-[#64D2FF]"
            />
          </div>

          {/* Curseur Min */}
          <input
            type="range"
            min={absMin}
            max={absMax}
            step={step}
            value={clampedMin}
            aria-label={`${label} curseur minimum`}
            onChange={(e) => {
              const v = Math.min(clampedMax, Number(e.target.value));
              onChange(v, clampedMax);
            }}
            className="mac-dual-thumb absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none cursor-pointer"
          />

          {/* Curseur Max */}
          <input
            type="range"
            min={absMin}
            max={absMax}
            step={step}
            value={clampedMax}
            aria-label={`${label} curseur maximum`}
            onChange={(e) => {
              const v = Math.max(clampedMin, Number(e.target.value));
              onChange(clampedMin, v);
            }}
            className="mac-dual-thumb absolute inset-0 w-full h-full appearance-none bg-transparent pointer-events-none cursor-pointer"
          />
        </div>

        {/* Capsule Max */}
        <div className="inline-flex items-center rounded-[10px] bg-black/50 border border-white/[0.11] p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => adjustMax(-step)}
            aria-label={`Diminuer ${label} maximum`}
            className="w-6 h-6 rounded-[7px] hover:bg-white/[0.09] text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setOpenPicker(openPicker === 'max' ? null : 'max')}
            className="px-2 h-6 rounded-[7px] hover:bg-white/[0.08] text-xs font-mono font-bold text-[#64D2FF] inline-flex items-center gap-0.5 cursor-pointer"
            title="Choisir la borne Max"
          >
            <span>
              {clampedMax}
              {unit}
            </span>
            <ChevronDown className="w-2.5 h-2.5 opacity-60" />
          </button>
          <button
            type="button"
            onClick={() => adjustMax(step)}
            aria-label={`Augmenter ${label} maximum`}
            className="w-6 h-6 rounded-[7px] hover:bg-white/[0.09] text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Popover macOS de sélection directe de chiffre (style tambour / touches Mac) */}
      <AnimatePresence initial={false}>
        {openPicker ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="z-30 mt-1 p-2.5 rounded-[14px] bg-[#182030]/98 backdrop-blur-xl border border-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.85)] space-y-2"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-300 px-1">
              <span>
                Choisir la borne{' '}
                <strong className={openPicker === 'min' ? 'text-[#38BDF8]' : 'text-[#64D2FF]'}>
                  {openPicker === 'min' ? 'Minimum' : 'Maximum'}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setOpenPicker(null)}
                className="text-[10.5px] text-slate-400 hover:text-white cursor-pointer"
              >
                Fermer
              </button>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-8 gap-1 max-h-36 overflow-y-auto pr-0.5">
              {pickerValues.map((val) => {
                const disabled =
                  openPicker === 'min' ? val > clampedMax : val < clampedMin;
                const isSelected =
                  openPicker === 'min' ? val === clampedMin : val === clampedMax;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (openPicker === 'min') onChange(val, clampedMax);
                      else onChange(clampedMin, val);
                      setOpenPicker(null);
                    }}
                    className={`py-1.5 rounded-[8px] text-xs font-mono font-bold transition-all cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed ${
                      isSelected
                        ? openPicker === 'min'
                          ? 'bg-[#38BDF8] text-slate-950 shadow-md'
                          : 'bg-[#64D2FF] text-slate-950 shadow-md'
                        : 'bg-white/[0.05] hover:bg-white/[0.13] text-slate-200'
                    }`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
