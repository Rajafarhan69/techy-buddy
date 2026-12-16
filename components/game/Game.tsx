"use client";
// The game shell (owner A): intro, fictional browser, clock, level lock, hints, fragments, Tabby, endings.
// Every answer goes through lib/game/engine.ts, which also checks the clock.
import { useCallback, useEffect, useRef, useState } from "react";
import type { GameState, LevelId, LevelProps } from "@/lib/game/types";
import type { Mood3D } from "@/components/fx/Mascot3D";
import { initialState, start, submit, tick, restart, remainingMs, takeHint, foundClue, isUnlocked, formatClock, ending, HINTS, GAME_MS } from "@/lib/game/engine";
import { Level1 } from "@/components/b/levels/Level1";
import { Level2 } from "@/components/b/levels/Level2";
import { Level3 } from "./Level3";
import { play, isMuted } from "@/components/b/sfx";
import { SoundToggle } from "@/components/b/SoundToggle";
import { EscapeScene } from "@/components/b/endings/EscapeScene";
import { LoopScene } from "@/components/b/endings/LoopScene";
import { Tabby } from "./Tabby";
import { Marker } from "@/components/fx/Marker";
import { Magnetic } from "@/components/fx/Magnetic";
import { Reveal } from "@/components/fx/Reveal";
import s from "./game.module.css";

const TABS: { id: LevelId; icon: string; title: string; url: string }[] = [
  { id: 1, icon: "restore_page", title: "Restore session", url: "loop://restore" },
  { id: 2, icon: "mail", title: "Inbox", url: "loop://mail" },
  { id: 3, icon: "door_open", title: "Leave this page?", url: "loop://exit" },
];
const STORY: Record<LevelId, string> = {
  1: "Your session crashed. Put the tabs back the way you first opened them.",
  2: "Fragment A is yours. Now the browser wants a password reset.",
  3: "Two fragments, one door. Close this tab for good.",
};
let introPlayed = false;
const PRESS_LINES = ["I heard that.", "Do that again. I dare you.", "Every click wakes me up.", "Closer. Closer.", "Now I can see your cursor."];
const SCARE = ["", "You pressed it.", "It knows you are here now.", "Stop. Pressing. It.", "Lurk is getting closer."];
const POKES = ["I have lived in this tab longer than I can remember.", "Every exit leads back here. Well, almost every exit.", "Don't look at the knife. Look at the clues.", "Clues hide in ordinary browser things."];
const CLUE_NAMES: Record<string, string> = { "l1-history": "Browser history", "l2-spam": "Spam folder email", "l3-details": "Dialog details" };

