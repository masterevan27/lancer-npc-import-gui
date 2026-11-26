---
type: "Reference"
title: "Tables"
description: "Edit the generator roll tables, their weights and their flags."
status: draft
tags:
  - tables
  - traits
sources:
  - id: table-bullets
    resource: ../../lib/tableBullets.js
    title: Table bullet writers
  - id: table-groups
    resource: ../../lib/tableGroups.js
    title: Heading groups per kind
  - id: table-flags
    resource: ../../lib/tableFlags.js
    title: Bullet flags
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:10:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Tables

Browse and edit every bullet in the generator's roll tables, for NPCs, spaceships or expressions.

- **Tables**

![The Faction table, each bullet with its weight, sampled percentage and flag checkboxes](../../examples/12-tables.png)

Shows every bullet in every roll table of
`npc-generator-tables.md`, with a selector at the top to switch the whole tab
to `spaceship-generator-tables.md` or the expression tables instead. The
**Expressions** choice is tables-and-presets only: it has no Create or
generated-content category. Its chances need no sampling because each
expression pool is chosen directly by its requested label. NPC headings are grouped as
Identity, Body, Appearance, Kit and Scene; a ship's as Identity, Structure,
Systems and Scene (a table the generator adds later that fits none of its
kind's groups falls into a trailing Other rather than disappearing), with
per-pronoun variants like `Hair (she) +` nested under the `Hair` heading
they extend. A **group** table — one that a table enters through a `- =>
Name` bullet, so that ten near-identical outfits weigh one slot — nests
under the table that references it and carries that table's flag
checkboxes. The reference row shows as `=> Name` with a **group ›** jump to
the group; it has no flags of its own. The Chances column of a group is
scaled by the reference's own share, and its note says which table rolls
it. Applying a preset saved before a group existed leaves the reference
alone, since that preset says nothing about the group. The generator's own
documentation sections — `How the script
reads this file` and `Prompt templates` — read like tables (they use `- `
bullets to explain the format) but aren't served as ones, so a stray click
can't comment out a paragraph of prose or prefix it with a roll weight.
Disable bullets you don't want rolled without deleting them, set per-bullet
roll weights, and save the whole selection as a named preset. Download a
preset, hand it to another GM, and they can import it, preview exactly what
it would change, and apply it.

The **search box** above the tables narrows the heading list to tables whose
name or bullets match, and the open table to its matching bullets — the same
plain substring match as the Trait Imports search. Flags are part of the
text, so `updo` finds every bullet flagged with it, and a table-name match
keeps all of that table's bullets. The note beside the box says how many
tables matched and how many of the open table's values are showing, since
the heading badges still count every bullet. A value added with **Add
value** that the search would hide clears the search rather than vanishing,
and so does a **group ›** jump to a group the search has hidden.

Below the selected table's bullets, **Add value** appends a custom bullet of
your own — for NPCs, Spaceships and Expressions alike, written into that
kind's own tables file just after the table's last bullet, enabled, with the
weight in the box beside it. Type prose only and set flags afterwards with the
checkboxes (a `|| flag` segment typed in is kept verbatim, as a hand edit
would be). A value is refused if the table already has the same prose,
disabled or not — presets and every edit address a bullet by that prose, so a
second copy could never be toggled — and if the file would misread it: more
than one line, a leading `x3 ` that would parse as a weight, an HTML comment
marker, or a `=> Name` group reference. To take a custom value back out,
uncheck it, or delete its line from the tables file. Presets are a whitelist,
so applying one saved before a value existed switches that value off;
re-save the preset to keep it.

Under each bullet is a row of **flag checkboxes** — the `|| updo`, `||
helmet`, `|| notac` segment, editable without opening the tables file. Only
the flags a given table actually reads are offered, so `updo` appears under
Hair and `crown` under Headgear and neither appears under Eyes, which reads
no flags at all and would ship the literal text `|| updo` to the image model.
That restriction is the point: `generate-npc.py` matches flags literally and
ignores an unrecognized one rather than reporting it, so a typo fails quietly
in the render rather than loudly at the console, and a checkbox cannot be
misspelled. Hover a flag for what it does.

Two things the strip deliberately does not do. It leaves `@theme` tags alone
— they are an open set the tables file grows freely, so there is nothing to
enumerate; they are shown beside the checkboxes and preserved untouched
through every edit. And on `Backdrop`, `Hair colour` and `Faction`, whose
bullets carry _two_ prose segments and keep flags in a third, it writes to
the third — a flag editor that assumed one prose segment would overwrite a
Backdrop's scene sentence.

A flag edit changes a bullet's text, which is the id presets match on. They
match on the flag-stripped prose for that reason, so flagging a bullet does
not orphan it in presets saved earlier — see
[known-issues.md](../known-issues.md) for the one case that can still
collide.

Beside each weight is **how often that bullet actually gets rolled**, which
is not what the weight says: a weight compares a bullet to its neighbour,
and the generator filters most tables before drawing from them — a Stance
flagged `|| gun` needs the Weapon roll to have produced a firearm, and comes
out far below its share of the table. The figure comes from
`generate-npc.py --trait-odds`, which samples the real roller, so it cannot
drift from what the generator actually does. It follows your edits: weights,
enabling and disabling, and newly imported candidates alike. A tilde
(`~12%`) marks the instant local estimate shown while the sampled figure is
still being calculated, and a dash marks a disabled bullet. Percentages on a
per-pronoun variant table total less than 100%, because only some NPCs roll
from it at all.

Expression descriptions use the same Chances column, but their percentages
are exact: each enabled description's weight is divided by the expression's
total enabled weight. They update immediately while a weight is edited, and
a disabled description shows a dash.

Sampling takes a few seconds. `traitOddsSamples` in `config.json` trades
precision for speed; the default 20,000 holds still at whole-percent
precision. Without a working `pythonExecutable` the column falls back to the
local weight-share estimate and says so, rather than breaking the page.

NPCs and spaceships exist as generated content today. Mechs have no generator
yet, so their category won't appear until something writes manifest entries in
the same shape — which is now a matter of adding an entry to the kind registry
in [lib/kinds.js](../../lib/kinds.js) rather than of branching every route again.

## Related

- [The six tabs](../../README.md#the-six-tabs) - the tab this page belongs to, and its five siblings.
- [Import Generated Art](import-generated-art.md) - Review generated NPCs and copy the ones you want into Foundry.
- [Create NPC](create-npc.md) - Roll new NPCs with per-table trait overrides and presets.
- [Documentation index](../index.md) - every maintained page for this project.
