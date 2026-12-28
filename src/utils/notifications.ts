export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function sendBrowserNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    new Notification(title, {
      body,
      icon: './assets/icon-192.png',
      badge: './assets/icon-192.png',
      tag: 'totalbook-reminder',
    });
    return true;
  } catch {
    return false;
  }
}

export function playSoftChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.14); // E5
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
    setTimeout(() => ctx.close().catch(() => undefined), 800);
  } catch {
    // Ignore autoplay restriction errors
  }
}

export type AmbientKind = 'none' | 'rain' | 'brown' | 'hum';

export class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private source: AudioNode | null = null;

  start(kind: AmbientKind, volume = 0.22): void {
    this.stop();
    if (kind === 'none') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);

    if (kind === 'hum') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 174;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      osc.connect(filter);
      filter.connect(gain);
      osc.start();
      this.source = osc;
    } else {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        if (kind === 'brown') {
          output[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = output[i];
          output[i] *= 2.4;
        } else {
          // Soft rain noise
          output[i] = white * 0.45;
        }
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = kind === 'rain' ? 'bandpass' : 'lowpass';
      filter.frequency.value = kind === 'rain' ? 950 : 320;
      if (kind === 'rain') filter.Q.value = 0.6;

      noise.connect(filter);
      filter.connect(gain);
      noise.start();
      this.source = noise;
    }

    this.ctx = ctx;
    this.gain = gain;
  }

  setVolume(volume: number): void {
    if (this.gain) this.gain.gain.value = volume;
  }

  stop(): void {
    try {
      if (this.source && 'stop' in this.source) {
        (this.source as AudioScheduledSourceNode).stop();
      }
      if (this.ctx) {
        this.ctx.close().catch(() => undefined);
      }
    } catch {
      // Ignore
    }
    this.source = null;
    this.gain = null;
    this.ctx = null;
  }
}
