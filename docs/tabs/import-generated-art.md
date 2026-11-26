---
type: "Reference"
title: "Import Generated Art"
description: "Review generated NPCs and copy the ones you want into Foundry."
status: draft
tags:
  - import
  - foundry
sources:
  - id: server
    resource: ../../server.js
    title: Import and detail-sheet routes
  - id: expression-files
    resource: ../../lib/expression-files.js
    title: Expression sprite handling
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:40:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Import Generated Art

Review what the generator produced and hand the ones you want to Foundry, copying their files for you.

- **Import Generated Art**

![An NPC's detail sheet: portrait, token and animated loop, with the prompts and traits below](../../examples/02-detail-sheet.png)

Pick a category, click a card to preview its
portrait and token, check the ones you want, and **Import Selected**.
Importing copies the files into `foundryDataRoot` for you if they aren't
there already, so nothing needs pre-staging under your Foundry Data folder by
hand. NPC expression sprites and their metadata travel with that copy, so
custom-label rows, exact-file Redo, and old-portrait status still work after
import. Relocation is refused while that NPC is generating expressions, before
any file is copied or its manifest entry moves. Sort and filter the grid, see
when each NPC was generated and the prompt
that produced its art, regenerate art on any of them, and **Delete Selected**
to remove an NPC's generated files entirely (blocked while an import or regen
is in flight; never touches an Actor already created in Foundry).
A **Backgrounds** category sits after the NPC and ship ones whenever the
Create Background tab is on offer or its folder already holds stills. Its
cards are the rendered scenes, wide rather than square, with a **Loop** badge
when an animated loop sits beside the still; opening one shows the still and
its loop, **Open in Create Background** takes it to that tab's Animate
panel, and **Import into SillyTavern** (with `sillyTavernBackgroundsDir`
set) copies both into SillyTavern's backgrounds folder. They can be ticked
and deleted like anything else, still, loop and record together, but
**Import Selected** stays off for them: there is no Actor to make from a
background.
Each prompt on the detail sheet carries a **Copy** button, with a **Copy
both** beneath the pair that puts them in the clipboard together, each under
its own heading, since two unlabelled prompts are indistinguishable once they
are in the buffer. The prompts exist to be pasted into ComfyUI or Krea by
hand, and a 2000-character paragraph is not something to click-drag across.
The three buttons carry the same filled blue as **Re-roll** a few centimetres
away, since both are ordinary things to click on an NPC's sheet. Copying works
over a LAN address as well as on localhost, where the browser's clipboard API
is unavailable and an older fallback runs in its place.
A blue **New** tag in a card's top-left corner marks an NPC generated since
you last opened it — including ones rolled at the shell rather than through
the Create tab, since the server keeps the record rather than your browser.
It clears when you open that NPC, when you import it, or — for the NPCs a
single generate run produced, and only those — when you dismiss the banner
announcing that run, and it sits in its own corner precisely because it
is independent of the status badge opposite: a brand-new NPC can equally be
mid-regen. The card takes a blue border to match, so a new NPC is findable
under a name-ascending sort, where the default newest-first clustering does
not help and the alternative is hunting the grid for pills. The very first
time the GUI runs against an existing library it flags nothing at all —
everything already there counts as already seen — while on a fresh install,
where there is no manifest yet and so nothing that could have been seen, the
first NPCs you ever generate do arrive flagged. The record
lives in `.npc-seen.json` beside your manifest; if it cannot be written there
the tags still work, they just forget themselves when the server restarts.
Two routes over that record exist for callers outside this page and are
deliberately unused by it: `GET /api/unseen` answers with the count and ids
of everything unlooked-at across every kind at once rather than the one
category the grid happens to be showing, and `POST /api/seen` with
`{"all": true}` marks the whole library seen in one go — the page itself only
ever posts the specific ids it means.
The detail sheet a card opens supports the keyboard: **←/→** step to the previous/next
NPC in the grid's current filtered and sorted order (clamped at either end,
not wrapping), and **Esc** closes whatever overlay is topmost — a zoomed
image, a delete confirmation, the trait list, a preset preview — before
closing the sheet itself.
The detail sheet also carries a **3D model** panel, beneath Regenerate art,
over `generate-3d.py` in the same generator repo. **Create 3D model** rebuilds
the NPC from a fresh A-pose render into a `3d/` folder beside its portrait —
a shell GLB, a print STL and four turnaround PNGs, which the panel shows as
thumbnails once the build lands. It is far slower than a regen (a render, two
reconstructions and a headless Blender assembly, minutes rather than seconds),
so the status line shows the stage the generator is currently in rather than a
bare spinner, and the grid tile carries a **Building 3D…** badge meanwhile.
Two checkboxes: **Rig** is off by default and should stay off unless you have
read that repo's own warning about it, and **Overwrite existing** is forced on
once a model exists, because `generate-3d.py` silently skips an NPC that
already has a non-empty `3d/` folder.
Beneath that, an **Animated portrait** panel over `animate-portrait.py` in
the same repo turns the portrait into a looping `.webp` through Wan 2.2 —
hair and clothing in a breeze, smoke or snow or a starfield moving behind a
figure who holds still. The loop appears as a third image beside the
portrait and token, and **Re-animate portrait** redoes just that one, with
the same three seed choices Regenerate offers and a **Ping-pong the loop**
checkbox, off by default, that plays the loop forward then back rather than
cutting from its last frame to its first (left off, the GUI passes
`--no-pingpong`; the choice is recorded with the loop so the checkbox follows
it the next time the sheet opens); a portrait re-rendered after its loop was made gets an amber
notice and an amber button. The motion the
script is asked for is the **Animation** row of the trait table, drawn from
the `## Animation` table in `npc-generator-tables.md` (the Tables tab edits
it like any other): **Re-roll** draws another, **Set…** picks one, and
neither renders anything until the button is pressed. The loop and a small
JSON record of what made it sit beside the portrait as `<Name> Animated
Portrait.webp` and `.json`, so they travel with an import and go with a
delete; the manifest is never written for them. A render is minutes on a
12 GB card and needs ComfyUI with the Wan 2.2 I2V models — see the
generator repo's `docs/animate-portrait.md` for what it costs and what to
do when it runs out of memory.
Beneath those portrait tools, an NPC-only **Expressions** panel makes static
WebP sprites for SillyTavern's Character Expressions extension. Its 28
default-label checkboxes stay in generator order, with **All**, **None** and
**Missing only** shortcuts. Add custom labels as chips; labels are lowercased
and punctuation/whitespace becomes underscores, and an empty custom prompt
is valid when the selected expression table provides it. Register each such
custom label in SillyTavern's Character Expressions custom-expression list
before expecting SillyTavern to use the sprite.

