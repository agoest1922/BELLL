import { BELL_TYPES, BUILTIN_SOUNDS } from '../data/defaultData';
import {
  ActiveBellPlayback,
  BellTypeId,
  BuiltinSoundId,
  CustomAudioFile,
  SoundReference,
} from '../types/bell';
import { getCustomAudioBlob } from './storage';

export interface PlayBellOptions {
  bellType: BellTypeId;
  activityName: string;
  soundId: SoundReference;
  durationSec: number;
  repeatCount: number;
  mode: 'Otomatis' | 'Manual' | 'Tes';
  volumePercent: number;
  customAudios: CustomAudioFile[];
  onFinish?: (status: 'Berhasil' | 'Gagal' | 'Dihentikan', errorMsg?: string) => void;
}

class SchoolBellAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activePlayback: ActiveBellPlayback | null = null;
  private activeListeners = new Set<(playback: ActiveBellPlayback | null) => void>();
  private unlockListeners = new Set<(unlocked: boolean) => void>();
  private activeTimers: number[] = [];
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private activeOscNodes: AudioNode[] = [];
  private playbackToken = 0;
  private masterVolume = 0.85;
  private finishCallback: ((status: 'Berhasil' | 'Gagal' | 'Dihentikan', errorMsg?: string) => void) | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;
      this.masterGain.connect(this.ctx.destination);
      this.ctx.onstatechange = () => {
        this.notifyUnlock();
      };
    }
    return this.ctx;
  }

  public isAudioUnlocked(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  public async unlockAudio(): Promise<boolean> {
    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      // Play silent 1-sample buffer to satisfy strict browser autoplay policies
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      this.notifyUnlock();
      return ctx.state === 'running';
    } catch {
      this.notifyUnlock();
      return false;
    }
  }

  public setMasterVolume(percent: number): void {
    const clamped = Math.max(0, Math.min(100, percent)) / 100;
    this.masterVolume = clamped;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.02);
    }
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.volume = clamped;
    }
  }

  public subscribePlayback(cb: (playback: ActiveBellPlayback | null) => void): () => void {
    this.activeListeners.add(cb);
    cb(this.activePlayback);
    return () => this.activeListeners.delete(cb);
  }

  public subscribeUnlock(cb: (unlocked: boolean) => void): () => void {
    this.unlockListeners.add(cb);
    cb(this.isAudioUnlocked());
    return () => this.unlockListeners.delete(cb);
  }

  private notifyPlayback(): void {
    for (const cb of this.activeListeners) {
      cb(this.activePlayback);
    }
  }

  private notifyUnlock(): void {
    const unlocked = this.isAudioUnlocked();
    for (const cb of this.unlockListeners) {
      cb(unlocked);
    }
  }

  public getSoundDisplayName(soundId: SoundReference, customAudios: CustomAudioFile[]): string {
    if (soundId.startsWith('custom:')) {
      const id = soundId.slice(7);
      const found = customAudios.find((a) => a.id === id);
      return found ? `File Khusus: ${found.name}` : 'File Suara Khusus';
    }
    const preset = BUILTIN_SOUNDS.find((s) => s.id === soundId);
    return preset ? preset.name : 'Bel Sekolah Klasik';
  }

  public stop(reason: 'Dihentikan' | 'Berhasil' = 'Dihentikan'): void {
    this.playbackToken += 1;
    for (const t of this.activeTimers) {
      window.clearTimeout(t);
    }
    this.activeTimers = [];

    for (const node of this.activeOscNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // already stopped
      }
    }
    this.activeOscNodes = [];

    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeHtmlAudio = null;
    }

    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }

    const cb = this.finishCallback;
    this.finishCallback = null;
    if (this.activePlayback) {
      this.activePlayback = null;
      this.notifyPlayback();
      if (cb) cb(reason);
    }
  }

  public async playBell(options: PlayBellOptions): Promise<void> {
    this.stop('Dihentikan');
    const token = ++this.playbackToken;
    this.setMasterVolume(options.volumePercent);

    const bellMeta = BELL_TYPES.find((b) => b.id === options.bellType);
    const soundName = this.getSoundDisplayName(options.soundId, options.customAudios);
    const repeatTotal = Math.max(1, Math.min(10, options.repeatCount || 1));
    const maxDurationMs = Math.max(2, Math.min(120, options.durationSec || 8)) * 1000;

    this.finishCallback = options.onFinish ?? null;
    this.activePlayback = {
      bellType: options.bellType,
      activityName: options.activityName || bellMeta?.label || 'Bel Sekolah',
      soundName,
      mode: options.mode,
      startedAt: Date.now(),
      repeatCurrent: 1,
      repeatTotal,
    };
    this.notifyPlayback();

    // Hard duration ceiling timer
    const ceilingTimer = window.setTimeout(() => {
      if (this.playbackToken === token) {
        this.stop('Berhasil');
      }
    }, maxDurationMs);
    this.activeTimers.push(ceilingTimer);

    try {
      if (options.soundId.startsWith('custom:')) {
        const audioId = options.soundId.slice(7);
        const blob = await getCustomAudioBlob(audioId);
        if (!blob) {
          throw new Error('File audio custom tidak ditemukan di penyimpanan lokal.');
        }
        await this.playCustomBlobLoop(blob, repeatTotal, token);
      } else {
        const ctx = this.ensureContext();
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        if (ctx.state !== 'running') {
          throw new Error('Izin audio otomatis browser belum diaktifkan oleh operator.');
        }
        this.notifyUnlock();
        await this.playBuiltinLoop(options.soundId as BuiltinSoundId, repeatTotal, token);
      }

      if (this.playbackToken === token) {
        this.stop('Berhasil');
      }
    } catch (err) {
      if (this.playbackToken === token) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Pemutaran audio diblokir oleh kebijakan autoplay browser.';
        const cb = this.finishCallback;
        this.finishCallback = null;
        this.activePlayback = null;
        for (const t of this.activeTimers) window.clearTimeout(t);
        this.activeTimers = [];
        this.notifyPlayback();
        if (cb) cb('Gagal', msg);
        throw err;
      }
    }
  }

  private async playCustomBlobLoop(
    blob: Blob,
    repeatTotal: number,
    token: number
  ): Promise<void> {
    for (let rep = 1; rep <= repeatTotal; rep++) {
      if (this.playbackToken !== token) return;
      if (this.activePlayback) {
        this.activePlayback = { ...this.activePlayback, repeatCurrent: rep };
        this.notifyPlayback();
      }

      await new Promise<void>((resolve, reject) => {
        const url = URL.createObjectURL(blob);
        this.activeObjectUrl = url;
        const audio = new Audio(url);
        audio.volume = this.masterVolume;
        this.activeHtmlAudio = audio;

        const cleanup = () => {
          audio.onended = null;
          audio.onerror = null;
        };

        audio.onended = () => {
          cleanup();
          if (this.activeObjectUrl === url) {
            URL.revokeObjectURL(url);
            this.activeObjectUrl = null;
          }
          resolve();
        };

        audio.onerror = () => {
          cleanup();
          reject(new Error('Gagal memutar file MP3/WAV yang diunggah.'));
        };

        audio.play().catch((e) => {
          cleanup();
          reject(e);
        });
      });

      if (rep < repeatTotal && this.playbackToken === token) {
        await this.delay(450, token);
      }
    }
  }

  private async playBuiltinLoop(
    soundId: BuiltinSoundId,
    repeatTotal: number,
    token: number
  ): Promise<void> {
    for (let rep = 1; rep <= repeatTotal; rep++) {
      if (this.playbackToken !== token) return;
      if (this.activePlayback) {
        this.activePlayback = { ...this.activePlayback, repeatCurrent: rep };
        this.notifyPlayback();
      }
      const singleCycleMs = this.triggerSynthPattern(soundId);
      await this.delay(singleCycleMs, token);
      if (rep < repeatTotal && this.playbackToken === token) {
        await this.delay(450, token);
      }
    }
  }

  private delay(ms: number, token: number): Promise<void> {
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        if (this.playbackToken === token) resolve();
      }, ms);
      this.activeTimers.push(id);
    });
  }

  private playChimeNote(
    freq: number,
    startOffset: number,
    duration: number,
    gainPeak = 0.32,
    type: OscillatorType = 'sine'
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + startOffset;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = type;
    osc1.frequency.setValueAtTime(freq, now);

    // Subtle harmonic shimmer
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = this.ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(gain);
    osc2.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);

    this.activeOscNodes.push(osc1, osc2, gain, harmonicGain);
  }

  private triggerSynthPattern(soundId: BuiltinSoundId): number {
    switch (soundId) {
      case 'klasik': {
        // Westminster-inspired 4-note school chime (E4 - G#4 - F#4 - B3) -> E4
        const notes = [
          { f: 659.25, t: 0.0, d: 1.4 },
          { f: 830.61, t: 0.55, d: 1.4 },
          { f: 739.99, t: 1.1, d: 1.4 },
          { f: 493.88, t: 1.65, d: 2.2 },
        ];
        for (const n of notes) {
          this.playChimeNote(n.f, n.t, n.d, 0.35, 'sine');
        }
        return 3900;
      }
      case 'elektronik': {
        // Clean 3-tone modern school PA chime (C5 - E5 - G5)
        this.playChimeNote(523.25, 0.0, 0.9, 0.3, 'triangle');
        this.playChimeNote(659.25, 0.35, 0.9, 0.3, 'triangle');
        this.playChimeNote(783.99, 0.7, 1.5, 0.34, 'triangle');
        return 2300;
      }
      case 'lonceng': {
        // Classic metallic bronze school bell rapid strikes
        const strikes = [0, 0.16, 0.32, 0.48, 0.64, 0.8, 0.96, 1.12, 1.35];
        strikes.forEach((t, idx) => {
          const decay = idx === strikes.length - 1 ? 1.8 : 0.45;
          this.playChimeNote(1180, t, decay, 0.25, 'sine');
          this.playChimeNote(1760, t, decay * 0.8, 0.15, 'triangle');
        });
        return 3200;
      }
      case 'musik': {
        // Uplifting short school melody (C5 - D5 - E5 - G5 - E5 - C6)
        const melody = [
          { f: 523.25, t: 0.0, d: 0.55 },
          { f: 587.33, t: 0.28, d: 0.55 },
          { f: 659.25, t: 0.56, d: 0.6 },
          { f: 783.99, t: 0.88, d: 0.8 },
          { f: 659.25, t: 1.32, d: 0.6 },
          { f: 1046.5, t: 1.66, d: 1.8 },
        ];
        for (const n of melody) {
          this.playChimeNote(n.f, n.t, n.d, 0.28, 'sine');
        }
        return 3600;
      }
      case 'pengumuman': {
        // Crisp 2-tone Ding-Dong attention chime
        this.playChimeNote(880.0, 0.0, 1.0, 0.35, 'sine');
        this.playChimeNote(659.25, 0.45, 1.6, 0.38, 'sine');
        return 2100;
      }
    }
  }
}

export const bellAudioEngine = new SchoolBellAudioEngine();
