# Contract between A and B — "Last Tab" escape room

Game: the player is stuck in a fictional browser ("Loop Browser"). Tabby the 3D cat guides them.
5:00 clock, 3 levels. Level 1 → Fragment A (visit order ▲ ● ★ ◆). Level 2 → Fragment B (▲=7 ●=2 ★=9 ◆=4).
Level 3 combines them → exit code 7294.

Shared types: `lib/game/types.ts`. Puzzle content: `lib/game/puzzles.ts`. Rules: `lib/game/engine.ts`
(all owner A; B imports, never edits). The engine decides every answer and checks the clock; levels never decide a win.

| Piece | Owner | File | Exports / props |
|---|---|---|---|
| Game rules | A | `lib/game/engine.ts` | `submit(state, level, answer, now)`, `start`, `tick`, `restart`, `HINTS`, … |
| Game shell (browser chrome, clock, fragments, hint button, endings, Tabby) | A | `app/page.tsx`, `components/game/**` | — |
| Level 3 "Leave this page?" | A | `components/game/Level3.tsx` | `Level3(props: LevelProps)` |
| Level 1 "Restore session" | B | `components/b/levels/Level1.tsx` (+ `Level1.module.css`) | `export function Level1(props: LevelProps)` |
| Level 2 "Inbox" | B | `components/b/levels/Level2.tsx` (+ `Level2.module.css`) | `export function Level2(props: LevelProps)` |

## LevelProps (from `lib/game/types.ts`)

```ts
interface LevelProps {
  disabled: boolean;                               // time up / game over: disable every control
  onSubmit: (answer: string) => SubmitResult;      // { ok, message } — show message in an aria-live area
  onClue: (clueId: string) => void;                // call when the hidden clue is opened
}
```

- The shell owns the hint button + hint text, the clock, the level number and the fragments tray. Levels do not show them.
- The shell renders a level inside a dark "page" area (full width of the browser window, min-height ~480px).
- On restart the shell remounts the level (`key`), so keep state inside the component only.
- Level 1 answer: tab ids in the chosen order joined by commas (`"home,mail,news,shop"`). Clue id: `"l1-history"`.
- Level 2 answer: the reset word typed by the player. Clue id: `"l2-spam"` (when the Spam email is opened).
