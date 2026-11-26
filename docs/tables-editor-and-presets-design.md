---
type: "Design"
title: "NPC Tables Editor & Trait Import Presets — Design"
description: "Design decisions and requirements for NPC Tables Editor & Trait Import Presets."
status: stable
tags:
  - tables
  - traits
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:25:00-05:00
---
# NPC Tables Editor & Trait Import Presets — Design

**Status:** Shipped — but the preset format below is **superseded**. See the banner.
**Repo:** this one (the Import GUI), reading/writing `npc-generator-tables.md` in the separate `lancer-art-generator` repo
**Covers:** items 13, 14, 15 from `.claude_to_do_list.md`

> ## ⚠️ Superseded in part
>
> Everything here shipped, but the **preset file format and apply semantics
> described below are no longer what the code does.** A follow-up round of
> refinements (merged to `main` at `eb06a0a`) replaced them:
>
> - A preset no longer stores a `disabled` delta. It stores `selected` — one key
>   for **every table** that existed in `npc-generator-tables.md` when the preset
>   was saved, mapping to that table's full enabled set (with per-bullet roll
>   weights). A table that had zero enabled bullets still gets an empty-array key.
> - Applying a preset is a **whitelist**, not a one-way disable. Every table the
>   preset *covers* is made to match it exactly — bullets it lists are enabled and
>   re-weighted, and anything else currently enabled in that same table is
>   disabled. A table with no key at all (it didn't exist when the preset was
>   saved) is left completely untouched, which is what keeps an old preset safe
>   to apply after new tables get added.
> - This means the spec's rule that "a preset only ever *disables* bullets it
>   names; applying one never re-enables anything it doesn't mention" is **no
>   longer true**, and neither is the `{ "disabled": {...} }` JSON shape shown in
>   the preset-file and `/api/presets/import` sections.
> - There is no migration. An old-format file is rejected with `400` ("missing
>   `selected`") by import and apply, and reported as `count: 0` by `listPresets`.
> - Bullet **roll weights** (`- xN text`) are editable from the Tables tab, which
>   this spec does not describe at all.
> - So are a bullet's **`|| flags`**, as a row of per-table checkboxes under
>   each bullet - see `lib/tableFlags.js`. That makes the "Editing bullet
>   *text*" non-goal below only half true: the prose is still read-only, but
>   the flag segment is not, and a flag edit rewrites the bullet's line. It
>   also breaks the "Weight and flags are part of 'the text' for matching
>   purposes - toggling never changes them" rule stated further down. Presets
>   consequently match on the flag-stripped prose rather than the full text,
>   or flagging a bullet would orphan it in every preset saved beforehand.
> - **Gates** are editable too. A gate flag (`admin` on Gear, `cockpit` on
>   Backdrop) is set on a bullet with the same checkboxes, but WHO it admits
>   used to live only in `generate-npc.py`'s `ROLE_LOCKS`, `BACKDROP_ROLES`,
>   `WEAPON_ROLES`, `UNAFFILIATED_ROLES` and `ROLE_CATEGORIES`. The Tables
>   tab now shows a gate panel above the bullets of Gear, Headgear, Backdrop
>   and Weapon (one row per gate: the categories and Roles it admits, a
>   remove button, an add form) and a category select plus "works for
>   nobody" box on every Role row. `lib/gates.js` reads the script's
>   literals as defaults and writes the user's edits to
>   `npc-generator-tables.gates.json` beside the tables file, which the
>   generator's `load_gates()` applies over the literals; `POST /api/gates`
>   validates every name against the live Role table first, and
>   `POST /api/gates/reset` deletes the sidecar. A gate defined there is
>   merged into the flag vocabulary `GET /api/table-bullets` serves, so it is
>   a checkbox on its table's bullets in the same payload.
>
> Read `lib/presets.js` and its tests for the format that is
> actually implemented. Remaining parked issues live in
> [`known-issues.md`](known-issues.md).

## Summary

The Import GUI's existing "Trait Imports" tab reviews AI-suggested trait
*candidates* staged by the `npc-trait-import` skill — it has nothing to do
with the NPC generator's actual tables file. This work adds three things:

1. A sort control and a date column on the existing Trait Imports tab
   (items 13, 14).
2. A new **Tables** tab that shows every bullet in every table of
   `npc-generator-tables.md` and lets the user enable/disable individual
   bullets without deleting them (item 15, part one).
3. A **presets** system: save the current set of disabled bullets as a
   named, downloadable file; import someone else's preset file, preview
   what it would change, and apply it (item 15, part two).

## Non-goals

- Editing bullet *text*, adding new bullets, or adding new table headings.
  This is purely an enable/disable toggle over what already exists.
- Any network-hosted preset sharing (a preset registry, a paste service).
  "Share" means: download a `.json` file and hand it to someone however you
  already would (chat, email, a USB stick); they upload it back into their
  own Import GUI.
- Changes to `generate-npc.py`'s parser. Disabled bullets are represented as
  HTML comments, which the parser already ignores (see
  `npc-generator-tables.md`'s own docs: "HTML comments, blank lines, and any
  prose paragraph that isn't a bullet are ignored").

## Disabled-bullet format

An enabled bullet:

```
- a graffiti-tagged cropped t-shirt and cut-off shorts, midriff and legs bare || civ
```

A disabled one — the exact same line, wrapped:

```
<!-- - a graffiti-tagged cropped t-shirt and cut-off shorts, midriff and legs bare || civ -->
```

`generate-npc.py`'s `parse_tables()` matches bullets with
`^-\s+(.*?)\s*$` against each raw line; a line starting `<!--` never
matches, so a disabled bullet is silently skipped with **no change to that
script**. Toggling re-enables by stripping the `<!-- ` prefix and ` -->`
suffix, recovering the original line byte-for-byte (including its `xN`
weight prefix and any `||` flags).

Matching a bullet from the API (table + text) against a line in the file is
done the same way the file is already parsed: strip an optional `xN `
weight prefix and an optional `<!-- -->` wrapper, then compare the
remaining text verbatim. Weight and flags are part of "the text" for
matching purposes — toggling never changes them.

## Server (`server.js`)

Table listing, toggling one bullet and the preset routes:
[Tables editor design — server](tables-editor-and-presets-design/server.md).

## Client (`public/`)

The Tables tab and the Trait Imports tab in the browser:
[Tables editor design — client](tables-editor-and-presets-design/client.md).

## Error handling

- `/api/tables/toggle` 400s on a text mismatch (see above); the client
  surfaces the message and reloads the table.
- `/api/presets` 409s on a duplicate slug.
- `/api/presets/import` 400s on malformed JSON or a missing `disabled` key.
- `/api/presets/apply` re-validates against the live file rather than
  trusting the client-supplied preview, so a preset applied a while after
  its preview was shown (file edited in between) can't silently disable
  something the user never actually confirmed.
- The tables file is never cached in memory across requests — every
  endpoint re-reads it, consistent with how `server.js` already treats
  `npc-generator-tables.md` and `.generated-npcs.json` as the on-disk
  source of truth.

## Testing

Same approach the 2026-09-01 Import GUI session used (see
`claude_task_status.md`): synthetic fixtures (a small tables.md with a
couple of tables/bullets, a scratch `presetsDir`), exercised via `curl`
against a server instance pointed at the fixtures, covering:

- `/api/tables` returns disabled bullets correctly for a hand-written
  `<!-- - ... -->` line, including one with a weight prefix.
- Toggle disable then re-enable round-trips the file back to its original
  bytes.
- Toggle against a text that doesn't exist under that heading returns 400
  and writes nothing.
- Save preset, then hand-edit the fixture to remove one of the
  now-disabled bullets, then export and re-import that preset against the
  edited fixture — confirms the `notFound` bucket populates correctly
  rather than crashing.
- Apply only touches bullets in `willDisable`; a bullet the preset doesn't
  mention is untouched byte-for-byte.
- A duplicate preset name returns 409 and doesn't overwrite the existing
  file.

The real tables file and real `presetsDir` are never touched by anything
that writes during testing, following the same discipline documented in
`claude_task_status.md` for the rest of this server.

## Related

- [Tables](tabs/tables.md) - the tab this design describes.
- [Trait Imports](tabs/trait-imports.md) - the other tab it covers.
- [Known Issues](known-issues.md) - limitations this design left in place.
- [Documentation index](index.md) - every maintained page for this project.
