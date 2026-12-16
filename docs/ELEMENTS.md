# Element library (built before the task; reuse what fits)

Every element is a self-contained component with props, works at 1440px and 375px, respects
`prefers-reduced-motion`, and has a demo on the lab pages: `/lab` (A) and `/lab/b` (B).

Fonts (CSS vars in `app/globals.css`): `--f-clean` General Sans, `--f-tech` Clash Display,
`--f-play` Lilita One, default Satoshi. Palettes: forest/mint (default), `--night*` + `--glow`
(ZeBeyond dark), `--navy` + `--electric` (3D site).
Packages available: `three`, `@react-three/fiber`, `@react-three/drei`, `motion` (import from "motion/react").

## A (Mac) builds in `components/fx/**`, demo in `app/lab/page.tsx`

| Element | From | What it does |
|---|---|---|
| `GlassHelix` | 3D Website | Real 3D glass helix (three.js transmission), slowly turns, tilts toward the pointer |
| `Preloader` | Lodge | Full-screen loader: % counter 0→100 and a line tracing the frame, then reveals the page |
| `ScrollWords` | ZeBeyond | Paragraph whose words light up one by one (grey → ink/mint) as you scroll |
| `BounceTitle` | Chillo | Big headline whose letters drop in and wobble; re-animates when the text changes |
| `SpinBadge` | Chillo | Circular rotating text ring with an arrow/icon in the middle |
| `FlavorSwitch` | Chillo | Carousel: prev/next swaps the hero object and recolours the whole section |
| `MascotGuide` | Nixtio | Buddy walks to and points at a tilted "tag" CTA when it scrolls into view |
| `Magnetic` | all | Wrapper: buttons pull slightly toward the cursor |
| `TiltCard` | all | 3D hover tilt with a moving light glare |
| `Reveal` | all | Slides/fades children in once on scroll (`from` up/left/right/zoom, `delay` for stagger) |
| `FloatLayer` | Chillo | Floating decorations that drift and move with the mouse at different depths |
| `Cursor` | all | Custom dot + lagging ring that grows over links/buttons (mouse only) |
| `Marker` | Parhai Buddy | Highlight / strike / underline that draws itself when visible |

## The 3D mascot (A) — `components/fx/Mascot3D.tsx`, playground `/lab/mascot`

Full real-time 3D vinyl-toy character built from shapes (no model files, nothing to download).
Alive: breathes, blinks, wags tail, head + body turn toward the mouse anywhere on the page, ears perk and
it smiles on hover, tap = jump + wave + new mood (`onPoke` callback for speech bubbles).
Re-theme per project with props, or build a new character on the same rig:
`palette` (body/belly/accent/inner/dark; presets in `PALETTES`), `ears` fox|cat|dog|bear,
`accessory` bandana|scarf|glasses|apron|none, `mood` idle|happy|thinking|wow|sad.
Load it client-only: `dynamic(() => import(...).then(m => m.Mascot3D), { ssr: false })`.
The old flat SVG `Mascot` stays only as a small icon fallback.

## B (PC 2) builds in `components/b/**`, demo in `app/lab/b/page.tsx`

| Element | From | What it does |
|---|---|---|
| `GridHero` | Recruitment | Full-bleed image hero split by thin grid lines; stat block, avatar stack, cream video card with play button |
| `IsoFlow` | ZeBeyond | Slanted (parallelogram) step cards connected by lines; active step glows mint, auto-advances |
| `SCurveChart` | ZeBeyond | SVG S-curve that draws itself on scroll; labelled icons sit along the curve |
| `BookingCard` | Lodge | Glass card: title, two date fields, check-in/out, price, guests, full-width button |
| `IconTiles` | ZeBeyond | Row of dark category tiles with icon + label; hover glow and lift |
| `StatGrid` | ZeBeyond | Bordered grid of big numbers with small labels; numbers count up on view |
| `LogoMarquee` | 3D Website | Endless scrolling strip of logos/words, pauses on hover |
| `ThinBigTitle` | Lodge | Huge thin headline where one line is faded (e.g. "Nature's / Perfect / Hideaways") |
