import type { MusicTrackId } from '../types/game';

/**
 * Original Web Audio Synthesizer for Everfrost.
 * Generates cozy music-box / celesta / lofi / chip loops and SFX with zero copyrighted files.
 */

interface TrackPattern {
  bpm: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  melody: (number | null)[];
  bass: (number | null)[];
  gain: number;
}

const TRACKS: Record<MusicTrackId, TrackPattern> = {
  everfrost_title: {
    bpm: 112,
    wave: 'triangle',
    bassWave: 'sine',
    melody: [523.25, null, 659.25, 783.99, 659.25, null, 587.33, 523.25, 698.46, null, 587.33, 523.25, 493.88, null, 523.25, null],
    bass: [261.63, null, null, null, 220, null, null, null, 174.61, null, null, null, 196, null, null, null],
    gain: 0.12,
  },
  cozy_room: {
    bpm: 98,
    wave: 'sine',
    bassWave: 'triangle',
    melody: [392, 440, 523.25, null, 493.88, null, 440, null, 349.23, 392, 440, null, 392, null, null, null],
    bass: [196, null, null, null, 174.61, null, null, null, 146.83, null, null, null, 196, null, null, null],
    gain: 0.13,
  },
  late_night_lofi: {
    bpm: 84,
    wave: 'sine',
    bassWave: 'sine',
    melody: [329.63, null, 392, 440, null, 392, 329.63, null, 293.66, null, 329.63, 392, null, 329.63, null, null],
    bass: [164.81, null, null, null, 146.83, null, null, null, 130.81, null, null, null, 146.83, null, null, null],
    gain: 0.14,
  },
  station_snow: {
    bpm: 102,
    wave: 'triangle',
    bassWave: 'sine',
    melody: [587.33, null, 523.25, 440, null, 523.25, 587.33, 659.25, 523.25, null, 440, null, 392, null, null, null],
    bass: [220, null, null, null, 174.61, null, null, null, 196, null, null, null, 130.81, null, null, null],
    gain: 0.11,
  },
  christmas_market: {
    bpm: 126,
    wave: 'triangle',
    bassWave: 'triangle',
    melody: [523.25, 587.33, 659.25, null, 783.99, 659.25, 587.33, null, 698.46, 659.25, 587.33, 523.25, 493.88, 523.25, null, null],
    bass: [261.63, null, 196, null, 220, null, 196, null, 174.61, null, 196, null, 261.63, null, null, null],
    gain: 0.1,
  },
  arcade_chip: {
    bpm: 138,
    wave: 'square',
    bassWave: 'triangle',
    melody: [392, 493.88, 587.33, 783.99, 587.33, 493.88, 659.25, null, 523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 523.25, null],
    bass: [196, null, 196, null, 146.83, null, 146.83, null, 164.81, null, 164.81, null, 196, null, 196, null],
    gain: 0.055,
  },
  highway_breeze: {
    bpm: 118,
    wave: 'triangle',
    bassWave: 'sawtooth',
    melody: [440, null, 523.25, 659.25, 587.33, null, 523.25, null, 440, 392, 440, 523.25, 392, null, null, null],
    bass: [110, null, 110, null, 130.81, null, 130.81, null, 98, null, 98, null, 110, null, null, null],
    gain: 0.085,
  },
  fireplace_hymn: {
    bpm: 88,
    wave: 'sine',
    bassWave: 'sine',
    melody: [392, null, 493.88, null, 523.25, 493.88, 440, null, 392, null, 329.63, null, 392, null, null, null],
    bass: [196, null, null, null, 164.81, null, null, null, 130.81, null, null, null, 196, null, null, null],
    gain: 0.13,
  },
  memory_waltz: {
    bpm: 108,
    wave: 'triangle',
    bassWave: 'sine',
    melody: [440, 523.25, 659.25, 587.33, 523.25, 493.88, 440, null, 392, 493.88, 587.33, 523.25, 440, null, null, null],
    bass: [220, null, null, 196, null, null, 174.61, null, null, 196, null, null, 220, null, null, null],
    gain: 0.11,
  },
  wish_garden: {
    bpm: 96,
    wave: 'sine',
    bassWave: 'triangle',
    melody: [523.25, null, 659.25, 783.99, 880, null, 783.99, 659.25, 698.46, null, 659.25, 587.33, 523.25, null, 659.25, null],
    bass: [261.63, null, null, null, 220, null, null, null, 174.61, null, null, null, 196, null, null, null],
    gain: 0.125,
  },
};

