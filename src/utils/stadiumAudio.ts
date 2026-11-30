/**
 * Synchronized 10-Second Stadium Walkout Audio Engine.
 * Mixes real broadcast MP3 recordings (tunnel reverb, roaring stadium crowd,
 * tension riser, big cinematic BOOM impact) with Web Audio dynamic acoustics:
 *  - Low-pass filter sweeps from 320 Hz (muffled inside concrete tunnel) to 9.5 kHz
 *    (exploding open onto the pitch at 2.2s)
 *  - Echoing tunnel footsteps (0.4s - 2.1s)
 *  - Four heavy metal-halide stadium floodlight breaker CLACKS + 100 Hz hum (4.65s - 6.75s)
 */
export class StadiumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private buffers = new Map<string, AudioBuffer>();
  private stopped = false;

  private async ensureContext(): Promise<AudioContext | null> {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  private async loadBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(url);
    if (cached) return cached;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      this.buffers.set(url, decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  private scheduleFootstep(ctx: AudioContext, dest: AudioNode, atTime: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, atTime);
    osc.frequency.exponentialRampToValueAtTime(38, atTime + 0.12);

    gain.gain.setValueAtTime(0.0001, atTime);
    gain.gain.linearRampToValueAtTime(0.28, atTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, atTime + 0.19);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(atTime);
    osc.stop(atTime + 0.22);
    this.activeNodes.push(osc, gain);
  }

  /**
   * Synthesizes the unmistakable heavy electrical breaker CLACK + metal-halide hum
   * when a massive stadium floodlight tower ignites.
   */
  private scheduleFloodlightBreaker(ctx: AudioContext, dest: AudioNode, atTime: number, bankIndex: number) {
    // 1. Sharp metallic breaker transient (short filtered noise burst)
    const bufLen = Math.floor(ctx.sampleRate * 0.14);
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.025));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(900 + bankIndex * 180, atTime);
    band.Q.value = 1.6;

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.55, atTime);
    clickGain.gain.exponentialRampToValueAtTime(0.001, atTime + 0.13);

    noise.connect(band);
    band.connect(clickGain);
    clickGain.connect(dest);
    noise.start(atTime);
    this.activeNodes.push(noise, band, clickGain);

    // 2. Low-end transformer thump + warm 100Hz electrical power hum
    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.type = 'triangle';
    hum.frequency.setValueAtTime(98 + bankIndex * 6, atTime);
    hum.frequency.exponentialRampToValueAtTime(56, atTime + 0.55);

    humGain.gain.setValueAtTime(0.001, atTime);
    humGain.gain.linearRampToValueAtTime(0.22, atTime + 0.03);
    humGain.gain.exponentialRampToValueAtTime(0.001, atTime + 0.65);

    hum.connect(humGain);
    humGain.connect(dest);
    hum.start(atTime);
    hum.stop(atTime + 0.7);
    this.activeNodes.push(hum, humGain);
  }

  async playSequence(muted = false): Promise<void> {
    this.stop();
    this.stopped = false;

    const ctx = await this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setValueAtTime(muted ? 0 : 0.92, ctx.currentTime);

    // Load all 5 real MP3 buffers in parallel
    const [crowdBuf, roarBuf, tunnelBuf, riserBuf, boomBuf] = await Promise.all([
      this.loadBuffer(ctx, '/audio/stadium-crowd.mp3'),
      this.loadBuffer(ctx, '/audio/stadium-roar.mp3'),
      this.loadBuffer(ctx, '/audio/tunnel-reverb.mp3'),
      this.loadBuffer(ctx, '/audio/trailer-riser.mp3'),
      this.loadBuffer(ctx, '/audio/boom-impact.mp3'),
    ]);

    if (this.stopped) return;

    const t0 = ctx.currentTime + 0.04;
    const dest = this.masterGain;

    // 1. Tunnel reverb atmosphere right at 0.0s
    if (tunnelBuf) {
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = tunnelBuf;
      g.gain.setValueAtTime(0.55, t0);
      g.gain.exponentialRampToValueAtTime(0.01, t0 + 3.2);
      src.connect(g);
      g.connect(dest);
      src.start(t0);
      this.activeNodes.push(src, g);
    }

    // 2. Concrete tunnel footsteps (0.35s, 0.95s, 1.55s, 2.1s)
    [0.35, 0.95, 1.55, 2.1].forEach((offset) => this.scheduleFootstep(ctx, dest, t0 + offset));

    // 3. Real Stadium Crowd bed with muffled-tunnel -> open-stadium low-pass sweep!
    if (crowdBuf) {
      const src = ctx.createBufferSource();
      src.buffer = crowdBuf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(310, t0); // Muffled behind concrete tunnel walls
      filter.frequency.exponentialRampToValueAtTime(360, t0 + 2.1);
      filter.frequency.exponentialRampToValueAtTime(9200, t0 + 4.3); // Opens up onto the pitch!

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.01, t0);
      g.gain.linearRampToValueAtTime(0.24, t0 + 1.5);
      g.gain.linearRampToValueAtTime(0.62, t0 + 4.6);
      g.gain.linearRampToValueAtTime(0.75, t0 + 8.6);
      g.gain.linearRampToValueAtTime(0.001, t0 + 10.6);

      src.connect(filter);
      filter.connect(g);
      g.connect(dest);
      src.start(t0);
      src.stop(t0 + 10.7);
      this.activeNodes.push(src, filter, g);
    }

    // 4. Four Heavy Stadium Floodlight Tower Breaker Ignitions (4.65s, 5.35s, 6.05s, 6.75s)
    [4.65, 5.35, 6.05, 6.75].forEach((sec, idx) =>
      this.scheduleFloodlightBreaker(ctx, dest, t0 + sec, idx)
    );

    // 5. Tension Riser (7.1s -> 8.6s)
    if (riserBuf) {
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = riserBuf;
      g.gain.setValueAtTime(0.01, t0 + 7.0);
      g.gain.linearRampToValueAtTime(0.72, t0 + 8.55);
      g.gain.exponentialRampToValueAtTime(0.01, t0 + 8.95);
      src.connect(g);
      g.connect(dest);
      src.start(t0 + 7.0);
      this.activeNodes.push(src, g);
    }

    // 6. BOOOOOOOM! Big Cinematic Sub-Impact + Peak Stadium Roar at 8.6s!
    if (boomBuf) {
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = boomBuf;
      g.gain.setValueAtTime(0.95, t0 + 8.55);
      g.gain.exponentialRampToValueAtTime(0.005, t0 + 10.6);
      src.connect(g);
      g.connect(dest);
      src.start(t0 + 8.55);
      this.activeNodes.push(src, g);
    }

    if (roarBuf) {
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = roarBuf;
      g.gain.setValueAtTime(0.01, t0 + 8.45);
      g.gain.linearRampToValueAtTime(0.78, t0 + 8.8);
      g.gain.exponentialRampToValueAtTime(0.005, t0 + 10.6);
      src.connect(g);
      g.connect(dest);
      src.start(t0 + 8.45);
      this.activeNodes.push(src, g);
    }
  }

  setMuted(muted: boolean) {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.92, this.ctx.currentTime + 0.08);
  }

  stop() {
    this.stopped = true;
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
