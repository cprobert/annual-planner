# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A read-only, whole-year view of one Google Calendar: Svelte 5 (runes), TypeScript and Vite, built to static files with no server. `README.md` covers Google and Netlify setup for users.

## Commands

```sh
npm run dev      # http://localhost:5187
npm run check    # svelte-check; there is no separate linter
npm test         # vitest, once
npm run build    # to dist/
npx vitest run tests/layout.test.ts -t "keeping the lane"   # one file, one test
```

- The dev port is fixed because Google only accepts sign-in from registered origins. Vite also refuses a second dev server in this folder; to test another configuration, build to a different `--outDir` and serve that.
- `npm run check` must finish with no warnings as well as no errors: it reports deprecated Svelte syntax such as `class:` directives and `{@const}`.
- TypeScript is pinned to 6 because svelte-check's support for 7 is experimental.

## Working on a branch

`/branch-open`, `/branch-pulse`, `/branch-close` and `/branch-merged` (in `.claude/skills/`) cover a change from start to finish. Changes reach `main` through a pull request, which the user merges. Each branch's brief lives in `.claude/branches/`, which git ignores because the repository is public: never commit one. There is no CI, so `/branch-close` is where the checks happen.

## Live and sample modes

`App.svelte` is `live` only when both `VITE_GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CALENDAR_ID` are set (locally in the ignored `.env.local`, on Netlify as environment variables). Otherwise it shows `src/lib/sample.ts`, which opens on 2027. To get sample mode when `.env.local` exists, blank both in the shell:

```sh
VITE_GOOGLE_CLIENT_ID= VITE_GOOGLE_CALENDAR_ID= npx vite build --outDir <dir>
```

The repository is public, so sample events, tests and the screenshots in `docs/` must only use made-up events.

## Data flow

`auth.ts` (token) → `google.ts` (`fetchYear`, `toPlannerEvent`) → `PlannerEvent` → `layout.ts` (`layoutYear`) → `Month.svelte`.

- **`PlannerEvent` dates are plain `YYYY-MM-DD` strings with an inclusive `end`**, compared as strings. Google's all-day end dates are exclusive, and `toPlannerEvent` is the only place that converts them. Timed events under 24 hours belong to the day they start.
- **There is no time zone arithmetic.** `fetchYear` asks Google to return times in `TIME_ZONE`, and the code slices the strings. Date helpers work in UTC, except `todayIso`.
- **Months are 1–12** throughout `dates.ts` and `layout.ts`.
- **All placement decisions belong in `layoutYear`**, which is pure and tested; `Month.svelte` only turns day numbers and lanes into CSS positions. Events of `MIN_BAR_DAYS` or more become bars, and shorter ones are written on each day. Lanes are assigned across the whole year so that a bar keeps its position from month to month, which can leave an empty lane beside it. A doodle takes two free rows; a short event without them gets a small icon on its own row (`DayCell.icon`), and a bar goes without.

## Sign-in

- `requestToken` opens a Google pop-up, so it must run directly from a click. That is why the Google script loads on mount, and why an expired token shows a "press Refresh" message rather than renewing itself.
- The token (about an hour) and the fetched years (`cache.ts`) are kept in `localStorage`. A saved year is shown without contacting the calendar, even when the token has expired; only Refresh, or opening a year that isn't saved, fetches. Signing out, or losing access to the calendar, deletes both. Raise the number in `cache.ts`'s `STORAGE_KEY` if `PlannerEvent` changes shape.
- `load()` in `App.svelte` uses the `latest` counter to ignore replies that arrive after the user has changed year or signed out; new async work there needs the same guard.
- `CalendarError` and `SignInError` carry a `problem` key that must have an entry in `MESSAGES` in `App.svelte`.

## Styling

`--row` in `app.css` sizes 31 days to fill the window (minimum 23px), and its sum includes the toolbar, season and month heading heights plus 14px of borders and padding. If any of those change, update the sum, or the page will scroll. At 1704×822 the whole year should just fit.

Windows from 1368px to 1703px wide get closer, narrower columns (the media query in `App.svelte`), so that all twelve months fit across a Surface Pro: 1440px at 200% scaling. Below that the months scroll sideways.