class EverfrostAudio {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private trackId: MusicTrackId = 'everfrost_title';
  private musicVolume = 0.45;
  private sfxVolume = 0.6;
  private muted = false;
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
    if (!this.isPlaying) {
      this.startMusic(this.trackId);
    }
  }

  public setSettings(musicVolume: number, sfxVolume: number, muted: boolean): void {
    this.musicVolume = musicVolume;
    this.sfxVolume = sfxVolume;
    this.muted = muted;
  }

  public startMusic(trackId: MusicTrackId): void {
    if (this.trackId === trackId && this.isPlaying && this.timer !== null) return;
    this.trackId = trackId;
    this.stopMusic();
    const pattern = TRACKS[trackId] ?? TRACKS.everfrost_title;
    this.step = 0;
    this.isPlaying = true;

    const beatMs = Math.round((60 / pattern.bpm) * 500); // eighth-note feel
    this.timer = window.setInterval(() => {
      if (this.muted || this.musicVolume <= 0.01) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.step % pattern.melody.length;
      const note = pattern.melody[idx];
      const bassNote = pattern.bass[idx];
      const now = ctx.currentTime;

      if (note) {
        this.playTone(ctx, note, pattern.wave, now, 0.36, pattern.gain * this.musicVolume);
      }
      if (bassNote) {
        this.playTone(ctx, bassNote, pattern.bassWave, now, 0.72, pattern.gain * 0.55 * this.musicVolume);
      }
      this.step++;
    }, beatMs);
  }

  public stopMusic(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isPlaying = false;
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    wave: OscillatorType,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.04);
    } catch {
      // ignore audio glitch
    }
  }

  public playSequence(notes: number[], intervalMs = 210): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    notes.forEach((n, i) => {
      this.playTone(ctx, n, 'triangle', ctx.currentTime + (i * intervalMs) / 1000, 0.25, 0.14 * this.sfxVolume);
    });
  }

  public playSfx(
    kind:
      | 'click'
      | 'coin'
      | 'ping'
      | 'achievement'
      | 'step'
      | 'door'
      | 'shutter'
      | 'firework'
      | 'type'
      | 'gift'
      | 'secret'
      | 'wrong'
  ): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const v = this.sfxVolume;

    switch (kind) {
      case 'click':
        this.playTone(ctx, 540, 'triangle', now, 0.06, 0.08 * v);
        break;
      case 'type':
        this.playTone(ctx, 780 + Math.random() * 140, 'sine', now, 0.03, 0.025 * v);
        break;
      case 'step':
        this.playTone(ctx, 180 + Math.random() * 45, 'triangle', now, 0.05, 0.035 * v);
        break;
      case 'coin':
        this.playTone(ctx, 784, 'sine', now, 0.1, 0.11 * v);
        this.playTone(ctx, 1046.5, 'sine', now + 0.08, 0.18, 0.11 * v);
        break;
      case 'ping':
        this.playTone(ctx, 659.25, 'sine', now, 0.12, 0.12 * v);
        this.playTone(ctx, 880, 'sine', now + 0.1, 0.22, 0.12 * v);
        break;
      case 'achievement':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this.playTone(ctx, f, 'triangle', now + i * 0.09, 0.28, 0.12 * v);
        });
        break;
      case 'door':
        this.playTone(ctx, 260, 'triangle', now, 0.09, 0.08 * v);
        this.playTone(ctx, 340, 'triangle', now + 0.07, 0.12, 0.07 * v);
        break;
      case 'shutter':
        this.playTone(ctx, 900, 'square', now, 0.035, 0.06 * v);
        this.playTone(ctx, 420, 'triangle', now + 0.04, 0.08, 0.07 * v);
        break;
      case 'gift':
        [440, 554.37, 659.25, 880].forEach((f, i) => {
          this.playTone(ctx, f, 'sine', now + i * 0.07, 0.24, 0.11 * v);
        });
        break;
      case 'secret':
        [330, 392, 493.88, 587.33, 783.99].forEach((f, i) => {
          this.playTone(ctx, f, 'triangle', now + i * 0.1, 0.35, 0.12 * v);
        });
        break;
      case 'firework':
        this.playTone(ctx, 220, 'sawtooth', now, 0.16, 0.05 * v);
        this.playTone(ctx, 640, 'triangle', now + 0.12, 0.28, 0.07 * v);
        this.playTone(ctx, 920, 'sine', now + 0.18, 0.32, 0.06 * v);
        break;
      case 'wrong':
        this.playTone(ctx, 240, 'sawtooth', now, 0.12, 0.06 * v);
        this.playTone(ctx, 195, 'sawtooth', now + 0.1, 0.18, 0.05 * v);
        break;
    }
  }
}

export const audioEngine = new EverfrostAudio();
