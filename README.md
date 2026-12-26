# Fork Status

A Home Assistant integration that tracks repositories (forks and originals) owned by a GitHub account, detects forks that have fallen behind their upstream parent, and mirrors each repo's basic status.

## What it does

- **Selectable repos** — pick which repos to track in the config flow. Repos already configured in the built-in GitHub integration are selected by default (originals included); otherwise the 10 most recently pushed repos are.
- **Fork ahead/behind detection** — one sensor per fork (`sensor.<owner>_<repo>_fork_status`), whose state is how many commits it's behind its upstream parent, with `parent`, `ahead` and `compare_url` attributes.
- **Status mirroring** — four extra sensors per tracked repo (`..._fork_status_stars` / `_forks` / `_open_issues` / `_pull_requests`) whose values are read from the built-in GitHub integration's entities, so no extra API calls are made.
- **Repairs reminders** — a Repairs issue is raised for any fork that's behind, and cleared automatically once it catches up.
- **Built-in card** — a `fork-status-card` Lovelace card, registered automatically (no manual resource needed). It groups tracked repos into "Fork repos" (ahead/behind badges) and "Original repos" (open issues / PRs); a non-zero behind count shows as a red circular badge and a non-zero ahead count as an amber one.
- Read-only monitoring — it never merges anything; syncing a fork is still a manual, reviewed step.

## Configuration

Settings → Devices & Services → Add Integration → Fork Status:

1. **GitHub organization or user** — the account whose repos to track (e.g. `lxg20082008`).
1. **GitHub token** — optional. Without one only public repos are visible and the unauthenticated GitHub rate limit (60 requests/hour) applies; a token raises the limit and is required for private repos.
1. **Repositories** — multi-select the repos to track (defaults to those already configured in the GitHub integration).

## Installation

Marketplace → Add from link → `lxg20082008/ha-fork-status`.

## Card development

The built-in card is served from `custom_components/fork_status/www/fork-status-card-v2.js`, which is an esbuild bundle of the readable, commented source at `src/fork-status-card.js`. Home Assistant's frontend has no import map, so a bare `import ... from "lit"` cannot be resolved in a card — the card must be bundled before serving. The filename carries a version number (`-v2`) so that a rebuild can be forced past stubborn caches (e.g. iPad WebKit ignores `?v=` query strings); bump it when a rebuild does not show up.

To rebuild after editing `src/fork-status-card.js`:

```bash
npm install --no-save lit
npx esbuild src/fork-status-card.js --bundle --format=esm --minify \
  --outfile=custom_components/fork_status/www/fork-status-card-v2.js
```

Card interactions: tap a row to open that entity's details (more-info); long-press a row to confirm opening the repo on GitHub; long-press the blank area to show sync guidance (behind: merge upstream via the "Sync fork" button or git; ahead: open a PR upstream).
