"use client";

const STORAGE_KEY = "kushal-ops-sound";
const PENTATONIC_HZ = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
const NODE_HOVER_HZ = [620, 680, 740, 800, 860, 920, 980, 1040, 1100];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastScrollAt = 0;
  public enabled = true;
  public recruiterMode = false;

  public loadPreference(): boolean {
    if (typeof window === "undefined") return true;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    // Default ON on first visit; only muted if user explicitly turned it off
    this.enabled = saved !== "off";
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private canPlay(requireGesture = true): AudioContext | null {
    if (typeof window === "undefined" || !this.enabled || this.recruiterMode) return null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

    if (!this.ctx && !requireGesture) return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  public unlock(): Promise<void> {
    if (typeof window === "undefined" || !this.enabled || this.recruiterMode) {
      return Promise.resolve();
    }
    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve();

    // Play a 1-sample silent buffer synchronously to unlock iOS Safari & Android Chrome audio
    try {
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore if already unlocked
    }

    if (ctx.state === "suspended") {
      return ctx.resume().catch(() => {});
    }
    return Promise.resolve();
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = Math.floor(ctx.sampleRate * 0.15);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "triangle",
    gainPeak = 0.35,
    delay = 0
  ) {
    const ctx = this.canPlay();
    if (!ctx || !this.master) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gainPeak, start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(g);
    g.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  private noiseBurst(duration: number, filterFreq: number, gainPeak = 0.25, delay = 0) {
    const ctx = this.canPlay();
    if (!ctx || !this.master) return;

    const start = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, start);
    filter.Q.value = 3.0;

    const g = ctx.createGain();
    g.gain.setValueAtTime(gainPeak, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(start);
    src.stop(start + duration + 0.01);
  }

  public playBoot() {
    this.tone(329.63, 0.08, "triangle", 0.3, 0);
    this.tone(440.0, 0.08, "triangle", 0.3, 0.08);
    this.tone(659.25, 0.14, "triangle", 0.35, 0.16);
  }

  public playEdgeHop(index: number) {
    const freq = PENTATONIC_HZ[index % PENTATONIC_HZ.length];
    this.tone(freq, 0.06, "sine", 0.22);
  }

  public playNodeHover(index: number) {
    const freq = NODE_HOVER_HZ[index % NODE_HOVER_HZ.length];
    this.noiseBurst(0.022, freq, 0.55);
    this.tone(freq * 0.85, 0.045, "triangle", 0.32);
  }

  public playScrollTick(ratio = 0.5) {
    const now = performance.now();
    if (now - this.lastScrollAt < 120) return;
    this.lastScrollAt = now;
    const clamped = Math.max(0, Math.min(1, ratio));
    const freq = 340 + clamped * 480;
    this.noiseBurst(0.015, freq * 2.0, 0.25);
    this.tone(freq, 0.028, "triangle", 0.18);
  }

  public playFunnyNodeClick(nodeId: string) {
    switch (nodeId) {
      case "identity":
        // CRT degauss "boing-hum"
        this.tone(110, 0.18, "sawtooth", 0.18, 0);
        this.tone(220, 0.14, "sine", 0.2, 0.05);
        break;
      case "nerv":
        // Sonar / radar ping
        this.tone(1180, 0.22, "sine", 0.22, 0);
        this.tone(1180, 0.16, "sine", 0.08, 0.18);
        break;
      case "autops":
        // Mechanical wrench ratchet + fix chime
        this.noiseBurst(0.02, 1600, 0.25, 0);
        this.noiseBurst(0.02, 2000, 0.25, 0.05);
        this.tone(440, 0.08, "triangle", 0.22, 0.11);
        break;
      case "docpilot":
        // Paper page-flip rasp
        this.noiseBurst(0.07, 3200, 0.22, 0);
        this.noiseBurst(0.04, 2400, 0.16, 0.06);
        break;
      case "paramount":
        // Tiny ship foghorn toot (merchant navy!)
        this.tone(130.81, 0.24, "sawtooth", 0.2, 0);
        this.tone(164.81, 0.24, "triangle", 0.16, 0);
        break;
      case "opensource":
        // Crisp 3-note git-push arpeggio
        [392.0, 493.88, 587.33].forEach((f, i) =>
          this.tone(f, 0.07, "triangle", 0.2, i * 0.055)
        );
        break;
      case "skills":
        // Ascending dependency cascade
        [440, 523.25, 659.25, 783.99].forEach((f, i) =>
          this.tone(f, 0.05, "sine", 0.16, i * 0.04)
        );
        break;
      case "hackathons":
        this.playHackathonJingle();
        break;
      case "contact":
        this.playModemHandshake();
        break;
      default:
        this.playNodeClick();
    }
  }

  public playEdgeCross() {
    this.noiseBurst(0.012, 1500, 0.28);
  }

  public playNodeClick() {
    this.tone(140, 0.045, "square", 0.3, 0);
    this.noiseBurst(0.06, 2200, 0.22, 0.03);
  }

  public playNodeOk() {
    this.tone(523.25, 0.06, "sine", 0.2, 0);
    this.tone(659.25, 0.09, "sine", 0.22, 0.06);
  }

  public playAutopsRetry() {
    this.tone(110, 0.18, "sawtooth", 0.28, 0);
  }

  public playAutopsRecovery() {
    this.tone(440, 0.07, "triangle", 0.28, 0);
    this.tone(587.33, 0.12, "triangle", 0.3, 0.07);
  }

  public playHackathonJingle() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.12, "square", 0.18, i * 0.11));
  }

  public playModemHandshake() {
    const ctx = this.canPlay();
    if (!ctx || !this.master) return;
    // Dial tone + carrier chirp + data noise (2.0s total)
    this.tone(350, 0.25, "sine", 0.18, 0);
    this.tone(440, 0.25, "sine", 0.18, 0);
    [980, 1650, 1200, 2100, 1450, 1850].forEach((f, idx) => {
      this.tone(f, 0.11, "square", 0.12, 0.3 + idx * 0.12);
    });
    this.noiseBurst(0.14, 1800, 0.25, 1.15);
    this.noiseBurst(0.14, 2400, 0.22, 1.4);
    this.tone(2100, 0.25, "sine", 0.15, 1.65);
  }

  public playTypewriterTick() {
    this.noiseBurst(0.008, 2600, 0.1);
  }

  public playGeigerBlip() {
    this.tone(1350, 0.015, "square", 0.12);
  }

  public playMechanicalKey() {
    this.noiseBurst(0.012, 1800, 0.24, 0);
    this.tone(240, 0.02, "triangle", 0.18, 0.005);
  }

  public playKaChunk() {
    this.tone(220, 0.035, "square", 0.25, 0);
    this.tone(440, 0.045, "triangle", 0.28, 0.04);
  }

  public playKonamiFanfare() {
    const seq = [523.25, 523.25, 659.25, 783.99, 659.25, 1046.5];
    seq.forEach((f, i) => this.tone(f, 0.14, "square", 0.22, i * 0.13));
  }

  public playAskOpen() {
    this.tone(440, 0.06, "sine", 0.22, 0);
    this.tone(659.25, 0.09, "sine", 0.24, 0.05);
  }

  public playReplaySweep() {
    [587.33, 440, 329.63, 440].forEach((f, i) =>
      this.tone(f, 0.05, "triangle", 0.2, i * 0.04)
    );
  }

  public playThemeToggle(toDark: boolean) {
    if (toDark) {
      this.tone(360, 0.04, "triangle", 0.24, 0);
      this.tone(240, 0.06, "triangle", 0.22, 0.035);
    } else {
      this.tone(260, 0.04, "triangle", 0.24, 0);
      this.tone(420, 0.06, "triangle", 0.22, 0.035);
    }
  }

  public playRecruiterChime() {
    this.tone(523.25, 0.05, "sine", 0.2, 0);
    this.tone(783.99, 0.08, "sine", 0.22, 0.045);
  }

  public playOutboundLink() {
    this.tone(480, 0.04, "sine", 0.18, 0);
    this.tone(720, 0.06, "sine", 0.2, 0.035);
  }

  public playClosePop() {
    this.tone(340, 0.04, "sine", 0.2, 0);
    this.tone(210, 0.05, "sine", 0.16, 0.03);
  }

  public playPageTransition() {
    this.noiseBurst(0.04, 1800, 0.18, 0);
    this.tone(523.25, 0.07, "triangle", 0.2, 0.02);
  }
}

export const sound = new SoundEngine();
