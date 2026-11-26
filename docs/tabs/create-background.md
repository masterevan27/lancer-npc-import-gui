---
type: "Reference"
title: "Create Background"
description: "Build dynamic scenes and reference-based battlemaps."
status: draft
tags:
  - create
  - backgrounds
sources:
  - id: backgrounds
    resource: ../../lib/backgrounds.js
    title: Background generation arguments
  - id: dynamic-backgrounds
    resource: ../../lib/dynamicBackgrounds.js
    title: Dynamic background traits
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:10:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Create Background

Compose background scenes and battlemaps, either from the dynamic scene builder or from a reference image.

- **Create Background**

![The Create Background tab's dynamic scene builder, with environment, view, scene life and layout notes](../../examples/09-create-background.png)

Renders scene art from the generator's background catalogues and animates any
of it into a looping `.webp` for a SillyTavern chat background.

The tab only appears when this install can actually do both halves of that:
`generate-art.py` and `animate-portrait.py` are both on disk, and at least one
`*-background-art-prompts.md` is in the prompts folder. The check is per
request, so dropping a script into place does not need a server restart.

Backgrounds are not NPCs. There is no manifest entry and no Foundry import —
a background is just a file in `backgroundsDir`, and the folder is the source
of truth. Delete one in Explorer and it is gone from the tab on the next
refresh; drop one in by hand and it appears. What the GUI remembers about a
loop (its motion prompt, its seed, whether it ping-pongs, and the still's
mtime when it was made) lives in a JSON sidecar beside the `.webp`. The one
id a background has is the `bg:<path>` the Import tab's **Backgrounds**
category wears it under, minted from the path on every listing so the folder
stays the only record; that is what lets a still carry a **New** tag, be
ticked and be deleted from the grid the way an NPC is.

A finished render raises the same banner an NPC or ship run does — "3 new
Backgrounds finished generating", visible from any tab, with **Show new
Backgrounds** jumping to that category on the Import tab. The tab's own
status line still reports the run in detail, including any loops it chained
and any that failed; a run that produced nothing, or failed, stays on the
status line alone.

**Render.** Pick a catalogue, pick an entry, and set variants, seed and size.
The entry list is the generator's own `--list` output, so it offers exactly
what it can select. A still is rendered, never regenerated in place, so the
seed is either one you pin or one the script rolls.

**Dynamic traits** is the other render mode: roll a scene from the
generator's `background-generator-tables.md` with per-trait locks and
rerolls, preview its prompt before ComfyUI starts, reload a saved scene's
traits, and turn any still into a gridless top-down battlemap. **Scene life**
adds default-on distinct people, population density, balanced/lush vegetation,
and indoor pets or aquariums on separate rows. **People traits** customize civilian,
military or mixed groups, clothing, adult ages, appearance and activities with
independent locks and rerolls. Expanded background pools include military settings
and NPC-inspired scenes in the painterly NPC art style. See
[Dynamic backgrounds and battlemaps](../dynamic-backgrounds.md).

**Animate each still when it lands** chains an animation onto every image a
render produces. With more than one variant each still gets its own motion
prompt and its own seed, rather than all sharing the one the panel was
showing. The render reports done once the render finished; the loops are
watched separately, so a failed animation does not retroactively fail a render
that did produce a still. Its **Ping-pong those loops** box, like Dynamic
traits' **Ping-pong loops**, starts unchecked, so chained loops play one way
unless you tick it.

**Animate.** Click a card. The motion prompt comes from the enabled bullets of
the `## Background Animation` table in `backgroundTablesPath`; Re-roll draws
another, and you can type your own. The three seed modes work as they do for
an NPC's animated portrait, and **Ping-pong** starts unchecked here too; unlike
the NPC sheet, it does not follow the choice recorded with an existing loop. A card shows **Animated** when a loop
exists and **Stale** when the still has been re-rendered since.

**Import into SillyTavern.** With `sillyTavernBackgroundsDir` pointed at
SillyTavern's `data/<user>/backgrounds`, the Animate panel and the Import
tab's sheet both carry this button. It copies the still and, when one sits
beside it, its loop into that folder under flat, lowercase names in the
style of the ones SillyTavern ships with: `Landing-Zone_00001_.png` lands as
`landing zone.png` and its loop as `landing zone animated.webp`, and a second
variant as `landing zone 2.png`. SillyTavern's Backgrounds panel lists the
folder fresh each time it opens, so nothing on its side needs a restart.
Clicking again overwrites, which is how a loop animated after the still went
over, or a still re-rendered since, follows it; SillyTavern rebuilds its
thumbnail off the file's new mtime. A card shows **In SillyTavern** when a
copy of the still is in that folder — read off the folder, not recorded here,
so one deleted from inside SillyTavern loses the pill on the next load.

## Related

- [The six tabs](../../README.md#the-six-tabs) - the tab this page belongs to, and its five siblings.
- [Import Generated Art](import-generated-art.md) - Review generated NPCs and copy the ones you want into Foundry.
- [Create NPC](create-npc.md) - Roll new NPCs with per-table trait overrides and presets.
- [Documentation index](../index.md) - every maintained page for this project.
