# plan.md

Development plan for Minecraft Conexo. Rules live in `CLAUDE.md`, features and puzzle design in `README.md`.
Last reviewed against the code: 2027-01-02.

Legend: ✅ done · 🟡 partial / in progress · ⬜ not started

## Summary

- A daily puzzle: 16 Minecraft tiles, 4 hidden groups of 4, no lives. Fewer attempts and hints is better.
- No accounts and no database. Puzzles and the item registry are JSON files in the repo, and progress is saved
  in the player's browser.
- Puzzles are made on `/admin/create` or sent by players through `/suggest`. Publishing means pushing to `main`.
- English only. The registry already holds Portuguese and Spanish item names, but the site doesn't show them.

## Current state

### Game
- ✅ Board with selection, attempts, hints and solved groups
- ✅ Progress and tile order saved per puzzle; reworked puzzles reset outdated saves
- ✅ Item tooltip on hover and long press; solved items link to the wiki
- ✅ Fits phones, upright and sideways
- ✅ The puzzle page downloads only its 16 items, not the whole registry
- 🟡 Winning: the last group is revealed like the others, and nothing else happens

### Pages
- ✅ Home: latest released puzzle, archive, suggest, Discord link
- ✅ Archive: calendar with won and in-progress days, without answers or future puzzles
- ✅ Suggest: live preview, item search, drag to reorder, notes; sent to a Google Form
- ✅ Create (dev only): everything in Suggest, plus dates, import, randomizer, and editing past puzzles
- ✅ Registry (dev only): search, add, copy, edit, delete, and filters for missing images and translations

### Content
- 125 puzzles on `main`, from 2026-07-01 to 2026-11-02
- 4,106 registry entries, 779 of them added or edited by hand

## In progress

### Correlation and item organization — 🟡
Waiting for a decision on the usage history mockup.
- 🟡 Item usage history on Create: times used, last use, and a warning when an item repeats too soon
- ⬜ Ideas page to replace the notepad: name, tags, notes and possible items, marking ideas already used
- ⬜ Tags: a theme for each correlation ("Crafted with", "Found in") and a type for each item (mob, block, biome)
- ⬜ List of all previous correlations. Create shows past puzzles, but they can't be searched or filtered
- ⬜ Better randomizer: use unused ideas, avoid recent items, balance item types, never repeat an item

### Missing puzzle images — 🟡
Approach proposed, nothing built.
- ⬜ Show the item name when an image fails to load (today only items without an image link get it)
- ⬜ Keep local copies of the images used in puzzles
- ⬜ Script that reports renamed, replaced or missing wiki images

### Registry updates and translations — 🟡
Approach proposed, nothing built.
- ⬜ `update-registry.ts`: add new pages and fill blank translations without touching manual entries
- ⬜ Fix the scraper: it ignores `llcontinue`, so it can lose translations at the end of a batch
- ⬜ Take names from Minecraft's own language files first, then from the wiki
- ⬜ Show the items used in puzzles first in the registry's "Missing PT/ES" filters

## Known issues

- **Images break when the wiki changes a URL.** Broken on 2027-01-02: `Swamp Hut` and `Yellow Concrete Powder`.
- **New Minecraft updates aren't picked up.** The registry was built on 2026-07-01, so 26.4 content such as
  `Icicle` is missing. `build-registry.ts` can't be rerun, because it drops the manual entries.
- **Missing translations.** Of the 1,067 items used in puzzles, 38 have no Portuguese name and 175 no Spanish
  name. In the whole registry it's 1,195 and 1,936.
- **Missing wiki links.** Each entry stores one link, almost always to the English wiki. Some items have no
  PT/ES page to link to.
- **Suggest can't tell if Google rejected a suggestion**, because Google Forms hides its response.

## Future features

### Game
- ⬜ Winning screen
- ⬜ Share button: number of attempts, website link and one emoji per attempt, like Conexo: the group's color when
  right, ❌ when wrong
- ⬜ Countdown to the next puzzle (released at midnight UTC, 21:00 in Brasília)
- ⬜ Drag to reorder tiles
- ⬜ Animations and sounds: wrong attempt, right attempt, winning effect
- ⬜ Keyboard support
- ⬜ Accessibility: names for screen readers on tiles, and hints and groups that don't rely on color alone
- ⬜ Replay puzzles, keeping the first result
- ⬜ Achievement badges, earned only the first time a puzzle is played
- ⬜ Style or label the special weekly games. Every Wednesday puzzle is one, so the date is enough to tell

Saves don't record when a puzzle was solved or the order of right and wrong attempts. The share result needs the
order and badges may need the date, and neither can be recovered for puzzles already played. Add them early, as
optional fields, so that old saves keep working.

### Portuguese and Spanish
- ⬜ Translate the website's static text
- ⬜ Translate correlations: PT/ES fields on Create, then the existing ones (500 groups, 465 different names)
- ⬜ Item tooltip in the selected language
- ⬜ Handle missing translations and wiki links
- ⬜ Puzzle date format that matches the language
- ⬜ `PuzzleEditor`: search items in the selected language

### PuzzleEditor
- Preview board
  - ⬜ Highlight the tile of the item being edited
  - ⬜ Highlight the group's 4 tiles while dragging it
- `ItemSearch`
  - ⬜ Use `TileImage`, so that results show their overlays
  - ⬜ Show every match in a scrollable list, instead of the first 20
- "?" button
  - ⬜ Explain the group colors and difficulty
  - ⬜ Explain that a missing entry can be pointed out in the notes
  - ⬜ Decide whether to keep the "How to play" section there

### Website
- ⬜ Redesign
  - ⬜ Decide between a Minecraft Conexo site and a hub for several Minecraft games
  - ⬜ Decide on a name, for the hub or to avoid trademark issues with Minecraft and Conexo
  - ⬜ Minecraft theme: group colors (blocks, ores, mobs), buttons like the game's menu or chest inventory,
    animations, logo, background image
- ⬜ About button
- ⬜ Understand SEO. Pages have titles and descriptions, but no sitemap or link preview image

### New modes
- ⬜ Impostor: 3 items from a group and 1 that doesn't belong, spot the wrong one. It can reuse existing groups, but
  the wrong item must not fit the correlation by accident
- ⬜ Practice, maybe later: one group per round, guess the correlation. Typed answers are hard to check, so it
  would need multiple choice

### Infrastructure
- ⬜ Progress across devices. Needs accounts and a database
- ⬜ Create page outside the dev environment. Needs a login, and a way to save without writing to disk
- ⬜ Refactor `RegistryTable`

## Suggested order

1. Fix the two broken images and add the image fallback.
2. Finish the item usage history on Create.
3. Winning screen and share button, saving the solve date and the order of attempts from then on.
4. `update-registry.ts`, which also fills most of the gaps that PT/ES support depends on.
5. Decide on the hub and the name. It affects the redesign, logo, SEO and page addresses.
6. PT/ES support, then the redesign.

Small `PuzzleEditor` items fit anywhere in between.

## Open questions

- Hub or single site, and the name.
- Is the language picked from the browser, with a manual switch, and does it change the page address (`/pt/...`)?
- Until a correlation is translated, is it shown in English, or is the puzzle hidden in that language?
- Would accounts and the online Create page share one database, or would Create commit to GitHub instead?
