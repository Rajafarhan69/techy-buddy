# Status (both agents update this after every piece)

Clock: BULCATHON 2026 · submit by 15:00 PKT · freeze 14:50 · live link: https://techy-buddy.vercel.app (deploys on every push to main)

## Task
BULCATHON 2026 "Escape the Internet": web escape room in a fictional browser, 5:00 single countdown, 3 linked levels
(L1 + L2 each give a fragment, L3 needs both), hidden clue + optional hint per level, locks, wrong-answer feedback,
win + timeout endings, restart resets all. Touch + keyboard, colour paired with symbols. Marks: gameplay 25, UI/a11y 25,
creativity 20, puzzle logic 15, tool use 10, demo 5. Submit: public link, repo + README (setup, tools, credits), private solution key.
Our game: "Last Tab" with Tabby the 3D cat. Contract: `docs/CONTRACT.md`. Rules + tests: `lib/game/engine.ts`, `npm test`.

## A (Mac, agent/a-farhan)
- Done: game contract, puzzle data, engine + 7 rule tests (npm test)
- Done: game shell (browser chrome, sticky clock, hints, fragments, Tabby, endings) + Level 3; B's Level1/Level2 merged and played through; README
- Private solution key: outside the repo (A's notes folder), Farhan sends it to judges
- Done: B round 2 merged; app shows only the game
- In progress: —
- Next: final live check, Farhan records timeout clip, submission
- Blockers: —
- Usage: 15% of 5-hour window at 13:00, weekly 30%

## B (PC 2, agent/b-pc2)
- Owns Round 1: `components/b/levels/**` (Level1, Level2)
- Done: Round 1 `components/b/levels/Level1.tsx` + `Level2.tsx` (+ CSS modules, shared `Feedback.tsx` live box
  "Correct"/"Not yet" + engine message).
  - Level1: drag (mouse anywhere on card, touch via the grip, window pointer listeners), arrow keys on a focused card,
    ‹ › buttons; position changes announced in a hidden live region. History = mini toolbar button or "h" key
    (ignored in inputs) → onClue("l1-history"). Submits ids joined by commas.
  - Level2: folders (tabs on top under 640px), list, reader; opening e5 → onClue("l2-spam"). Decoder ring = alphabet
    mapping with −/+ shift only. Reset form (Enter works), value kept after a wrong try.
  - Checked: keyboard, mouse drag, correct + wrong answers, disabled (no enabled control, cards not focusable),
    1440 + 375 (no sideways scroll, all controls ≥44px). Touch drag not tested on a real phone.
  - tsc, npm test (7/7), build pass.
- Done: Round 2 polish. Both levels now size by their own width (CSS container queries), not the window.
  Level1: History panel solid #0E1628 + mint border, z-index 20; tab cards 2x2 when the level is under 1100px
  (4 across only when they fit), titles may wrap to 2 lines. Level2: folders 150px, list 260px, reader takes the
  rest (530px in the shell at 1440); focus returns to the Reset word field after a wrong try. Checked inside the
  real game at 1440 and 375 (no sideways scroll); tsc, npm test 7/7, build pass.
- Done: Round 3 endings in `components/b/endings/` (not wired in; A wires them). `EscapeScene({ loops })`: tabs close
  home → mail → news → shop, mint door opens, light spills, "Connection closed. You are out." + "Fake exits tried: N"
  when loops > 0 (~2.6 s, once). `LoopScene()`: address bar types loop://home, reload icon turns, clears, repeats;
  "Reloads: N" counter. Both 100% wide, max 640px, 220px tall, role="img" + aria-label, motion/react, reduced motion
  = final/static frame. Tried inside the game via a local-only Game.tsx import (not committed): win and timeout at
  700 and 375 px, no sideways scroll. Suggested spot: right under the end title. Reduced-motion path not tried in a browser.
- Done: QA pass on the live site, keyboard at 1440 + phone emulation at 375 (list sent to A through Farhan).
- Done: Round 4. QA re-check on live (5de8ec2): 5 of 6 fixed (focus after Start/solves, L3 dialog modal + Escape,
  44px buttons, all tabs + "+" on phone, Go home/Log out count). Still open: at 375 the intro title "THE LAST TAB"
  (64px) ends at 385px, last "B" clipped. Both endings play, no console errors.
  `components/b/MonsterLine.tsx` ({ text }): dark bubble, tail on the right, types ~25 ms/letter on each text change,
  whole line at once with reduced motion, aria-live polite (full line read once). Not wired in. tsc, test 7/7, build pass.
- Done: Round 5 sounds. `components/b/sfx.ts`: play(name) for heartbeat, static, clang, tick, wrong, right, win, lose,
  click; all Web Audio synthesis (no files), one lazy AudioContext, master gain 0.25, try/catch everywhere;
  setMuted/isMuted saved in localStorage "lt-muted" (default on). `components/b/SoundToggle.tsx`: 44px round mute
  button (aria-pressed = muted). Not wired in. tsc, test 7/7, build pass; sounds not listened to on PC 2.
- In progress: — (stopped for freeze)
- Next: —
- Blockers: —
- Usage: B cannot read its own meter; Farhan checks Settings → Usage on PC 2

## Handoff notes (write here if you stop for usage limits)
