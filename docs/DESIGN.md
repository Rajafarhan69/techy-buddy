# Design rules (both agents follow exactly)

Base look: Parhai Buddy style. A updates this file once Farhan's reference sites are studied.

- **Font:** Satoshi everywhere (loaded in `app/layout.tsx`). Headings weight 900, letter-spacing -0.02em.
- **Colours:** use only the CSS variables in `app/globals.css`. Page `--mist`, text `--ink`, buttons and
  headings `--deep` (forest), dark sections `--board`, one highlight on dark `--gold`, marker highlight `--aqua`,
  pastel tiles `--light` (mint), `--butter`, `--sky`, `--peach`, `--lavender`. `--red` only for real errors.
- **Shapes:** white cards, 28px corners, `box-shadow: var(--shadow)`; pill buttons (999px radius, 44–52px tall).
  Forest pill = main action, white pill = second action.
- **Glass:** class `glass` for floating bars (frosted white, blur 22px).
- **Mascot:** the full 3D `Mascot3D` (see docs/ELEMENTS.md), re-themed to the project. The small SVG `<Mascot mood=… />` from `components/Mascot.tsx` is only for tiny icons. Moods: idle, happy, thinking,
  worried, love. Map to state: loading → thinking, error → worried, success → love, welcome → happy.
  Use it in empty, loading, error and success states. Never draw a different mascot.
- **Motion:** soft (rise/pop/float, `var(--ease)`), hover lift on cards, press scale .98 on buttons.
  Always respect `prefers-reduced-motion`.
- **Responsive:** must work at 1440px and 375px with no sideways scroll.
- **Words:** short, plain, warm. English with small Roman Urdu touches where natural.
- **Never:** purple/blue gradient heroes, sparkle ✨ icons, "Unlock the power of AI", "Revolutionize",
  "Seamless", stock photos, fake dashboards or numbers, lorem ipsum, accent stripes on card edges,
  underline bars under titles, emoji-stuffed headings, dark text on dark cards, tick-mark emojis.
