# The Last Tab: Escape the Internet

**Demo video:** https://www.loom.com/share/c588df82666f4ad39b5f6d1a17d40000

BULCATHON 2026 web-development entry by team **Techy Buddy**.

**Play:** https://techy-buddy.vercel.app (no login, no payment, works on phone and desktop)

The last tab will not close. Every back button, link and exit brings you back to the same page.
You have **five minutes** to break the loop. Tabby, a 3D cat who lives in the browser, keeps you company.

## How the game works

| Level | Browser element | Puzzle mechanic | You earn |
|---|---|---|---|
| 1 · Restore session | Tab cards + the browser History | **Arrange**: put the crashed tabs back in the order they were first opened | Fragment A |
| 2 · Inbox | Webmail with Inbox and Spam folders | **Decode**: a shifted-letter message, with a decoder ring on the page | Fragment B |
| 3 · Leave this page? | The "Leave this page?" dialog | **Combine**: use both fragments to build the 4-digit exit code | The way out |

- One 05:00 clock starts only when you press **Start** and runs across all three levels.
- Each level hides a clue in an ordinary browser thing and has a separate optional **Hint** button (a nudge, never the answer).
- Levels 2 and 3 stay locked until the level before is solved. Wrong answers give specific feedback and never take away fragments.
- Fragments stay visible in the side panel.
- Escape in time and the clock stops. The ending names how you escaped and shows your time, wrong tries, hints and clues.
- At 00:00 a timeout screen replaces the puzzles. Every answer is checked against the clock first, so a late answer can never win.
- **Restart** resets the clock, clears fragments, clues and hints, and locks levels 2 and 3 again.

Controls: tap or click on any device. On a keyboard: Tab / Shift+Tab to move, Enter to press, arrow keys to move a
focused tab card in Level 1, and the `h` key to open History. Every colour is paired with a symbol and its name
(▲ Triangle, ● Circle, ★ Star, ◆ Diamond). The clock turns amber under one minute and red with the word "hurry" under 30 seconds.

## One game rule, in code

All rules live in one pure file, `lib/game/engine.ts`. The screens never decide a win.
`submit(state, level, answer, now)` first runs `tick()`: at or after 00:00 the game becomes `timeout`, so a correct
answer submitted late returns "Time is up" and never a win. It also rejects locked levels and keeps earned fragments on
a wrong answer. The tests in `tests/engine.test.mjs` cover the clock, locks, wrong answers, both endings and restart.

## Changes we made and tested (process)

1. **Timer hidden on phones.** At 375px the clock scrolled out of view while solving. We made the browser bar
   (tabs, clock, level, hint) sticky. Checked at 375px: the clock stays at the top while you scroll.
2. **Clue tracking warning.** Opening History with the `h` key reported the clue during a React state update, which
   React warned about. The shell now records clues one tick later (`queueMicrotask`). Checked: no warning, "Clues found 1 of 3".
3. **Date during prerender.** Next.js 16 refused `Date.now()` in the first render. The clock now reads the time only when
   Start is pressed.

The full history is in the git log of this repository.

## Run it yourself

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # game rule tests (no network)
npm run build
```

## Tools and credits

- Next.js 16 (App Router, TypeScript), plain CSS, deployed on Vercel.
- three.js, @react-three/fiber, @react-three/drei for the 3D cat (built from simple shapes in code, no model files).
- motion for small animations. Fonts: Satoshi, General Sans, Clash Display (Fontshare), Lilita One (Google Fonts).
- Built with AI coding agents (Claude Code) working on two branches, with file ownership in `AGENTS.md`.
- No reused games, images or sound assets. The game's story, puzzles, levels, rules and text were made during the competition.

## Image credits
Level 1 tab photos are from [Unsplash](https://unsplash.com) under the free Unsplash License:
[newspapers](https://unsplash.com/photos/R-js25Pv1LQ), [shopping cart](https://unsplash.com/photos/CZtK_E89omo),
[front door](https://unsplash.com/photos/dJycgkec2p0), [envelope](https://unsplash.com/photos/rKluCY7dPN4).
Icons: Google Material Symbols (Apache 2.0).
