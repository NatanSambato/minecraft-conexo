# CLAUDE.md

@AGENTS.md

Minecraft Conexo: a daily puzzle game where players find 4 groups of 4 Minecraft items. Next.js 16 (App
Router), React 19, TypeScript, Tailwind 4, Zustand. Deployed on Vercel, with no database: puzzles and the item
registry are JSON files in the repo, and player progress lives in localStorage.

It is a Minecraft version of [Conexo](https://conexo.ws/), which follows the Connecting Wall from BBC's _Only
Connect_. It is **not** a version of NYT Connections, so don't suggest or add Connections rules such as limited
lives or "one away" messages. Players have unlimited attempts, and every guess counts as one, even a repeated one.

- `README.md`: features, puzzle design (tells, decoys, difficulty) and the admin pages. Don't edit it unless
  asked. If a change adds an actual new feature (e.g. pt/es support), or makes a line in it wrong or incomplete
  for players, suggest the new wording in your reply, as the smallest edit that matches the length and style of
  the lines around it. Skip internal changes and small behavior tweaks.
- `plan.md`: current state, work in progress, known issues and future features. Update it in the same PR when an
  item is done.
- `src/app/data/puzzles/YYYY-MM-DD.json`: one puzzle per file.
- `src/app/data/registry.json`: image, wiki link and pt/es names for about 4,100 items. It is large; search it,
  don't read it whole.
- `src/store/gameStore.ts`: game state and rules. `src/types/index.ts`: shared types.

## Commands
- `npm run lint` and `npm run build` must pass before every commit that touches code. The build also type-checks.
- `npm run dev` starts the site on http://localhost:3000. `/admin/create` and `/admin/registry` only work here.
- No automated tests; verify by hand by playing a puzzle at `/YYYY-MM-DD`.
- Do not run `scripts/build-registry.ts` over the existing registry. It rebuilds the file from scratch and
  drops every hand-made (`_manual`) entry.

## Puzzles
- The file name matches `date`. `id` is unique (a duplicate makes `getAllPuzzles` throw); a new puzzle takes
  the highest `id` + 1.
- Exactly 4 groups with ids 1 to 4, in the order yellow, green, blue, purple (easiest to hardest), with 4 items
  each. No item appears twice in a puzzle.
- Every item name matches a `registry.json` key, including suffixes such as `Jungle Door (item)`. If one is
  missing, add it to the registry with `_manual: true`. Enchantments get their tile from
  `src/lib/enchantments.ts` instead of a registry image.
- When you rework the items of a puzzle that is already released, add its `id` to
  `src/app/data/overhauledPuzzles.json`, so that outdated saved progress is reset.
- Puzzles are released by UTC date (`getTodaysDate`). Never expose a future puzzle without `PREVIEW_KEY` or
  `NEXT_PUBLIC_SHOW_UNRELEASED_PUZZLES`.

## Rules
- `src/lib/puzzles.ts` uses `fs`, so import it only from server code. Pages load the data and pass it to client
  components as props.
- Admin pages and `/api/admin/*` routes write to disk. Each one must keep its `NODE_ENV === "development"` guard.
- Game rules go in `gameStore`, not in components. Reading and writing saved progress goes through
  `src/hooks/useProgress.ts`.
- Changing the shape of `SavedProgress` can break players' saves. Handle missing fields in old saves; bumping
  `STORAGE_VERSION` discards everyone's progress, so ask first.
- Look up images, links and translations through `src/lib/registry.ts`, never by indexing the JSON directly.
- `/suggest` and `/admin/create` share `PuzzleEditor`. Check both when you change it.
- Keep `images.unoptimized` in `next.config.ts`; it avoids the Vercel image quota.
- Components used by one route go in that route's `components/` folder; shared ones go in `src/components/`.
  The ones that only the puzzle editor uses go in `src/components/editor/`. Import with the `@/` alias.

## Git
- Work on a branch and open a PR into `main`. Never commit to `main` directly.
- Puzzle content uses `puzzle: <summary>` with the date, e.g. `puzzle: add 2026-11-02` or
  `puzzle: fix 2026-10-29 item`.
- Every other commit message and PR title uses Conventional Commits with **both a type and a scope**:
  `<type>(<scope>): <summary in the imperative>`, e.g. `feat(editor): add randomize group button`.
- Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `style`, `build`, `ci`, `chore`.
- Scopes:
  - `board`: game page, tiles, hints, `gameStore`
  - `progress`: saved progress and overhaul checks
  - `calendar`: archive page
  - `editor`: `PuzzleEditor`/`PuzzleForm`, shared by `/suggest` and `/admin/create`
  - `create`, `suggest`: what is specific to one of those pages
  - `registry`: `registry.json`, its admin page and API, `scripts/`
  - `home`: home page
  - `deps`, `config`, `readme`, `plan`, `claude`: dependencies, tooling and Next.js config, `README.md`, `plan.md`,
    this file
- If nothing fits, add a short lowercase scope and list it here in the same PR. If a change spans several
  scopes, split the commits where you can; otherwise use the scope of the main change.
- Commits are authored as the repo owner, not as Claude. Set the author on every commit, e.g.
  `git -c user.name="NatanSambato" -c user.email="32022776+NatanSambato@users.noreply.github.com" commit ...`,
  and keep Claude as a `Co-Authored-By:` trailer.
- Everything is written in English.
