/**
 * Loud Broadcast-Mastered Sonic Stinger Engine ("EA Sports / Matchday Broadcast" Vibe).
 * Runs all layers through a tube-warmth soft-clipper + broadcast DynamicsCompressor
 * so every hit punches loud and clear on both desktop and mobile phone speakers:
 *  - Hit 1 ("WEAR."): Stereo air-whoosh -> deep kick slam + arena brass power-fifth stab + metallic transient
 *  - Hit 2 ("THE."):  Sharper whip-whoosh -> stepped-up brass stab + tension jet-riser into Hit 3
 *  - Hit 3 ("GAME."): Full EA-style triumphant arena brass chord stinger + studio boom-impact.mp3 + 32Hz sub-drop
 */
export class StadiumAudioEngine {
  private ctx: AudioContext | null = null;
  private busInput: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private boomBuffer: AudioBuffer | null = null;
  private loadingPromise: Promise<void> | null = null;

  private createSaturationCurve(amount = 24): Float32Array<ArrayBuffer> {
    const samples = 44100;
    const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  private async ensureContext(): Promise<AudioContext | null> {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Broadcast Maximizer Chain: Input -> Warm Saturator -> Heavy Compressor -> Master Output
      this.busInput = this.ctx.createGain();
      this.busInput.gain.value = 1.35;

      const saturator = this.ctx.createWaveShaper();
      saturator.curve = this.createSaturationCurve(18);
      saturator.oversample = '2x';

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      compressor.knee.setValueAtTime(6, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(10, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.16, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.45;

      this.busInput.connect(saturator);
      saturator.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Call during any user gesture to unlock AudioContext and preload boom-impact.mp3.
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

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * durationSec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  /**
   * Plays a punchy broadcast brass/synth chord stab (audible and huge even on phone speakers).
   */
  private playBrassStab(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    startTime: number,
    duration: number,
    volume: number,
    brightPeakHz: number
  ) {
    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.Q.value = 2.2;
    chordFilter.frequency.setValueAtTime(brightPeakHz, startTime);
    chordFilter.frequency.exponentialRampToValueAtTime(520, startTime + duration * 0.85);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.001, startTime);
    chordGain.gain.linearRampToValueAtTime(volume, startTime + 0.014);
    chordGain.gain.setValueAtTime(volume * 0.88, startTime + Math.min(0.14, duration * 0.3));
    chordGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    chordFilter.connect(chordGain);
    chordGain.connect(dest);
    this.activeNodes.push(chordFilter, chordGain);

    freqs.forEach((freq) => {
      // Pair detuned sawtooth oscillators for massive wide stadium-horn thickness
      [-7, 7].forEach((detuneCents) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, startTime);
        osc.detune.setValueAtTime(detuneCents, startTime);
        osc.connect(chordFilter);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.04);
        this.activeNodes.push(osc);
      });
    });
  }

