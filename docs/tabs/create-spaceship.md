---
type: "Reference"
title: "Create Spaceship"
description: "Roll spaceships, with ship type, size and theme as pinned controls."
status: draft
tags:
  - create
  - spaceships
sources:
  - id: server
    resource: ../../server.js
    title: Spaceship create and import routes
  - id: kinds
    resource: ../../lib/kinds.js
    title: Per-kind create arguments
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:10:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Create Spaceship

The same Create form over generate-spaceship.py, with the controls a ship has and the panels it does not.

- **Create Spaceship**

![The Create Spaceship form, with ship type, size and theme left to the roller](../../examples/08-create-spaceship.png)

The same form over `generate-spaceship.py`, and the
tab only appears when that script is actually there, as does the
**Spaceships** entry on the **Tables** tab's kind select. Count, seed, name, the
portrait/token switches, dry-run and per-table overrides work exactly as they
do for an NPC, and its presets live beside the NPC ones and are told apart by
shape, so importing one into the other's button is refused by name rather
than quietly producing an empty form. What is different is what a ship *is*:
**Ship type**, **Size** and **Theme** are pinned controls of their own above
the override rows, filled from `generate-spaceship.py --ship-catalogue` so
the app never restates the catalogue, and a size band the chosen ship type
cannot roll is greyed with the reason on hover. There is no Pronouns and no
Unarmed run — those are person-only ideas. A finished run raises the same
banner and the same **New** tags as an NPC run, and the ships land in a
**Spaceships** category on the Import tab whose cards carry the ship's type
and size. A ship's detail sheet re-rolls and sets its traits the same way an
NPC's does, reading the ship tables rather than the NPC ones — the two
vocabularies overlap on `Glow colour` and `Glow placement` and on nothing
else. The one panel a ship does not get is **3D model**: `generate-3d.py`
builds itself around `generate-npc.py`'s manifest and deliverable names, so a
ship pointed at it would misfile rather than fail.
Importing a ship writes it under `foundrySpaceshipSubdir` and hands the
module the token's size in **grid units** rather than pixels, so a
five-by-three ship arrives five by three instead of the size of a continent.

## Related

- [The six tabs](../../README.md#the-six-tabs) - the tab this page belongs to, and its five siblings.
- [Import Generated Art](import-generated-art.md) - Review generated NPCs and copy the ones you want into Foundry.
- [Create NPC](create-npc.md) - Roll new NPCs with per-table trait overrides and presets.
- [Documentation index](../index.md) - every maintained page for this project.
