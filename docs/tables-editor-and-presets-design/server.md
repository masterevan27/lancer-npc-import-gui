---
type: "Reference"
title: "Tables editor design — server"
description: "Server-side table listing, bullet toggling and preset routes in the tables editor design."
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
# Tables editor design — server

How `server.js` lists tables, toggles one bullet and stores presets for the Tables and Trait Imports tabs.

## Table listing

`GET /api/tables` — re-reads `npc-generator-tables.md` fresh (same
no-cache convention as the rest of this server) and returns:

```json
{
  "tables": [
    {
      "name": "Outfit",
      "bullets": [
        { "text": "a heavy work jacket over a stained undersuit, sleeves shoved to the elbow || civ", "weight": 1, "enabled": true },
        { "text": "nondescript grey work coveralls", "weight": 4, "enabled": true },
        { "text": "a graffiti-tagged cropped t-shirt and cut-off shorts, midriff and legs bare || civ", "weight": 1, "enabled": false }
      ]
    }
  ]
}
```

Every `## heading` in the file is included, not just the ones
`generate-npc.py`'s `REQUIRED_TABLES` names — `Given names`, `Callsigns`,
etc. are just as prunable. Headings are returned in file order, which
already groups a table with its `(she)`/`(he)`/`+` variants next to it.

## Toggling one bullet

`POST /api/tables/toggle` — body `{ "table": "Outfit", "text": "...", "enabled": false }`.

Finds the line under the exact `## <table>` heading whose weight-and-wrapper-stripped
text matches exactly, rewrites just that line (comment it out, or strip the
comment), and writes the file back. If no line matches — the file changed
underneath the GUI, by hand or via the existing trait-import-append endpoint
— responds `400` with an error naming the table and text, the same
"refuse rather than guess" convention `insertBulletIntoTables` already
uses for a missing heading. The client reloads `/api/tables` on a 400 so
its view can't silently drift from disk. If more than one line under that
heading has identical stripped text (a pre-existing content duplicate —
none exist in the file today), the first one in file order is toggled;
this is a deterministic tie-break, not a case worth rejecting outright.

## Presets

Config gains `presetsDir` (optional, default: `presets/` next to
`stagedImportsDir`, same derivation pattern every other path in this config
already follows).

A preset file (`presets/<slug>.json`) is a snapshot of every bullet that is
disabled *anywhere in the tables file* at the moment it's saved:

```json
{
  "name": "Grittier Frontier",
  "created": "2026-09-01T20:14:00Z",
  "disabled": {
    "Outfit": [
      "a graffiti-tagged cropped t-shirt and cut-off shorts, midriff and legs bare"
    ],
    "Gear": [
      "nothing at all, hands loose and empty"
    ]
  }
}
```

(Text stored without weight prefix or wrapper — matching is against the
same stripped form `/api/tables` already returns, so a preset saved today
still matches after an unrelated weight change to that bullet.)

- `POST /api/presets` — body `{ "name": "..." }`. Slugifies the name
  (lowercase, spaces to hyphens, strip anything not `[a-z0-9-]`) for the
  filename; 409s if that slug already exists (no silent overwrite — rename
  or delete the old one first, same "refuse rather than guess" pattern).
  Walks the current tables file and writes the snapshot above.
- `GET /api/presets` — lists `{ name, slug, created, count }` for every
  file in `presetsDir`, sorted newest first.
- `GET /api/presets/:slug/export` — serves the raw JSON with
  `Content-Disposition: attachment; filename="<slug>.json"` so the browser
  downloads it. This *is* the sharing mechanism — the user hands that file
  to someone else however they like, and that person uploads it into their
  own Import GUI.
- `POST /api/presets/import` — body is the uploaded preset JSON itself
  (parsed client-side from the file, sent as the request body — no file is
  written yet). Validates it has the `disabled` shape, then returns a
  preview against the *local* tables file:

  ```json
  {
    "willDisable": [{ "table": "Outfit", "text": "..." }],
    "alreadyDisabled": [{ "table": "Gear", "text": "..." }],
    "notFound": [{ "table": "Headgear", "text": "..." }]
  }
  ```

  Nothing is written by this endpoint — it's read-only, matching the
  preview-before-mutate pattern the rest of this design leans on.
- `POST /api/presets/apply` — body is the same preset JSON plus the
  confirmed preview. Disables every bullet in `willDisable` (re-checked
  against the file at apply time, not trusted from the earlier preview, in
  case something changed in between); never touches a bullet the preset
  doesn't mention. Returns the same three buckets so the client can show
  what actually happened.

## Related

- [NPC Tables Editor & Trait Import Presets — Design](../tables-editor-and-presets-design.md) - the design this page is part of.
- [Tables editor design — client](client.md) - the browser half of the same design.
- [Documentation index](../index.md) - every maintained page for this project.