The panel's two sources are the NPC's own token and portrait; there is no way
to upload an arbitrary image here, because the route always identifies the
subject by its manifest id. To make sprites from any image on disk, run the
generator directly — `generate-expressions.py --image hero.png --out
hero-expressions -e joy,anger` — which is documented in the generator repo's
`docs/generate-expressions.md`. An arbitrary image is used exactly as supplied,
with no trait anchoring, since there are no recorded traits for it.

Choose the **Full-body token** or **Portrait** source image, one to eight
variants, **Add** or **Replace**, and whether to **Keep background**. The
token is selected by default when both files are available; portrait is the
fallback when there is no token. Unavailable sources are disabled.
Transparency is the default. Add preserves existing variants;
Replace does not discard the old label's sprites until its first replacement
has rendered successfully. Each card offers **Redo** for that exact filename
using the source currently selected in the panel
and a two-click **Delete**. The panel shows the running stage and a collapsible
log. An **old source image** badge means the sprite's recorded source
modification time differs from its token or portrait source (legacy sprites
without a recorded source kind use the portrait), so regenerate or redo it
after changing that source. Foundry relocation preserves this freshness state
while repointing sprite metadata at the copied token or portrait. Inspect
every result: expression editing can still lose an
accessory or other identity detail, and the UI does not claim visual approval.

The SillyTavern import box starts with the NPC's name. It must match the
character-card folder name exactly (edit it only to match an existing card),
and imports only after you click **Import**. The result reports `copied` for
new filenames and `replaced` for existing safe filenames; matching sprites
are overwritten, while destination-only files are preserved. No import runs
automatically. If the NPC's default name is not a safe flat folder name, edit
it in the box; configuration errors for the characters base remain blocked.
The trait table also says which image each trait actually reaches. Most
reach both prompts; the ones that do not carry a pill after their name —
**Portrait only** (Backdrop, Weather, Glow placement), **Token only**
(Height, Stance) and **Animated only** (the Animation row) — and their
Re-roll and Set… buttons take the pill's colour, so a change to one of
them is visibly a change to one image. A legend above the table explains the
three.

## Related

- [The six tabs](../../README.md#the-six-tabs) - the tab this page belongs to, and its five siblings.
- [Create NPC](create-npc.md) - Roll new NPCs with per-table trait overrides and presets.
- [Create Spaceship](create-spaceship.md) - Roll spaceships, with ship type, size and theme as pinned controls.
- [Documentation index](../index.md) - every maintained page for this project.
