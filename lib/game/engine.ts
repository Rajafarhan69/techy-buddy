// Game rules (owner: A). Pure functions: the UI never decides a win, only this file does.
// Rule 1: one 5:00 clock, started only by start(). It keeps running across all levels.
// Rule 2: every answer is checked against the clock first. At or after 00:00 nothing can win.
// No runtime imports, so `node --test` can run it directly.
import type { Fragment, GameState, LevelId, SubmitResult } from "./types";

export const GAME_MS = 5 * 60 * 1000;

export const FRAGMENT_A: Fragment = { id: "A", title: "Fragment A · Visit order", value: "▲ ● ★ ◆", note: "The order the tabs were first opened." };
export const FRAGMENT_B: Fragment = { id: "B", title: "Fragment B · Tab values", value: "▲=7  ●=2  ★=9  ◆=4", note: "Each tab symbol has a number." };

export const HINTS: Record<LevelId, string> = {
  1: "Browsers remember where you have been, and when. Look for the History.",
  2: "The reset email never reached your inbox. Some filters are too strict. And the letters look moved, not random.",
  3: "You already hold the two halves. One tells you an order, the other tells you numbers.",
};

const L1_ANSWER = "home,mail,news,shop";
const L1_POS: Record<string, number> = { home: 0, mail: 1, news: 2, shop: 3 };
const L2_ANSWER = "cookie";
const L3_ANSWER = "7294";

const levels = (v: boolean): Record<LevelId, boolean> => ({ 1: v, 2: v, 3: v });

export function initialState(): GameState {
  return { status: "intro", startedAt: null, endsAt: null, finishedAt: null, level: 1,
    solved: levels(false), fragments: [], wrong: { 1: 0, 2: 0, 3: 0 }, hints: levels(false), clues: [] };
}

/** Start the single countdown. Only works from the intro screen. */
export function start(s: GameState, now: number): GameState {
  if (s.status !== "intro") return s;
  return { ...initialState(), status: "playing", startedAt: now, endsAt: now + GAME_MS };
}

/** Play again: back to the intro with everything cleared and levels 2 and 3 locked. */
export function restart(): GameState { return initialState(); }

export function remainingMs(s: GameState, now: number): number {
  if (s.endsAt === null) return GAME_MS;
  if (s.status === "won" && s.finishedAt !== null) return Math.max(0, s.endsAt - s.finishedAt);
  return Math.max(0, s.endsAt - now);
}

/** Call every second. Turns a running game into a timeout at 00:00. */
export function tick(s: GameState, now: number): GameState {
  if (s.status === "playing" && s.endsAt !== null && now >= s.endsAt) return { ...s, status: "timeout", finishedAt: s.endsAt };
  return s;
}

export function isUnlocked(s: GameState, level: LevelId): boolean {
  return level === 1 || s.solved[(level - 1) as LevelId];
}

export function takeHint(s: GameState, level: LevelId): GameState {
  if (s.status !== "playing" || s.hints[level]) return s;
  return { ...s, hints: { ...s.hints, [level]: true } };
}

export function foundClue(s: GameState, id: string): GameState {
  if (s.status !== "playing" || s.clues.includes(id)) return s;
  return { ...s, clues: [...s.clues, id] };
}

const norm = (a: string) => a.trim().toLowerCase().replace(/\s+/g, "");

function wrongMessage(level: LevelId, raw: string): string {
  const a = norm(raw);
  if (level === 1) {
    const ids = a.split(",");
    const right = ids.filter((id, i) => L1_POS[id] === i).length;
    return `${right} of 4 tabs are in the right place. The session will not restore yet.`;
  }
  if (level === 2) {
    if (a === "frrnlh") return "That word is still scrambled. Move each letter back the way the note says.";
    if (a.length === 0) return "Type the reset word first.";
    return "That reset word was rejected. Decode the security email letter by letter.";
  }
  if (!/^\d{4}$/.test(a)) return "The exit code is 4 digits.";
  const inPlace = [...a].filter((d, i) => d === L3_ANSWER[i]).length;
  const sameDigits = [...a].sort().join("") === [...L3_ANSWER].sort().join("");
  if (sameDigits) return "Right numbers, wrong order. Which tab did you open first?";
  return `The tab stays open. ${inPlace} of 4 digits are in the right spot.`;
}

/**
 * Check an answer for a level. Never wins after the clock hits 00:00, on a locked level,
 * or on a finished game. A wrong answer keeps every fragment already earned.
 */
export function submit(s: GameState, level: LevelId, answer: string, now: number): { state: GameState; result: SubmitResult } {
  const timed = tick(s, now);
  if (timed.status === "timeout") return { state: timed, result: { ok: false, message: "Time is up. The tab reloads forever. Press Restart to try again." } };
  if (timed.status !== "playing") return { state: timed, result: { ok: false, message: "The game is not running." } };
  if (!isUnlocked(timed, level)) return { state: timed, result: { ok: false, message: "This level is still locked." } };
  if (timed.solved[level]) return { state: timed, result: { ok: true, message: "Already solved." } };

  const a = norm(answer);
  const correct = level === 1 ? a === L1_ANSWER : level === 2 ? a === L2_ANSWER : a === L3_ANSWER;
  if (!correct) {
    return { state: { ...timed, wrong: { ...timed.wrong, [level]: timed.wrong[level] + 1 } }, result: { ok: false, message: wrongMessage(level, answer) } };
  }
  // Level 3 needs both fragments in hand (they are always earned by solving 1 and 2).
  if (level === 3 && timed.fragments.length < 2) return { state: timed, result: { ok: false, message: "You need both fragments first." } };

  const solved = { ...timed.solved, [level]: true };
  if (level === 3) return { state: { ...timed, solved, status: "won", finishedAt: now }, result: { ok: true, message: "The last tab closes." } };
  const fragments = [...timed.fragments, level === 1 ? FRAGMENT_A : FRAGMENT_B];
  return { state: { ...timed, solved, fragments, level: (level + 1) as LevelId }, result: { ok: true, message: level === 1 ? "Session restored. Fragment A found." : "Password reset. Fragment B found." } };
}

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** The ending text reflects how the player played. */
export function ending(s: GameState): { title: string; lines: string[] } {
  const left = remainingMs(s, s.finishedAt ?? 0);
  const wrong = s.wrong[1] + s.wrong[2] + s.wrong[3];
  const hints = Object.values(s.hints).filter(Boolean).length;
  const lines = [
    "You restored the session and learned the order the tabs were opened (Fragment A).",
    "You decoded the spam email and got the tab values (Fragment B).",
    "You typed 7294 into 'Leave this page?' and the last tab finally closed.",
  ];
  if (left < 60_000) return { title: "Escaped by a whisker", lines };
  if (hints === 0 && wrong === 0) return { title: "Clean escape", lines };
  if (hints >= 2) return { title: "Tabby walked you out", lines };
  return { title: "You broke the loop", lines };
}