export function Game() {
  const [g, setG] = useState<GameState>(initialState);
  const ref = useRef(g);
  ref.current = g;
  const [now, setNow] = useState(0); // set on Start; no Date.now() during prerender
  const [flash, setFlash] = useState<{ mood: Mood3D; say: string } | null>(null);
  const [toast, setToast] = useState("");
  const [loops, setLoops] = useState(0);
  const [run, setRun] = useState(0);
  const pokeI = useRef(0);
  const levelHead = useRef<HTMLSpanElement>(null);
  // Keyboard users: after Start or a solved level, move focus to the new level's title.
  useEffect(() => { if (g.status === "playing") levelHead.current?.focus(); }, [g.status, g.level]);

  // One clock for the whole game.
  useEffect(() => {
    if (g.status !== "playing") return;
    const id = setInterval(() => { const t = Date.now(); setNow(t); setG((cur) => tick(cur, t)); }, 250);
    return () => clearInterval(id);
  }, [g.status]);

  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(null), 2600); return () => clearTimeout(t); }, [flash]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2400); return () => clearTimeout(t); }, [toast]);

  const onStart = () => { play("heartbeat"); const t = Date.now(); setNow(t); setLoops(0); setG((cur) => start(cur, t)); };
  const onRestart = () => { setG(restart()); setLoops(0); setFlash(null); setRun((r) => r + 1); setNow(0); };

  const onSubmit = useCallback((level: LevelId, answer: string) => {
    const { state, result } = submit(ref.current, level, answer, Date.now());
    ref.current = state;
    setG(state);
    play(result.ok ? "right" : "wrong");
    setFlash(result.ok ? { mood: "wow", say: result.message } : { mood: "sad", say: "Not quite. Your fragments are safe. Try again." });
    return result;
  }, []);
  // Deferred so a level may call it from anywhere (even inside its own state update).
  const onClue = useCallback((id: string) => queueMicrotask(() => setG((cur) => foundClue(cur, id))), []);

  const loop = (what: string) => { if (g.status !== "playing") return; play("static"); setLoops((n) => n + 1); setToast(`${what}: every exit leads back to the same page.`); };

  const left = remainingMs(g, now);
  const playing = g.status === "playing";
  const over = g.status === "timeout" || (playing && left <= 0);
  // Sounds: a tick each second in the last 30 s, a heartbeat each 2 s in the last minute, then the ending sound once.
  const secLeft = playing ? Math.ceil(left / 1000) : -1;
  useAmbient(g.status === "intro" ? 0.5 : playing ? (secLeft > 60 ? 0.75 : secLeft > 30 ? 1.1 : 1.5) : 0.25);
  useEffect(() => {
    if (secLeft <= 0 || secLeft > 60) return;
    if (secLeft <= 30) play("tick");
    if (secLeft % 2 === 0) play("heartbeat");
  }, [secLeft]);
  const endSound = g.status === "won" ? "win" : over ? "lose" : "";
  useEffect(() => { if (endSound) play(endSound as "win" | "lose"); }, [endSound]);
  const tabbyMood: Mood3D = flash?.mood ?? (g.status === "won" ? "happy" : g.status === "timeout" ? "sad" : g.hints[g.level] ? "thinking" : "idle");
  const say = flash?.say ?? (g.status === "intro" ? "Those tabs close by themselves. I didn't touch them." : g.status === "won" ? "You did it! The loop is broken." : g.status === "timeout" ? "The tab reloaded. Again. Want another go?" : STORY[g.level]);
  const [pressed, setPressed] = useState(0);
  const [scared, setScared] = useState(false);
  // Entrance (desktop, once per page load): Lurk walks in from the far left, tries to cut the Tune in button, fails, walks back.
  const startBtn = useRef<HTMLButtonElement>(null);
  const lurkBox = useRef<HTMLDivElement>(null);
  const [hit, setHit] = useState(false);
  const [act, setAct] = useState<"enter" | "attack" | "back" | "done">(() => (introPlayed ? "done" : "enter"));
  useEffect(() => {
    if (introPlayed || g.status !== "intro") return;
    let cancelled = false; const timers: number[] = [];
    const anims: Animation[] = [];
    // Wait for layout + fonts so the positions are right.
    timers.push(window.setTimeout(() => {
      const el = lurkBox.current, btn = startBtn.current;
      if (cancelled) return;
      introPlayed = true;
      if (!el || !btn || window.innerWidth < 900 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setAct("done"); return; }
      const keep = el.style.transform; el.style.transform = "none";
      const r = el.getBoundingClientRect(), b = btn.getBoundingClientRect();
      el.style.transform = keep;
      const dx = b.right + r.width * 0.16 - (r.left + r.width / 2), dy = b.top + b.height / 2 - (r.top + r.height * 0.66);
      const from = `translate(${-(r.right + 60)}px, ${dy}px)`, at = `translate(${dx}px, ${dy}px)`;
      const mid = `translate(${(-(r.right + 60) + dx) / 2}px, ${dy - 14}px)`;
      const a1 = el.animate([{ transform: from }, { transform: mid, offset: 0.5 }, { transform: at }], { duration: 2800, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
      anims.push(a1);
      a1.finished.then(() => {
        if (cancelled) return; setAct("attack");
        timers.push(window.setTimeout(() => { if (!cancelled) { setHit(true); play("clang"); } }, 560));
        timers.push(window.setTimeout(() => { if (!cancelled) setHit(false); }, 1500));
        timers.push(window.setTimeout(() => {
          if (cancelled) return; setAct("back");
          const back = `translate(${dx / 2}px, ${dy / 2 - 14}px)`;
          const a2 = el.animate([{ transform: at }, { transform: back, offset: 0.5 }, { transform: "translate(0px, 0px)" }], { duration: 2600, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" });
          anims.push(a2);
          a2.finished.then(() => { if (cancelled) return; anims.forEach((x) => x.cancel()); setAct("done"); setFlash({ mood: "sad", say: "It won't cut. Fine. You press it then." }); setTimeout(() => startBtn.current?.focus(), 50); }).catch(() => {});
        }, 1700));
      }).catch(() => {});
    }, 700));
    timers.push(window.setTimeout(() => { if (!cancelled) setAct("done"); }, 14000));
    const onResize = () => { if (window.innerWidth < 900) { anims.forEach((x) => x.cancel()); setHit(false); setAct("done"); } };
    window.addEventListener("resize", onResize);
    return () => { cancelled = true; window.removeEventListener("resize", onResize); timers.forEach(clearTimeout); anims.forEach((x) => x.cancel()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.status]);
  const closer = Math.min(pressed, 4); // each press of "Don't press this" brings Lurk one step closer
  const pressIt = () => { play("static"); setPressed((n) => n + 1); setScared(true); setFlash({ mood: "wow", say: PRESS_LINES[Math.min(pressed, PRESS_LINES.length - 1)] }); setTimeout(() => setScared(false), 160); };
  const poke = () => { pokeI.current = (pokeI.current + 1) % POKES.length; setFlash({ mood: "happy", say: POKES[pokeI.current] }); };

  // ---------- Intro ----------
  if (g.status === "intro") {
    return (
      <main className={`${s.page} ${s.haunt} ${scared ? s.scared : ""}`}>
        <div className={s.scan} aria-hidden />
        <div className={s.roll} aria-hidden />
        <div className={s.fog} aria-hidden />
        <div className={s.ghost} aria-hidden>GET OUT</div>
        <header className={s.recBar}>
          <span className={s.recName}>THE LAST TAB <span className={s.rec}>● REC</span></span>
          <span className={s.recMid}>BULCATHON 2026 · Escape the Internet</span>
          <span className={s.recCh}>CH 03 · 05:00</span>
          <SoundToggle />
        </header>
        <RunawayClose />
        <section className={`${s.intro} ${s.introH2}`}>
          <div className={s.introText}>
            <p className={s.kicker}>SIGNAL LOST · TAB 1 OF 1</p>
            <div className={s.glitchWrap}>
              <h1 className={s.introTitle}>This tab is<br />still <span className={s.red}>watching.</span></h1>
              <p className={`${s.introTitle} ${s.ga}`} aria-hidden>This tab is<br />still watching.</p>
              <p className={`${s.introTitle} ${s.gb}`} aria-hidden>This tab is<br />still watching.</p>
            </div>
            <p className={s.introLead}>Someone was here before you. Their tabs keep closing and opening on their own. Find what they left behind in <b>five minutes</b>, or the signal takes you too.</p>
            <div className={s.ctaRow}>
              <Magnetic><button ref={startBtn} type="button" className={`${s.start} ${hit ? s.hit : ""}`} onClick={onStart} disabled={act !== "done"} aria-describedby="wait-line">Tune in · 05:00</button></Magnetic>
              {hit && <span className={s.clang} aria-hidden>CLANG!</span>}
              <button type="button" className={s.dontPress} onClick={pressIt} disabled={act !== "done"}>Don&rsquo;t press this</button>
            </div>
            <p id="wait-line" className={s.waitLine} aria-live="polite">{act !== "done" ? "Wait. Something is coming…" : ""}</p>
            <p className={s.scareLine} aria-live="polite">{SCARE[Math.min(pressed, SCARE.length - 1)]}</p>
            <ul className={s.miniRules} aria-label="How to play">
              <li><b>3 linked puzzles.</b> Levels 1 and 2 each give a fragment. Level 3 needs both.</li>
              <li><b>Clues</b> hide in ordinary browser things. <b>Hint</b> gives a nudge, never the answer.</li>
              <li><b>Controls:</b> tap, click, or keyboard (Tab, Enter, arrow keys).</li>
              <li><b>Clock</b> starts on Tune in and runs across all levels. Wrong answers only cost time.</li>
            </ul>
          </div>
          <div className={s.signal}>
            <WatchEyes />
            <div ref={lurkBox} className={s.lurk} style={act !== "done" ? { pointerEvents: "none", transform: act === "enter" ? "translateX(-200vw)" : undefined } : { transform: `translate(${-closer * 46}px, ${closer * 8}px) scale(${1 + closer * 0.07})`, transition: "transform 1.1s cubic-bezier(.3,.1,.2,1)" }}>
              <Tabby mood={tabbyMood} say={act === "done" ? say : undefined} size={360} onPoke={poke} walk={act === "enter" || act === "back"} attack={act === "attack"} />
            </div>
          </div>
        </section>
      </main>
    );
  }

  // ---------- Endings ----------
  if (g.status === "won" || over) {
    const won = g.status === "won";
    const end = ending(g);
    const used = Object.values(g.hints).filter(Boolean).length;
    const wrong = g.wrong[1] + g.wrong[2] + g.wrong[3];
    return (
      <main className={`${s.page} ${s.haunt}`}>
        <div className={s.scan} aria-hidden />
        <div className={s.fog} aria-hidden />
        <div className={s.ghost} aria-hidden>GET OUT</div>
        <section className={`${s.end} ${s.endH2} ${won ? s.endWin : s.endLose}`} aria-live="assertive">
          <div className={s.endText}>
            <p className={s.kicker}>{won ? `SIGNAL RESTORED · Escaped with ${formatClock(left)} left` : "SIGNAL LOST · 00:00 · Time is up"}</p>
            <h1 className={s.endTitle}>{won ? end.title : "The tab reloads forever"}</h1>
            <div className={s.scene}>{won ? <EscapeScene loops={loops} /> : <LoopScene />}</div>
            <dl className={s.stats}>
              <div><dt>Time used</dt><dd>{formatClock(GAME_MS - left)}</dd></div>
              <div><dt>Wrong tries</dt><dd>{wrong}</dd></div>
              <div><dt>Hints used</dt><dd>{used} of 3</dd></div>
              <div><dt>Clues found</dt><dd>{g.clues.length} of 3</dd></div>
            </dl>
            <button type="button" className={s.start} onClick={onRestart} autoFocus>Restart · new 05:00</button>
          </div>
          <div className={s.endSide}>
            <Tabby mood={tabbyMood} say={say} size={230} onPoke={poke} />
            {won ? (
              <ol className={s.endSteps}>
                {end.lines.map((l, i) => <Reveal key={l} delay={i * 0.15}><li>{l}</li></Reveal>)}
                {loops > 0 && <Reveal delay={0.5}><li>You tried the fake exits {loops} {loops === 1 ? "time" : "times"} before finding the real one.</li></Reveal>}
              </ol>
            ) : (
              <p className={s.endLead}>The clock hit 00:00 and every puzzle locked. You had {g.fragments.length} of 2 fragments{g.fragments.length ? ` (${g.fragments.map((f) => f.id).join(" + ")})` : ""}. Nothing you type now can open the exit.</p>
            )}
          </div>
        </section>
      </main>
    );
  }

  // ---------- Playing ----------
  const level = g.level;
  const props = (id: LevelId): LevelProps => ({ disabled: over, onSubmit: (a) => onSubmit(id, a), onClue, onFakeExit: loop });
  const urgent = left <= 30_000 ? s.clockRed : left <= 60_000 ? s.clockAmber : "";
  return (
    <main className={`${s.page} ${s.haunt} ${s.inGame}`}>
        <div className={s.scan} aria-hidden />
        <div className={s.fog} aria-hidden />
        <div className={s.ghost} aria-hidden>GET OUT</div>
      <div className={s.browser}>
        <div className={s.chrome}>
        <div className={s.tabstrip} role="tablist" aria-label="Levels">
          {TABS.map((t) => {
            const open = isUnlocked(g, t.id), cur = t.id === level, done = g.solved[t.id];
            return (
              <button key={t.id} type="button" role="tab" aria-selected={cur} className={`${s.tab} ${cur ? s.tabOn : ""} ${!open ? s.tabLocked : ""}`}
                onClick={() => { if (!open) setToast(`Locked: solve Level ${t.id - 1} first.`); else if (!cur) setToast(done ? `Level ${t.id} is already solved.` : ""); }}>
                <Icon name={open ? t.icon : "lock"} className={s.tabIcon} />
                <span className={s.tabTitle}>{t.title}</span>
                <span className={s.tabState}>{done ? "Solved" : open ? `Level ${t.id}` : "Locked"}</span>
              </button>
            );
          })}
          <button type="button" className={s.newTab} aria-label="New tab" onClick={() => loop("New tab")}><Icon name="add" /></button>
        </div>
        <div className={s.toolbar}>
          <div className={s.navBtns}>
            <button type="button" aria-label="Back" onClick={() => loop("Back")}><Icon name="arrow_back" /></button>
            <button type="button" aria-label="Forward" onClick={() => loop("Forward")}><Icon name="arrow_forward" /></button>
            <button type="button" aria-label="Reload" onClick={() => loop("Reload")}><Icon name="refresh" /></button>
          </div>
          <div className={s.address}><Icon name="lock" className={s.addrIcon} /> {TABS[level - 1].url}</div>
          <div className={`${s.clock} ${urgent}`} role="timer" aria-label={`Time left ${formatClock(left)}`}>
            <Icon name="timer" /> {formatClock(left)}{left <= 30_000 && <small> hurry</small>}
          </div>
          <SoundToggle />
        </div>
        <div className={s.levelBar}>
          <span className={s.levelNum} ref={levelHead} tabIndex={-1}>Level {level} of 3</span>
          <span className={s.levelStory}>{STORY[level]}</span>
          <button type="button" className={s.hintBtn} disabled={g.hints[level]} onClick={() => setG((cur) => takeHint(cur, level))}>
            {g.hints[level] ? "Hint shown" : "Hint"}
          </button>
        </div>
        {g.hints[level] && <p className={s.hint} role="status"><b>Hint:</b> {HINTS[level]}</p>}
        </div>
        <div className={s.body}>
          <div className={s.viewport} key={`${run}-${level}`}>
            {level === 1 && <Level1 {...props(1)} />}
            {level === 2 && <Level2 {...props(2)} />}
            {level === 3 && <Level3 {...props(3)} />}
          </div>
          <aside className={s.side}>
            <Tabby mood={tabbyMood} say={say} size={180} onPoke={poke} />
            <h2 className={s.sideTitle}>Fragments {g.fragments.length}/2</h2>
            <ul className={s.frags}>
              {(["A", "B"] as const).map((id) => {
                const f = g.fragments.find((x) => x.id === id);
                return f ? (
                  <li key={id} className={s.frag}><b>{f.title}</b><span className={s.fragVal}>{f.value}</span><small>{f.note}</small></li>
                ) : (
                  <li key={id} className={`${s.frag} ${s.fragEmpty}`}><b>Fragment {id}</b><small>Locked: solve Level {id === "A" ? 1 : 2}</small></li>
                );
              })}
            </ul>
            <p className={s.clues}>Clues found: {g.clues.length} of 3{g.clues.length > 0 && <> · {g.clues.map((c) => CLUE_NAMES[c] ?? c).join(", ")}</>}</p>
          </aside>
        </div>
      </div>
      {toast && <div className={s.toast} role="status">{toast}</div>}
    </main>
  );
}

// H3 gag: a close button that runs away from the pointer. It still works for keyboard users (Enter shows the joke).
const RUN_LINES = ["Nope.", "Too slow.", "There is no exit.", "Try the puzzles.", "Still here."];
function RunawayClose() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [line, setLine] = useState("");
  const n = useRef(0);
  const home = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(home.current), []);
  const run = () => {
    n.current++;
    clearTimeout(home.current);
    home.current = window.setTimeout(() => { setPos({ x: 0, y: 0 }); setLine(""); }, 2500);
    setPos({ x: -60 - Math.random() * 220, y: Math.random() * 160 });
    setLine(RUN_LINES[n.current % RUN_LINES.length]);
  };
  return (
    <div className={s.runWrap}>
      <button type="button" className={s.runner} style={{ transform: `translate(${pos.x}px, ${pos.y}px)`, transition: pos.x === 0 ? "transform .9s cubic-bezier(.3,.1,.2,1)" : undefined }}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") run(); }} onClick={run} aria-describedby="run-line"><Icon name="close" /> Close</button>
      <span id="run-line" className={s.runLine} aria-live="polite">{line}</span>
    </div>
  );
}

// H3 eyes: red eyes in the dark that follow the pointer and blink at different times. Decorative.
const EYE_SPOTS = [
  { x: 14, y: 8, s: 1 }, { x: 68, y: 4, s: 0.7 }, { x: 40, y: 24, s: 0.55 }, { x: 82, y: 30, s: 0.85 }, { x: 6, y: 40, s: 0.6 },
];
function WatchEyes() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const move = (e: PointerEvent) => {
      el.querySelectorAll<HTMLElement>("[data-pupil]").forEach((p) => {
        const r = p.parentElement!.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300) * r.width * 0.22;
        p.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={box} className={s.eyesField} aria-hidden>
      {EYE_SPOTS.map((e, i) => (
        <div key={i} className={s.eyePair} style={{ left: `${e.x}%`, top: `${e.y}%`, transform: `scale(${e.s})`, animationDelay: `${i * 1.7}s` }}>
          <span className={s.eyeBall}><span data-pupil className={s.eyePupil} /></span>
          <span className={s.eyeBall}><span data-pupil className={s.eyePupil} /></span>
        </div>
      ))}
    </div>
  );
}

// Google Material Symbols (Apache 2.0), loaded as a font in app/layout.tsx. Decorative: hidden from screen readers.
function Icon({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden className={`material-symbols-rounded ${s.icon} ${className ?? ""}`}>{name}</span>;
}

// Low horror drone under the whole game. Browsers only allow sound after the first tap or key press,
// so it starts then. Level: 0.5 intro, 0.75 playing, louder and faster pulse under 60 s and 30 s, soft on the end screen.
let amb: { ctx: AudioContext; gain: GainNode; lfo: OscillatorNode; filt: BiquadFilterNode } | null = null;
function useAmbient(level: number) {
  const lv = useRef(level);
  useEffect(() => { lv.current = level; }, [level]);
  useEffect(() => {
    const boot = () => {
      if (amb) { void amb.ctx.resume(); return; }
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC(); const gain = ctx.createGain(); gain.gain.value = 0;
      const filt = ctx.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 220;
      const trem = ctx.createGain(); trem.gain.value = 0.7;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.15; const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 0.3;
      lfo.connect(lfoAmt).connect(trem.gain);
      for (const [f, t] of [[110, "sawtooth"], [116.5, "sawtooth"], [164.8, "triangle"], [55, "sine"]] as const) { const o = ctx.createOscillator(); o.type = t; o.frequency.value = f; o.connect(filt); o.start(); }
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.35;
      const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
      const nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 500; nf.Q.value = 0.8;
      noise.connect(nf).connect(filt); noise.start(); lfo.start();
      filt.connect(trem).connect(gain).connect(ctx.destination);
      amb = { ctx, gain, lfo, filt };
    };
    const id = window.setInterval(() => {
      if (!amb) return;
      const t = amb.ctx.currentTime, l = lv.current, vol = isMuted() || document.hidden ? 0 : 0.09 * l;
      amb.gain.gain.setTargetAtTime(vol, t, 0.8);
      amb.lfo.frequency.setTargetAtTime(0.12 + l * 0.5, t, 1);
      amb.filt.frequency.setTargetAtTime(380 + l * 320, t, 1);
    }, 300);
    window.addEventListener("pointerdown", boot); window.addEventListener("keydown", boot);
    return () => { window.clearInterval(id); window.removeEventListener("pointerdown", boot); window.removeEventListener("keydown", boot); };
  }, []);
}
