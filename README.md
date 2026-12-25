# Fork Status

A Home Assistant integration that tracks repositories (forks and originals) owned by a GitHub account, detects forks that have fallen behind their upstream parent, and mirrors each repo's basic status.

## What it does

- **Selectable repos** — pick which repos to track in the config flow. Repos already configured in the built-in GitHub integration are selected by default (originals included); otherwise the 10 most recently pushed repos are.
- **Fork-behind detection** — one sensor per fork (`sensor.<owner>_<repo>_fork_status`), whose state is how many commits it's behind its upstream parent, with `parent` and `compare_url` attributes.
- **Status mirroring** — four extra sensors per tracked repo (`..._fork_status_stars` / `_forks` / `_open_issues` / `_pull_requests`) whose values are read from the built-in GitHub integration's entities, so no extra API calls are made.
- **Repairs reminders** — a Repairs issue is raised for any fork that's behind, and cleared automatically once it catches up.
- Read-only monitoring — it never merges anything; syncing a fork is still a manual, reviewed step.

## Configuration

Settings → Devices & Services → Add Integration → Fork Status:

1. **GitHub organization or user** — the account whose repos to track (e.g. `lxg20082008`).
1. **GitHub token** — optional. Without one only public repos are visible and the unauthenticated GitHub rate limit (60 requests/hour) applies; a token raises the limit and is required for private repos.
1. **Repositories** — multi-select the repos to track (defaults to those already configured in the GitHub integration).

## Installation

Marketplace → Add from link → `lxg20082008/ha-fork-status`.
