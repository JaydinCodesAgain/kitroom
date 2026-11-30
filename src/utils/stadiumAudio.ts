/**
 * Synchronized Cinema Audio Engine for the "WEAR. THE. GAME." Finale.
 * Plays three distinct, escalating sound hits synced word-by-word:
 *  1. "WEAR." -> Deep stadium kick / sub-thud
 *  2. "THE."  -> Sharp metallic percussion snap + short rising tension swell
 *  3. "GAME." -> Massive studio trailer BOOM (/audio/boom-impact.mp3) + 42Hz sub-bass drop
 */
export class StadiumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private boomBuffer: AudioBuffer | null = null;
  private loadingPromise: Promise<void> | null = null;

  private async ensureContext(): Promise<AudioContext | null> {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.95;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Call during any user gesture (e.g. Unmute / Replay click) to unlock AudioContext
   * and preload boom-impact.mp3 ahead of the tagline finale.
   */
  async unlock(): Promise<void> {
    const ctx = await this.ensureContext();
    if (!ctx) return;
    if (this.boomBuffer) return;
    if (!this.loadingPromise) {
      this.loadingPromise = (async () => {
        try {
          const res = await fetch('/audio/boom-impact.mp3');
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          this.boomBuffer = await ctx.decodeAudioData(arr);
        } catch {
          /* fallback to synthesized boom */
        }
      })();
    }
    await this.loadingPromise;
  }

  /**
   * Triggers the exact sound effect for each word of "WEAR. THE. GAME."
   */
  async playWordHit(wordIndex: 1 | 2 | 3, muted = false): Promise<void> {
    if (muted) return;
    const ctx = await this.ensureContext();
    if (!ctx || !this.masterGain || ctx.state !== 'running') return;

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setValueAtTime(0.95, ctx.currentTime);

    const now = ctx.currentTime + 0.01;
    const dest = this.masterGain;

    if (wordIndex === 1) {
      // "WEAR." — Heavy deep stadium kick thud + subtle dark punch
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(125, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.28);

      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.85, now + 0.012);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(now);
      sub.stop(now + 0.6);

      // Short low-mid transient thwack
      const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.45, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      noise.start(now);

      this.activeNodes.push(sub, subGain, noise, filter, nGain);
      return;
    }

    if (wordIndex === 2) {
      // "THE." — Tighter crisp percussion hit + short 0.75s tension riser into "GAME."
      const punch = ctx.createOscillator();
      const punchGain = ctx.createGain();
      punch.type = 'triangle';
      punch.frequency.setValueAtTime(155, now);
      punch.frequency.exponentialRampToValueAtTime(44, now + 0.22);

      punchGain.gain.setValueAtTime(0.001, now);
      punchGain.gain.linearRampToValueAtTime(0.82, now + 0.01);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      punch.connect(punchGain);
      punchGain.connect(dest);
      punch.start(now);
      punch.stop(now + 0.5);

      // Metallic rim / breaker snap
      const snapBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.14), ctx.sampleRate);
      const sData = snapBuf.getChannelData(0);
      for (let i = 0; i < sData.length; i++) {
        sData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.022));
      }
      const snap = ctx.createBufferSource();
      snap.buffer = snapBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.Q.value = 1.4;
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.55, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      snap.connect(bp);
      bp.connect(sGain);
      sGain.connect(dest);
      snap.start(now);

      // Subtle rising tension swell leading straight into "GAME."
      const riser = ctx.createOscillator();
      const riserGain = ctx.createGain();
      riser.type = 'sawtooth';
      riser.frequency.setValueAtTime(62, now + 0.12);
      riser.frequency.exponentialRampToValueAtTime(148, now + 0.82);

      const riserFilter = ctx.createBiquadFilter();
      riserFilter.type = 'lowpass';
      riserFilter.frequency.setValueAtTime(240, now + 0.12);
      riserFilter.frequency.exponentialRampToValueAtTime(1200, now + 0.82);

      riserGain.gain.setValueAtTime(0.001, now + 0.12);
      riserGain.gain.linearRampToValueAtTime(0.18, now + 0.8);
      riserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.86);

      riser.connect(riserFilter);
      riserFilter.connect(riserGain);
      riserGain.connect(dest);
      riser.start(now + 0.12);
      riser.stop(now + 0.88);

      this.activeNodes.push(punch, punchGain, snap, bp, sGain, riser, riserFilter, riserGain);
      return;
    }

    // "GAME." — Massive studio trailer BOOM + deep 30Hz sub-drop
    if (!this.boomBuffer) {
      await this.unlock();
    }

    if (this.boomBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.boomBuffer;
      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.95, now);
      bGain.gain.exponentialRampToValueAtTime(0.005, now + 2.2);
      src.connect(bGain);
      bGain.connect(dest);
      src.start(now);
      this.activeNodes.push(src, bGain);
    }

    // Layered deep cinematic sub-bass drop for guaranteed chest-thump impact
    const subDrop = ctx.createOscillator();
    const subDropGain = ctx.createGain();
    subDrop.type = 'sine';
    subDrop.frequency.setValueAtTime(92, now);
    subDrop.frequency.exponentialRampToValueAtTime(28, now + 0.9);

    subDropGain.gain.setValueAtTime(0.001, now);
    subDropGain.gain.linearRampToValueAtTime(0.9, now + 0.015);
    subDropGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

    subDrop.connect(subDropGain);
    subDropGain.connect(dest);
    subDrop.start(now);
    subDrop.stop(now + 1.65);

    this.activeNodes.push(subDrop, subDropGain);
  }

  setMuted(muted: boolean) {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.95, this.ctx.currentTime + 0.06);
  }

  stop() {
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioBufferSourceNode).stop === 'function') {
          (node as AudioBufferSourceNode).stop();
        }
        node.disconnect();
      } catch {
        /* ignore already stopped */
      }
    }
    this.activeNodes = [];
  }
}

export const stadiumAudio = new StadiumAudioEngine();
