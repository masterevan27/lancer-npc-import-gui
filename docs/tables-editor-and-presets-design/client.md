---
type: "Reference"
title: "Tables editor design — client"
description: "Browser behaviour of the Tables and Trait Imports tabs in the tables editor design."
status: draft
tags:
  - tables
  - traits
sources:
  - id: server
    resource: ../../server.js
    title: GUI server routes
  - id: app
    resource: ../../public/app.js
    title: Browser application
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:25:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Tables editor design — client

How the Tables and Trait Imports tabs behave in the browser, and what each control is allowed to do.

## Tables tab

New `data-tab="tables"` button and `tab-panel`, following the existing
three-tab pattern in `index.html`/`app.js`.

Two-pane layout:
- Left: every table heading with a count badge, e.g. `Outfit (42, 3
  disabled)`. Click selects it.
- Right: the selected table's bullets, one row each — a checkbox (checked =
  enabled), the weight as a small badge when `> 1`, the bullet text.
  Toggling a checkbox calls `/api/tables/toggle` immediately (optimistic:
  flip the checkbox now, revert it and show the error if the request
  fails) — no separate save step, matching how every other mutation in this
  GUI already behaves.

A Presets panel below the table list:
- Saved presets as rows: name, created date, bullet count, a **Download**
  link (`/api/presets/:slug/export`) and a **Delete** button.
- **Save current as preset…** — prompts for a name, `POST`s it, reloads the
  list.
- **Import preset…** — a file `<input type="file" accept=".json">`. On
  pick: read the file client-side, `POST /api/presets/import`, render the
  three-bucket preview (counts plus an expandable list per bucket), with an
  **Apply** button that only appears once a preview has been shown and
  calls `/api/presets/apply` with that same parsed preset.

## Trait Imports tab (items 13, 14)

- A `<select>` "Sort by" control next to the existing search/table filter:
  **Newest first** (default, by `generatedAt` descending), **Oldest
  first**, **Table** (alphabetical by `c.table`, then `generatedAt`
  descending within a table). Sorting happens on `traitState.visible` right
  before the render loop in `renderTraits()`.
- Each row gains a small date badge: `c.generatedAt` formatted as a plain
  date, always shown; `c.importedAt` shown as a second badge only when
  `c.imported` is true. Both fields already exist in the
  `/api/trait-candidates` response (`allTraitCandidates()` in server.js
  already computes them) — this is a render-only change, no server work.

## Related

- [NPC Tables Editor & Trait Import Presets — Design](../tables-editor-and-presets-design.md) - the design this page is part of.
- [Tables editor design — server](server.md) - the routes this half calls.
- [Documentation index](../index.md) - every maintained page for this project.
