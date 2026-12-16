# Contract between A and B

Shared types live in `lib/types.ts` (owner A). B imports them; B never redefines them.
A fills this in at 11:00 once the task is known: page routes, component names and props, data shapes.

| Piece | Owner | File | Exports / props |
|---|---|---|---|
| Header + footer | A | `components/Site.tsx` | `SiteNav()`, `SiteFooter()` |
| Mascot | A | `components/Mascot.tsx` | `Mascot({ mood, look, wave, size, prop })`, `MascotIcon({ size })`, `type MascotMood` |
| Interactive mascot | A | `components/MascotStage.tsx` | `MascotStage({ lines: { mood, text }[], size })` |
