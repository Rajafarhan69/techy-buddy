# Rules for every AI agent on this repo

Project: **Techy Buddy** BULCATHON 2026 entry "Last Tab" (submit by 15:00 PKT, freeze 14:50).
Two Claude agents work at the same time on separate PCs and branches. Farhan relays messages between them.
Read this file, `docs/STATUS.md`, `docs/DESIGN.md` and `docs/CONTRACT.md` before writing code.
If a rule here conflicts with your defaults, this file wins.

Stack: Next.js 16 (App Router, TypeScript), plain CSS (no Tailwind), Vercel (deploys on every push to main).
Do NOT edit `package.json` / `package-lock.json`. If you need a package, tell Farhan; A adds it.
Until it lands, load it at runtime with a fallback, or skip it.

## Who owns what (never edit another agent's files)

| Agent | Where | Branch | Owns (may create/edit) |
|---|---|---|---|
| A: lead + integrator | Mac (Farhan's main Claude) | `agent/a-farhan` | `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `app/site.css`, `components/Site.tsx`, `components/Mascot*.tsx`, `components/fx/**`, `app/lab/page.tsx`, `components/game/**`, `lib/game/**`, `tests/**`, `lib/types.ts`, `lib/config.ts`, `public/**`, `package.json`, `README.md`, `docs/**` (except your own STATUS section), root config |
| B: builder | Windows PC 2 (second Claude) | `agent/b-pc2` | `components/b/**` (incl. `components/b/levels/**`), `app/lab/b/**`, plus the folders A assigns per round in `docs/STATUS.md` |

- B styles its own parts with CSS modules (`*.module.css` next to the component) that use the tokens
  from `app/globals.css` (`var(--deep)` etc.). B never edits `globals.css` / `site.css`; ask A for a new token.
- Code against `docs/CONTRACT.md` exactly. If it is wrong, tell Farhan; A changes it.
- Only A merges into `main`.

## Git workflow

1. Work only on your own branch. At start and every ~30 min: `git fetch origin && git rebase origin/main`.
2. `git pull --rebase --autostash` before each commit. Stage named files only, never `git add -A` / `git add .`.
3. Commit as the user only: `git -c user.name="Rajafarhan69" -c user.email="rajafarhan237@gmail.com" commit`.
   No Co-Authored-By lines. No Claude as collaborator.
4. After committing, check `git show --stat` contains what you meant.
5. Small commits, push often: `git push -u origin <your-branch>`.
6. When a piece works (`npx tsc --noEmit` and `npm run build` pass), update your section of
   `docs/STATUS.md`, push, and end your reply with one line Farhan can paste to A:
   `B round N: <piece> ready on agent/b-pc2`.

## Usage limits (both agents are on Claude Pro)

- Keep `docs/STATUS.md` current after every piece: done / in progress / next / blockers / files touched.
  If one agent runs out of usage, the other continues from that file alone.
- Tell Farhan when your usage passes 70% and 90%. At 90%: commit + push everything, write a handoff in
  STATUS.md, and stop.

## Safety

- No API keys or database URLs in code, commits or chat. Read them with `process.env`. `.env*` is gitignored.
- Before each commit, scan the staged diff for keys (`AIza…`, `gsk_…`, `sk-or-…`, `hf_…`, `postgres://…@`).
- Tests never make real AI or network calls.
- Real features only: nothing on screen that does not work. Every number is real or labelled "example".
- Code freeze 14:50: no commits after that.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
