// Synthesized Web Audio API retro arcade & noir SFX engine (zero external files)

class RetroSFX {
  private ctx: AudioContext | null = null;
  private muted = false;

  private pewAudio: HTMLAudioElement | null = null;
  private pewBuffer: AudioBuffer | null = null;
  private pewTriedLoad = false;

  // Preload /audio/pew.mp3 right away via HTMLAudioElement + Web Audio for 100% reliable playback
  public preloadPew() {
    if (typeof window === 'undefined' || this.pewTriedLoad) return;
    this.pewTriedLoad = true;
    try {
      const el = new Audio('/audio/pew.mp3');
      el.preload = 'auto';
      el.volume = 0.9;
      el.load();
      this.pewAudio = el;
    } catch {
      // ignore
    }
    fetch('/audio/pew.mp3')
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => {
        if (!buf) return;
        this.rawPewBytes = buf;
        if (this.ctx) {
          this.ctx
            .decodeAudioData(buf.slice(0))
            .then((decoded) => {
              this.pewBuffer = decoded;
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }

  private rawPewBytes: ArrayBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.pewBuffer && this.rawPewBytes && this.ctx) {
      const bytes = this.rawPewBytes;
      this.rawPewBytes = null;
      this.ctx
        .decodeAudioData(bytes.slice(0))
        .then((decoded) => {
          this.pewBuffer = decoded;
        })
        .catch(() => {});
    } else if (!this.pewTriedLoad) {
      this.preloadPew();
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
  }

  public isMuted() {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (!this.muted) {
      this.ensureContext();
      this.playClick();
    }
    return this.muted;
  }

  // Subtle crisp UI hover tick
  public playHover() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.025);
    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  // Tactile mechanical click
  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.05);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Crisp analog CRT flicker snap for the 2 intro blinks
  public playBlink(variant: 1 | 2 = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Electric phosphor click
    const bufSize = Math.floor(ctx.sampleRate * 0.06);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.18));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(variant === 1 ? 1850 : 2500, now);
    bp.Q.setValueAtTime(2.2, now);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(variant === 1 ? 0.14 : 0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.065);

    // Subtle sub-thump under the blink
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(variant === 1 ? 95 : 120, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.09);
    sg.gain.setValueAtTime(0.16, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    sub.connect(sg);
    sg.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.11);
  }

  // Cinematic dark analog boot swell as video starts
  public playBoot() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(55, now);
    osc1.frequency.exponentialRampToValueAtTime(110, now + 0.45);
    osc2.frequency.setValueAtTime(55.4, now);
    osc2.frequency.exponentialRampToValueAtTime(110.8, now + 0.45);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.9);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.0);
    osc2.stop(now + 1.0);
  }

  // Clean laser charge-up whirr before PEW PEW
  public playCharge() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.34);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  // Crisp zero-delay "PEW! PEW!" (plays downloaded pew-pew-disparo.mp3 reliably)
  public playPewPew() {
    if (this.muted || typeof window === 'undefined') return;

    // 1. Primary: Web Audio decoded buffer (lowest latency once unlocked)
    const ctx = this.ensureContext();
    if (ctx && this.pewBuffer && ctx.state === 'running') {
      const src = ctx.createBufferSource();
      src.buffer = this.pewBuffer;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.95, ctx.currentTime);
      src.connect(g);
      g.connect(ctx.destination);
      src.start(ctx.currentTime);
      return;
    }

    // 2. Fallback: dedicated preloaded HTMLAudioElement (never drops due to decode race!)
    if (this.pewAudio) {
      try {
        this.pewAudio.currentTime = 0;
        this.pewAudio.volume = 0.9;
        this.pewAudio.play().catch(() => {});
        return;
      } catch {
        // continue to synth fallback
      }
    }

    if (!ctx) return;
    const now = ctx.currentTime;

    const fmBlasterPew = (offset: number, fStart: number, fEnd: number, dur: number, vol: number) => {
      const t = now + offset;

      // Carrier: razor-clean fast exponential pitch sweep ("PEEEW!")
      const carrier = ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(fStart, t);
      carrier.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

      // FM modulator adds the unmistakable metallic Star Wars / meme laser zing
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      mod.type = 'triangle';
      mod.frequency.setValueAtTime(fStart * 0.42, t);
      mod.frequency.exponentialRampToValueAtTime(fEnd * 1.4, t + dur);
      modGain.gain.setValueAtTime(fStart * 0.55, t);
      modGain.gain.exponentialRampToValueAtTime(18, t + dur * 0.85);
      mod.connect(modGain);
      modGain.connect(carrier.frequency);

      // Bright upper harmonic layer for crispness on laptop/phone speakers
      const harm = ctx.createOscillator();
      const harmGain = ctx.createGain();
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(fStart * 1.5, t);
      harm.frequency.exponentialRampToValueAtTime(fEnd * 2.0, t + dur * 0.75);
      harmGain.gain.setValueAtTime(vol * 0.28, t);
      harmGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.78);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, t);
      master.gain.linearRampToValueAtTime(vol, t + 0.002); // instant 2ms attack
      master.gain.exponentialRampToValueAtTime(vol * 0.55, t + dur * 0.35);
      master.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      carrier.connect(master);
      harm.connect(harmGain);
      harmGain.connect(master);
      master.connect(ctx.destination);

      mod.start(t);
      carrier.start(t);
      harm.start(t);
      mod.stop(t + dur + 0.01);
      carrier.stop(t + dur + 0.01);
      harm.stop(t + dur + 0.01);
    };

    // Tight classic double blaster PEW! PEW!
    fmBlasterPew(0.0, 4200, 95, 0.13, 0.34);
    fmBlasterPew(0.155, 4600, 88, 0.15, 0.36);
  }

  // Backwards-compatible aliases for legacy unused intro files
  public playPumpRack() {
    this.playCharge();
  }

  public playShotgunBlast() {
    this.playPewPew();
  }
}

export const sfx = new RetroSFX();
