// Puzzle content the levels render (owner: A). Answers are checked in engine.ts.
import type { Sym } from "./types";

export const SYMBOLS: Record<Sym, { char: string; name: string; color: string }> = {
  tri: { char: "▲", name: "Triangle", color: "#F2C14E" },
  dot: { char: "●", name: "Circle", color: "#5EE6B0" },
  star: { char: "★", name: "Star", color: "#FF8A65" },
  dia: { char: "◆", name: "Diamond", color: "#7FB2FF" },
};

// ---------- Level 1: "Restore session" (arrange) ----------
// The tabs start in this (wrong) order. The player must put them in the order they were FIRST OPENED.
// The clue is the browser History, which lists each visit time (newest first, like a real browser).
// Answer sent to onSubmit: the tab ids in the chosen order joined by commas, e.g. "home,mail,news,shop".
export interface L1Tab { id: string; title: string; url: string; sym: Sym; openedAt: string }
export const L1_TABS: L1Tab[] = [
  { id: "news", title: "Daily Loop News", url: "loop://news", sym: "star", openedAt: "10:42" },
  { id: "shop", title: "Cart (1 item)", url: "loop://shop", sym: "dia", openedAt: "10:57" },
  { id: "home", title: "Home", url: "loop://home", sym: "tri", openedAt: "09:15" },
  { id: "mail", title: "Inbox (3)", url: "loop://mail", sym: "dot", openedAt: "09:48" },
];
/** History panel rows, newest first (this is how a browser shows it). */
export const L1_HISTORY = [...L1_TABS].sort((a, b) => b.openedAt.localeCompare(a.openedAt));

// ---------- Level 2: "Password reset" (decode) ----------
// The reset email sits in the Spam folder. Its body is shifted 3 letters forward (A->D).
// Decoded: "YOUR RESET WORD IS COOKIE". Answer sent to onSubmit: the reset word ("cookie", any case).
export interface Email { id: string; folder: "inbox" | "spam"; from: string; subject: string; time: string; body: string[]; footer?: string }
export const L2_EMAILS: Email[] = [
  { id: "e1", folder: "inbox", from: "Loop Browser", subject: "Welcome back! (again)", time: "11:58",
    body: ["Welcome back to the Last Tab.", "Every exit takes you home. Isn't that nice?"] },
  { id: "e2", folder: "inbox", from: "Account Security", subject: "We sent your reset email", time: "11:40",
    body: ["You asked to reset your password.", "Didn't get the email? Our filter is very strict. Check the Spam folder."] },
  { id: "e3", folder: "inbox", from: "Daily Loop News", subject: "Breaking: tab refuses to close", time: "10:42",
    body: ["Experts say the tab is 'fine' and 'definitely not watching you'."] },
  { id: "e4", folder: "spam", from: "WIN-A-PRIZE", subject: "You are visitor 1,000,000!!", time: "09:02",
    body: ["Click here to claim nothing at all."] },
  { id: "e5", folder: "spam", from: "Account Security", subject: "Your password reset", time: "11:41",
    body: ["BRXU UHVHW ZRUG LV FRRNLH"],
    footer: "Security note: every letter in this email was moved 3 places forward in the alphabet (A→D, B→E, C→F). Type the reset word on the Reset page." },
];
export const L2_SHIFT = 3;

// ---------- Level 3: "Leave this page?" (combine both fragments) ----------
export const L3_PROMPT = "Exit code = the value of each tab, written in the order the tabs were first opened.";
