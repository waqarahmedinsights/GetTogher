import { AudioPresetKey } from '../data/languagesAndMedia';

// Pure Web Audio API warm celebratory melody engine supporting distinct track presets
// Zero external audio URLs — guaranteed to play reliably across all browsers after user interaction.

const TRACK_PRESETS: Record<
  AudioPresetKey,
  { notes: number[]; drone: [number, number]; tempoMs: number; wave: OscillatorType }
> = {
  qawwali: {
    notes: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 493.88, 440.0],
    drone: [146.83, 220.0],
    tempoMs: 720,
    wave: 'triangle',
  },
  shehnai: {
    notes: [329.63, 369.99, 440.0, 493.88, 554.37, 659.25, 554.37, 440.0],
    drone: [164.81, 246.94],
    tempoMs: 780,
    wave: 'triangle',
  },
  aisleStrings: {
    notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66],
    drone: [130.81, 196.0],
    tempoMs: 920,
    wave: 'sine',
  },
  bhangraDhol: {
    notes: [293.66, 349.23, 392.0, 440.0, 523.25, 440.0, 392.0, 349.23],
    drone: [146.83, 220.0],
    tempoMs: 460,
    wave: 'triangle',
  },
  eidOud: {
    notes: [293.66, 311.13, 392.0, 440.0, 466.16, 587.33, 466.16, 392.0],
    drone: [146.83, 220.0],
    tempoMs: 760,
    wave: 'sine',
  },
  corporateKeynote: {
    notes: [261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63],
    drone: [130.81, 196.0],
    tempoMs: 840,
    wave: 'sine',
  },
  sufiHarp: {
    notes: [293.66, 329.63, 369.99, 440.0, 587.33, 659.25, 587.33, 440.0],
    drone: [146.83, 220.0],
    tempoMs: 850,
    wave: 'triangle',
  },
  jazzGala: {
    notes: [261.63, 311.13, 392.0, 466.16, 523.25, 466.16, 392.0, 349.23],
    drone: [130.81, 196.0],
    tempoMs: 800,
    wave: 'sine',
  },
};

class CelebrationAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private isPlaying = false;
  private currentPreset: AudioPresetKey = 'sufiHarp';
  private step = 0;

  private playNote(freq: number, duration: number, volume: number, type: OscillatorType) {
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'triangle' ? 1400 : 950, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(volume, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public start(presetKey: AudioPresetKey = 'sufiHarp'): boolean {
    if (this.isPlaying && this.currentPreset === presetKey) return true;
    if (this.isPlaying) {
      this.stop();
    }

    this.currentPreset = presetKey;
    const preset = TRACK_PRESETS[presetKey] ?? TRACK_PRESETS.sufiHarp;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    this.isPlaying = true;
    this.step = 0;

    this.playNote(preset.drone[0], 3.0, 0.14, 'sine');
    this.playNote(preset.drone[1], 3.0, 0.1, 'sine');
    this.playNote(preset.notes[0], 2.0, 0.22, preset.wave);

    this.intervalId = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.step = (this.step + 1) % preset.notes.length;
      const note = preset.notes[this.step];
      this.playNote(note, 1.9, 0.2, preset.wave);

      if (this.step % 4 === 0) {
        this.playNote(preset.drone[0], 3.2, 0.12, 'sine');
        this.playNote(preset.drone[1], 3.2, 0.09, 'sine');
      }
    }, preset.tempoMs);

    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }
}

export const celebrationAudio = new CelebrationAudioEngine();