  /**
   * Fast EA-Sports-style swooshing whoosh + metallic impact transient.
   */
  private playImpactWhoosh(
    ctx: AudioContext,
    dest: AudioNode,
    hitTime: number,
    sweepStartHz: number,
    sweepEndHz: number,
    level: number
  ) {
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.35);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(sweepStartHz, hitTime);
    bp.frequency.exponentialRampToValueAtTime(sweepEndHz, hitTime + 0.14);
    bp.frequency.exponentialRampToValueAtTime(420, hitTime + 0.32);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, hitTime);
    g.gain.linearRampToValueAtTime(level, hitTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, hitTime + 0.32);

    noise.connect(bp);
    bp.connect(g);
    g.connect(dest);
    noise.start(hitTime);
    this.activeNodes.push(noise, bp, g);
  }

  /**
   * Triggers loud, escalating EA-Sports-style sound hits synced to "WEAR.", "THE.", "GAME."
   */
  async playWordHit(wordIndex: 1 | 2 | 3, muted = false): Promise<void> {
    if (muted) return;
    const ctx = await this.ensureContext();
    if (!ctx || !this.busInput || !this.masterGain || ctx.state !== 'running') return;

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setValueAtTime(1.45, ctx.currentTime);

    const now = ctx.currentTime + 0.008;
    const dest = this.busInput;

    if (wordIndex === 1) {
      // "WEAR." — Thunderous Stadium Slam + D-Power Brass Stab
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(160, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.32);

      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(1.0, now + 0.008);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      sub.connect(subGain);
      subGain.connect(dest);
      sub.start(now);
      sub.stop(now + 0.7);
      this.activeNodes.push(sub, subGain);

      // Bold stadium brass fifth (D2, A2, D3)
      this.playBrassStab(ctx, dest, [73.42, 110.0, 146.83], now, 0.58, 0.42, 2600);
      // Punchy swoosh-snap transient
      this.playImpactWhoosh(ctx, dest, now, 320, 2600, 0.72);
      return;
    }

    if (wordIndex === 2) {
      // "THE." — Higher, Sharper EA-Style Hit + Rising Jet Swell straight into "GAME."
      const punch = ctx.createOscillator();
      const punchGain = ctx.createGain();
      punch.type = 'sine';
      punch.frequency.setValueAtTime(195, now);
      punch.frequency.exponentialRampToValueAtTime(46, now + 0.28);

      punchGain.gain.setValueAtTime(0.001, now);
      punchGain.gain.linearRampToValueAtTime(1.0, now + 0.008);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      punch.connect(punchGain);
      punchGain.connect(dest);
      punch.start(now);
      punch.stop(now + 0.62);
      this.activeNodes.push(punch, punchGain);

      // Stepped-up tension brass fifth (F2, C3, F3)
      this.playBrassStab(ctx, dest, [87.31, 130.81, 174.61], now, 0.62, 0.48, 3400);
      this.playImpactWhoosh(ctx, dest, now, 480, 3800, 0.82);

      // Dramatic rising turbine/synth swell building straight into "GAME." (+1.1s later)
      const riserOsc = ctx.createOscillator();
      const riserOsc2 = ctx.createOscillator();
      const riserFilter = ctx.createBiquadFilter();
      const riserGain = ctx.createGain();

      riserOsc.type = 'sawtooth';
      riserOsc.frequency.setValueAtTime(87.31, now + 0.22);
      riserOsc.frequency.exponentialRampToValueAtTime(220.0, now + 1.12);

      riserOsc2.type = 'sawtooth';
      riserOsc2.frequency.setValueAtTime(130.81, now + 0.22);
      riserOsc2.frequency.exponentialRampToValueAtTime(293.66, now + 1.12);

      riserFilter.type = 'lowpass';
      riserFilter.frequency.setValueAtTime(280, now + 0.22);
      riserFilter.frequency.exponentialRampToValueAtTime(3200, now + 1.12);

      riserGain.gain.setValueAtTime(0.001, now + 0.22);
      riserGain.gain.linearRampToValueAtTime(0.36, now + 1.08);
      riserGain.gain.exponentialRampToValueAtTime(0.001, now + 1.16);

      riserOsc.connect(riserFilter);
      riserOsc2.connect(riserFilter);
      riserFilter.connect(riserGain);
      riserGain.connect(dest);
      riserOsc.start(now + 0.22);
      riserOsc2.start(now + 0.22);
      riserOsc.stop(now + 1.18);
      riserOsc2.stop(now + 1.18);

      this.activeNodes.push(riserOsc, riserOsc2, riserFilter, riserGain);
      return;
    }

    // "GAME." — FULL EA SPORTS / STADIUM ANTHEM FINALE BOOM!!
    if (!this.boomBuffer) {
      await this.unlock();
    }

    // 1. Real Studio Trailer BOOM MP3 boosted loud through the maximizer
    if (this.boomBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.boomBuffer;
      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(1.25, now);
      bGain.gain.exponentialRampToValueAtTime(0.005, now + 2.5);
      src.connect(bGain);
      bGain.connect(dest);
      src.start(now);
      this.activeNodes.push(src, bGain);
    }

    // 2. Massive Chest-Rattling Sub-Bass Drop (115Hz -> 30Hz)
    const subDrop = ctx.createOscillator();
    const subDropGain = ctx.createGain();
    subDrop.type = 'sine';
    subDrop.frequency.setValueAtTime(115, now);
    subDrop.frequency.exponentialRampToValueAtTime(30, now + 1.1);

    subDropGain.gain.setValueAtTime(0.001, now);
    subDropGain.gain.linearRampToValueAtTime(1.15, now + 0.01);
    subDropGain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);

    subDrop.connect(subDropGain);
    subDropGain.connect(dest);
    subDrop.start(now);
    subDrop.stop(now + 2.2);
    this.activeNodes.push(subDrop, subDropGain);

    // 3. Triumphant Wide-Stereo Arena Power Brass Chord (D2, A2, D3, F#3, A3, D4) — iconic sports-game sting!
    this.playBrassStab(
      ctx,
      dest,
      [73.42, 110.0, 146.83, 185.0, 220.0, 293.66],
      now,
      2.25,
      0.56,
      5200
    );

    // 4. Loud Stadium Cymbal / High-Air Impact Shimmer Tail
    const shimmer = ctx.createBufferSource();
    shimmer.buffer = this.createNoiseBuffer(ctx, 1.8);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2400, now);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.75, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);

    shimmer.connect(hp);
    hp.connect(sGain);
    sGain.connect(dest);
    shimmer.start(now);
    this.activeNodes.push(shimmer, hp, sGain);
  }

  setMuted(muted: boolean) {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 1.45, this.ctx.currentTime + 0.05);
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
