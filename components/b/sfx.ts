// Game sound effects (owner B). Everything is synthesized with the Web Audio API: no packages, no audio files.
// One AudioContext, made on the first play() (browsers only allow sound after a user gesture).
// Master volume 0.25. Mute is saved in localStorage "lt-muted" (default: sound on). Any audio failure is silent.

export type Sfx = "heartbeat" | "static" | "clang" | "tick" | "wrong" | "right" | "win" | "lose" | "click";

const KEY = "lt-muted";
const MASTER = 0.25;
const SILENT = 0.0001; // exponential ramps cannot reach 0

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted: boolean | null = null;

export function isMuted(): boolean {
  if (muted === null) {
    try { muted = typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1"; } catch { muted = false; }
  }
  return muted;
}

export function setMuted(m: boolean): void {
  muted = m;
  try { localStorage.setItem(KEY, m ? "1" : "0"); } catch { /* private mode: keep it in memory only */ }
}

function audio(): { ac: AudioContext; out: GainNode } | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = MASTER;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});
  return master ? { ac: ctx, out: master } : null;
}

/** Gain envelope: quick attack to `peak`, exponential fade to silence at `end`. */
function env(ac: AudioContext, t: number, peak: number, attack: number, end: number): GainNode {
  const g = ac.createGain();
  g.gain.setValueAtTime(SILENT, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(SILENT, end);
  return g;
}

/** One oscillator note, optional pitch glide (f1) and optional filter in between. */
function tone(ac: AudioContext, out: AudioNode, o: {
  type: OscillatorType; f0: number; f1?: number; at?: number; dur: number; peak: number; attack?: number;
  glide?: "exp" | "lin"; filter?: BiquadFilterNode;
}) {
  const t = ac.currentTime + (o.at ?? 0);
  const osc = ac.createOscillator();
  osc.type = o.type;
  osc.frequency.setValueAtTime(o.f0, t);
  if (o.f1 !== undefined) {
    if (o.glide === "lin") osc.frequency.linearRampToValueAtTime(o.f1, t + o.dur);
    else osc.frequency.exponentialRampToValueAtTime(o.f1, t + o.dur);
  }
  const g = env(ac, t, o.peak, o.attack ?? 0.005, t + o.dur);
  if (o.filter) { osc.connect(o.filter); o.filter.connect(g); } else osc.connect(g);
  g.connect(out);
  osc.start(t);
  osc.stop(t + o.dur + 0.05);
}

function filter(ac: AudioContext, type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode {
  const f = ac.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  return f;
}

function noise(ac: AudioContext, out: AudioNode, dur: number, peak: number, f: BiquadFilterNode) {
  const t = ac.currentTime;
  const len = Math.ceil(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const g = env(ac, t, peak, 0.004, t + dur);
  src.connect(f); f.connect(g); g.connect(out);
  src.start(t);
  src.stop(t + dur + 0.02);
}

const SOUNDS: Record<Sfx, (ac: AudioContext, out: AudioNode) => void> = {
  // "lub-dub": two low sine thumps with a quick pitch drop
  heartbeat: (ac, out) => {
    tone(ac, out, { type: "sine", f0: 95, f1: 48, dur: 0.18, peak: 0.9, attack: 0.006 });
    tone(ac, out, { type: "sine", f0: 85, f1: 45, at: 0.24, dur: 0.2, peak: 0.7, attack: 0.006 });
  },
  // white-noise burst through a 2 kHz bandpass, fast fade
  static: (ac, out) => noise(ac, out, 0.35, 0.6, filter(ac, "bandpass", 2000, 1.2)),
  // metal hit: three detuned partials, sharp attack, 0.6 s decay
  clang: (ac, out) => {
    tone(ac, out, { type: "triangle", f0: 900, dur: 0.6, peak: 0.32, attack: 0.002 });
    tone(ac, out, { type: "sine", f0: 1353, dur: 0.5, peak: 0.22, attack: 0.002 });
    tone(ac, out, { type: "sine", f0: 2107, dur: 0.35, peak: 0.14, attack: 0.002 });
  },
  tick: (ac, out) => tone(ac, out, { type: "square", f0: 1500, dur: 0.03, peak: 0.18, attack: 0.002, filter: filter(ac, "lowpass", 3000) }),
  wrong: (ac, out) => tone(ac, out, { type: "sawtooth", f0: 110, dur: 0.25, peak: 0.3, attack: 0.01, filter: filter(ac, "lowpass", 900) }),
  right: (ac, out) => {
    tone(ac, out, { type: "sine", f0: 660, dur: 0.14, peak: 0.35 });
    tone(ac, out, { type: "sine", f0: 990, at: 0.12, dur: 0.24, peak: 0.35 });
  },
  // soft rising C-E-G arpeggio
  win: (ac, out) => {
    [523.25, 659.25, 783.99].forEach((f, i) => tone(ac, out, { type: "triangle", f0: f, at: i * 0.13, dur: 0.4, peak: 0.28, attack: 0.02 }));
  },
  // slow falling drone, lowpassed
  lose: (ac, out) => tone(ac, out, { type: "sawtooth", f0: 220, f1: 70, glide: "lin", dur: 1.05, peak: 0.32, attack: 0.06, filter: filter(ac, "lowpass", 600) }),
  click: (ac, out) => tone(ac, out, { type: "sine", f0: 2000, dur: 0.018, peak: 0.12, attack: 0.002 }),
};

export function play(name: Sfx): void {
  try {
    if (isMuted()) return;
    const a = audio();
    if (!a) return;
    SOUNDS[name]?.(a.ac, a.out);
  } catch {
    /* audio is a nice-to-have: never break the game */
  }
}
