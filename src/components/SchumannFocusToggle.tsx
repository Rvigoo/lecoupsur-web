'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AudioLines, Volume2, VolumeX } from 'lucide-react';
import {
  HarmonicAudioEngine,
  RESONANCE_PRESETS,
  type ResonancePresetId,
} from '@/lib/harmonicFrequency';

const ORDER: ResonancePresetId[] = ['schumann', 'alpha', 'smr'];

/** Discreet opt-in Focus player tuned to 7.83 Hz Schumann resonance & Alpha/SMR clarity. */
export default function SchumannFocusToggle({ compact = false }: { compact?: boolean }) {
  const engineRef = useRef<HarmonicAudioEngine | null>(null);
  const [active, setActive] = useState(false);
  const [presetId, setPresetId] = useState<ResonancePresetId>('schumann');

  useEffect(() => {
    engineRef.current = new HarmonicAudioEngine();
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  const current = RESONANCE_PRESETS[presetId];

  const toggle = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (active) {
      engine.stop();
      setActive(false);
    } else {
      engine.start(presetId);
      setActive(true);
    }
  };

  const cyclePreset = () => {
    const next = ORDER[(ORDER.indexOf(presetId) + 1) % ORDER.length];
    setPresetId(next);
    if (active) {
      engineRef.current?.start(next);
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/25 bg-cyan-950/20 px-2.5 py-1 text-[11px] text-slate-300">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={active}
        title="Ambiance sonore douce sans fatigue (Terre 7,83 Hz · Alpha · SMR)"
        className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
      >
        {active ? (
          <Volume2 className="w-3.5 h-3.5 text-cyan-400 animate-schumann-breath" aria-hidden="true" />
        ) : (
          <VolumeX className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        )}
        <span>{active ? `Actif · ${current.hzLabel}` : compact ? '7,83 Hz' : 'Focus 7,83 Hz'}</span>
      </button>
      <span className="text-slate-600" aria-hidden="true">·</span>
      <button
        type="button"
        onClick={cyclePreset}
        title="Changer la bande de fréquence (Schumann 7,83 Hz / Alpha 10 Hz / SMR 14 Hz)"
        className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300/90 hover:text-cyan-200 transition-colors cursor-pointer"
      >
        <AudioLines className="w-3 h-3" aria-hidden="true" />
        <span>{current.label}</span>
      </button>
    </div>
  );
}
