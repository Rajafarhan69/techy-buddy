// Game rule tests. Run: npm test  (node's own test runner, no network)
import { test } from "node:test";
import assert from "node:assert/strict";
import { initialState, start, submit, tick, restart, remainingMs, takeHint, GAME_MS, isUnlocked } from "../lib/game/engine.ts";

const T0 = 1_000_000;
const play = () => start(initialState(), T0);

test("clock starts only on Start and runs 5:00", () => {
  const s = initialState();
  assert.equal(s.status, "intro");
  assert.equal(remainingMs(s, T0 + 99_000), GAME_MS);
  const p = play();
  assert.equal(remainingMs(p, T0 + 60_000), GAME_MS - 60_000);
});

test("levels 2 and 3 are locked until the one before is solved", () => {
  const p = play();
  assert.equal(isUnlocked(p, 2), false);
  assert.equal(submit(p, 2, "cookie", T0 + 1).result.ok, false);
  assert.equal(submit(p, 3, "7294", T0 + 1).result.ok, false);
});

test("wrong answer gives feedback and keeps fragments", () => {
  let s = submit(play(), 1, "home,mail,news,shop", T0 + 1000).state;
  assert.equal(s.fragments.length, 1);
  const r = submit(s, 2, "frrnlh", T0 + 2000);
  assert.equal(r.result.ok, false);
  assert.match(r.result.message, /scrambled/);
  assert.equal(r.state.fragments.length, 1);
  assert.equal(r.state.wrong[2], 1);
  s = submit(r.state, 2, " Cookie ", T0 + 3000).state;
  assert.equal(s.fragments.length, 2);
  assert.equal(s.level, 3);
});

test("full escape stops the clock", () => {
  let s = play();
  s = submit(s, 1, "home,mail,news,shop", T0 + 1000).state;
  s = submit(s, 2, "cookie", T0 + 2000).state;
  assert.match(submit(s, 3, "2794", T0 + 2500).result.message, /wrong order/);
  s = submit(s, 3, "7294", T0 + 3000).state;
  assert.equal(s.status, "won");
  assert.equal(remainingMs(s, T0 + 200_000), GAME_MS - 3000);
});

test("at 00:00 it times out and a correct answer never wins", () => {
  let s = submit(play(), 1, "home,mail,news,shop", T0 + 1000).state;
  s = submit(s, 2, "cookie", T0 + 2000).state;
  assert.equal(tick(s, T0 + GAME_MS).status, "timeout");
  const late = submit(s, 3, "7294", T0 + GAME_MS);
  assert.equal(late.result.ok, false);
  assert.equal(late.state.status, "timeout");
  assert.equal(submit(late.state, 3, "7294", T0 + GAME_MS + 5).state.status, "timeout");
});

test("restart clears clock, fragments, hints and relocks", () => {
  let s = submit(play(), 1, "home,mail,news,shop", T0 + 1000).state;
  s = takeHint(s, 2);
  const r = restart();
  assert.equal(r.status, "intro");
  assert.equal(r.fragments.length, 0);
  assert.equal(r.hints[2], false);
  assert.equal(r.endsAt, null);
  assert.equal(isUnlocked(r, 2), false);
});

test("level 1 feedback counts tabs in place", () => {
  const r = submit(play(), 1, "news,shop,home,mail", T0 + 1);
  assert.match(r.result.message, /0 of 4/);
});
