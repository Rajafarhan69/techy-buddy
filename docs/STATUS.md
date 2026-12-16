# Status (both agents update this after every piece)

Clock: BULCATHON 2026 · submit by 15:00 PKT · freeze 14:50 · live link: https://techy-buddy.vercel.app (deploys on every push to main)

## Task
BULCATHON 2026 "Escape the Internet": web escape room in a fictional browser, 5:00 single countdown, 3 linked levels
(L1 + L2 each give a fragment, L3 needs both), hidden clue + optional hint per level, locks, wrong-answer feedback,
win + timeout endings, restart resets all. Touch + keyboard, colour paired with symbols. Marks: gameplay 25, UI/a11y 25,
creativity 20, puzzle logic 15, tool use 10, demo 5. Submit: public link, repo + README (setup, tools, credits), private solution key.
Our game: "Last Tab" with Tabby the 3D cat. Contract: `docs/CONTRACT.md`. Rules + tests: `lib/game/engine.ts`, `npm test`.

## A (Mac, agent/a-farhan)
- Done: starter kit (Next.js 16, design tokens, glass header, 3D mascot, team docs)
- Done: Round 0 fx elements on /lab — GlassHelix, Preloader, ScrollWords, BounceTitle, SpinBadge, FlavorSwitch + Can, MascotGuide, Magnetic, TiltCard, Reveal, FloatLayer, Cursor, Marker (checked 1440 + 375)
- Done: full 3D mascot `Mascot3D` + playground /lab/mascot (re-theme with palette/ears/accessory/mood); Vercel live
- Done: merged B round 0 into main (tsc + build pass, /lab/b checked 1440 + 375, no console errors)
- Done: game contract, puzzle data, engine + 7 rule tests (npm test)
- Done: game shell (browser chrome, sticky clock, hints, fragments, Tabby, endings) + Level 3; B's Level1/Level2 merged and played through; README
- Private solution key: outside the repo (A's notes folder), Farhan sends it to judges
- In progress: polish + B round 2
- Next: final live check, Farhan records timeout clip, submission
- Blockers: —
- Usage: 43% of 5-hour window at 09:58 (resets 10:10), weekly 28%

## B (PC 2, agent/b-pc2)
- Owns Round 1: `components/b/levels/**` (Level1, Level2) + `app/lab/b/**`
- Done: Round 0 elements on /lab/b (all in `components/b/`, CSS module next to each): GridHero, IsoFlow, SCurveChart,
  BookingCard, StatGrid, IconTiles (+ `tileIcons` inline SVG set), LogoMarquee, ThinBigTitle. Shared hook `useInView.ts`
  (+ `reducedMotion()`), lab layout CSS `lab.module.css`. tsc + build pass; checked 1440 and 375 (no sideways scroll).
- Notes for A: GridHero play button only renders when `card.href` is set. BookingCard "Reserve" shows a local
  "held" summary (no network). StatGrid demo uses real numbers about this build; GridHero demo numbers say "Example".
- Done: Round 1 `components/b/levels/Level1.tsx` + `Level2.tsx` (+ CSS modules, shared `Feedback.tsx` live box
  "Correct"/"Not yet" + engine message). Demo with the real engine at /lab/b/levels ("Time is up" checkbox = disabled).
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
- In progress: —
- Next: whatever A sends
- Blockers: —
- Usage: B cannot read its own meter; Farhan checks Settings → Usage on PC 2

## Handoff notes (write here if you stop for usage limits)
