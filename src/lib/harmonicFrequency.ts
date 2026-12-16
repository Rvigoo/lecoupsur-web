export type ResonancePresetId = 'schumann' | 'alpha' | 'smr';

export interface ResonancePreset {
  id: ResonancePresetId;
  label: string;
  hzLabel: string;
  carrierHz: number;
  modHz: number;
}

export const RESONANCE_PRESETS: Record<ResonancePresetId, ResonancePreset> = {
  schumann: {
    id: 'schumann',
    label: 'Terre · Schumann',
    hzLabel: '7,83 Hz',
    carrierHz: 136.1,
    modHz: 7.83,
  },
  alpha: {
    id: 'alpha',
    label: 'Alpha Focus',
    hzLabel: '10 Hz',
    carrierHz: 144.0,
    modHz: 10.0,
  },
  smr: {
    id: 'smr',
    label: 'SMR Clarté',
    hzLabel: '14 Hz',
    carrierHz: 164.0,
    modHz: 14.0,
  },
};

interface ActiveNodes {
  ctx: AudioContext;
  master: GainNode;
  oscLeft: OscillatorNode;
  oscRight: OscillatorNode;
  lfo: OscillatorNode;
}

/**
 * Moteur Web Audio léger générant une nappe harmonique douce modulée à 7,83 Hz
 * (résonance Terre/Schumann), 10 Hz (Alpha) ou 14 Hz (SMR), sans fichier externe.
 */
export class HarmonicAudioEngine {
  private nodes: ActiveNodes | null = null;

  isPlaying(): boolean {
    return this.nodes !== null;
  }

  start(presetId: ResonancePresetId = 'schumann'): void {
    if (typeof window === 'undefined') return;
    this.stopImmediate();

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const preset = RESONANCE_PRESETS[presetId];
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, now);
    filter.Q.setValueAtTime(0.7, now);

    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(0.84, now);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(preset.modHz, now);

    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0.16, now);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.032, now + 0.55);

    const oscLeft = ctx.createOscillator();
    oscLeft.type = 'sine';
    oscLeft.frequency.setValueAtTime(preset.carrierHz, now);

    const oscRight = ctx.createOscillator();
    oscRight.type = 'sine';
    oscRight.frequency.setValueAtTime(preset.carrierHz + preset.modHz * 0.1, now);

    lfo.connect(lfoDepth);
    lfoDepth.connect(modGain.gain);
    oscLeft.connect(modGain);
    oscRight.connect(modGain);
    modGain.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    oscLeft.start(now);
    oscRight.start(now);
    lfo.start(now);

    this.nodes = { ctx, master, oscLeft, oscRight, lfo };
  }

  stop(): void {
    if (!this.nodes) return;
    const active = this.nodes;
    this.nodes = null;
    try {
      const now = active.ctx.currentTime;
      active.master.gain.cancelScheduledValues(now);
      active.master.gain.setValueAtTime(Math.max(active.master.gain.value, 0.0001), now);
      active.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      window.setTimeout(() => {
        try {
          active.oscLeft.stop();
          active.oscRight.stop();
          active.lfo.stop();
          void active.ctx.close();
        } catch {
          // Ignore already closed context
        }
      }, 390);
    } catch {
      void active.ctx.close();
    }
  }

  private stopImmediate(): void {
    if (!this.nodes) return;
    const active = this.nodes;
    this.nodes = null;
    try {
      active.oscLeft.stop();
      active.oscRight.stop();
      active.lfo.stop();
      void active.ctx.close();
    } catch {
      // Ignore cleanup errors
    }
  }
}
