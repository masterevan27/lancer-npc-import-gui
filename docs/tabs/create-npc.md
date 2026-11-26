---
type: "Reference"
title: "Create NPC"
description: "Roll new NPCs with per-table trait overrides and presets."
status: draft
tags:
  - create
  - traits
sources:
  - id: server
    resource: ../../server.js
    title: Create routes and argument assembly
  - id: trait-choices
    resource: ../../lib/traitChoices.js
    title: Trait override choices
  - id: trait-odds
    resource: ../../lib/traitOdds.js
    title: Sampled trait odds
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:10:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Create NPC

A form over generate-npc.py's roll options that feeds new NPCs into the same review flow as the CLI.

- **Create NPC**

![The Create NPC form with a trait override open, its search narrowed and the full bullet printed below](../../examples/07-create-npc.png)

A form over `generate-npc.py`'s roll options (count, seed,
name, pronouns, per-table trait overrides, portrait/token toggles,
dry-run-vs-generate) that rolls new NPCs into the same review flow as the CLI.
An **Unarmed run** checkbox maps to the generator's `--unarmed`; it does not
disarm everyone — military and criminal roles keep their weapons.
When a generate run finishes having written at least one new NPC, a banner
appears above the tabs — on whichever tab you are standing on — with a **Show
new NPCs** button that jumps to the Import tab and reloads the list. The list
also refreshes in place if you were already looking at it, so the new NPCs
never need a manual page reload. The count is the one the server measured
against the manifest either side of the run, not the one the form asked for:
`generate-npc.py` can exit clean having written fewer NPCs than requested, or
none, and a run that added nothing raises no banner at all — the Create tab's
status line says so instead, and the log is right below it. Dismissing the
banner also clears the **New** tag on the NPCs that run wrote: the banner and
those tags are two halves of one announcement, and without that the only way
to clear a ten-NPC batch would be to open all ten. Only that run's, though —
an NPC rolled at the shell and never looked at keeps its tag, since the banner
never claimed to be about it. **Show new NPCs** leaves everything alone, since
it is taking you to them rather than acknowledging them.
Each trait override offers a **dropdown of that table's own bullets**
alongside the free-text box, grouped by the heading each came from so a
per-pronoun variant is visibly one. The option's value is the raw bullet
_including its `||` flags_ — `--set-trait` takes a bullet verbatim, and those
flags gate the Weapon, Gear and Backdrop rolls that follow, so a value typed
without them quietly changes what the rest of the roll may do. Bullets
disabled on the Tables tab are still listed, marked `[disabled]`, since
`--set-trait` bypasses the roll pool anyway. Pick **Custom value…** to type
something that is in no table at all.
Above each dropdown is a **search box** that narrows it, matching every
whitespace-separated term against the bullet and its heading in any order, so
`civ kimono` finds the one that is both. It is a plain substring match over
the visible text, heading included — which is worth knowing before you use it
to answer a question about the tables rather than to find a value: searching
`(she)` gets you the per-pronoun variants, while a bare `she` also matches
every bullet with "she" inside a word. It is a filter over the same list rather than a replacement for it —
the dropdown still opens whole when the box is empty — and a value already
chosen stays pinned at the top under **Currently selected** even when the
search would hide it, so narrowing the list can never quietly reset the row.
That pinning is also the one thing about the search that reads as a fault, so
the box now says what it did: a line under it reads `47 of 192 match "black"`
and, when the pinned value is not one of them, adds that it stays selected
until you choose another. Without it, typing into a search box above a
**closed** dropdown changed nothing you could see — the control and the
readout below it both went on showing the bullet you had already picked —
and a search that had in fact narrowed 192 values to 47 looked dead.
Beside the dropdown, **Clear** drops the chosen value and keeps the row, its
table and its search text, putting the cursor back in the search box with the
old query selected so a new one replaces it in one go. It is not the row's
`×`: that removes the override entirely. Before it existed the only way back
to "nothing picked" was to open a list of up to 319 bullets and find the
blank option at the very top of it.
Below the dropdown the **full bullet** is printed, wrapped, exactly as it
will be sent: `--set-trait` takes the flags too, and a 250-character Backdrop
is a truncated line in any dropdown. That readout is also what keeps the form
card from stretching — the control itself is capped at the card's width now,
rather than sizing itself to its widest option and running a few hundred
pixels off the right-hand side.
Two things are called out under a row where they apply. **Backdrop**,
**Weather** and **Glow placement** only reach the _portrait_ — the token
renders on flat white for background removal, so it has no scene at all —
and **Stance** only reaches the _token_, which is the full-body figure whose
pose it is. Forcing one of those and generating only the other image changes
almost nothing — the scene or the pose simply never appears — which was
previously indistinguishable from an override that had failed. (Almost: a
Backdrop flagged `nogear` narrows the Gear roll, and the Gear does reach the
token, so the notes say "used by" rather than "affects".)
And a value from a per-pronoun variant table (`Outfit (she) +`) is
**greyed out and unselectable unless Pronouns matches it**, with the reason
on hover. `--set-trait` pastes the bullet in verbatim, so a woman-only outfit
chosen under `he` renders a man wearing it. **Any** is blocked for the same
reason and is the case worth spelling out: it means the generator _rolls_ the
pronouns, so such a value is a coin flip on contradicting itself — a failure
that only shows up in the finished image. Changing Pronouns after choosing
clears any override the new setting has just ruled out, and says how many
went; the row and its table stay, so it is one more click rather than a
rebuild. A hand-typed **Custom value…** is never cleared: nothing here knows
what pronouns an off-table string belongs to, and the generator is the one
entitled to refuse it.

The form has **presets** of its own, the sibling of the Tables tab's. Saving
one snapshots the whole recipe — count, seed, pronouns, the ComfyUI server,
the four switches and every trait override — under a name, so "frontier medic
run" or "zero-g salvage crew" is one click rather than eight. Load, Download
and Delete act on the chosen preset, and **Import preset…** reads a `.json`
someone sent you. Two things it deliberately does _not_ save: the single-NPC
**Name**, because a preset is reusable and a character's name is not, and
which button you meant to press — loading a preset never starts a run.
Create presets live in `presets/create/` beside the Tables presets in
`presets/`, and the two are told apart by shape rather than by folder, so
importing one into the other's button is refused with a message naming which
is which instead of quietly producing an empty form. An imported file is
validated by the same normaliser that guards the save route — every field
coerced and clamped to its own type, unknown keys dropped — because an
imported preset would otherwise be the way to get an unchecked value onto
the generator's command line.

A preset can also be made from an NPC you already have. **Save as Create
preset…** on the detail sheet, beside Delete, writes that NPC's seed,
pronouns and every rolled trait as a preset the Create NPC tab lists at
once, so "roll me more like her" is one click here and one Load there. The
same two things are left out as above — the name halves and the callsign —
because a preset is a recipe and loading it back should roll someone
_like_ Vela, not a second Vela. Trait values are taken from the manifest's
raw bullets, flags included, since those flags gate the rolls that follow;
a value the current tables file no longer offers arrives as a custom
free-text row rather than a dropdown that cannot show it. A ship's sheet
saves to the Create Spaceship tab's presets the same way.
An NPC's detail sheet lists its rolled traits, and each trait the generator
can re-roll on its own gets a **Re-roll** button. The buttons lead their rows,
stacked in one gutter down the left of the trait table rather than trailing a
value that runs to a couple of hundred characters on Backdrop or Stance, so
the one you want is a glance rather than a scan. They are always present and
filled in a muted blue, brightening to the primary blue on hover or focus —
loud enough to read as buttons at a glance, quiet enough that twenty of them
stay behind the trait values beside them. Clicking one re-rolls that trait and
re-renders the NPC in place — same folder, same manifest id, fresh seed.
Which traits are offered depends on the NPC.
An entry the generator recorded raw bullets for can re-roll everything except
the two halves of its name and its pronouns, since those decide the folder and
the manifest id; an entry written before it kept those bullets stores them with
their flags stripped, so a trait gated by _another_ trait's flags (Outfit by
Role's `mil`, Stance by the Weapon's `hands`) cannot be re-rolled correctly
from it and is left without a button — only eleven of the twenty-two stay
re-rollable. The other eleven get a greyed-out **Re-roll** instead of an empty
gutter, and hovering it says why and what to do: the NPC predates its raw
bullets, and one full re-roll of it records them and turns every one of those
buttons on. That is the only
case where an inert control appears — the two halves of the name and pronouns
are refused however the entry was written, so they stay blank rather than
advertise a cure that does not exist. Both lists are derived from
`generate-npc.py`'s own `REROLLABLE_TRAITS` and `RAW_REROLLABLE_TRAITS` rather
than restated here, and the server picks between them per NPC exactly as the
generator does. A re-roll can reach past the trait named on the button — the
generator frees every trait a filter would otherwise have had to re-check, so
Theme takes the outfit, weapon, hair and scene with it, a dozen traits in all,
and Role, Outfit, Weapon, Gear, Backdrop, Hair colour and Age each pull one to
six along. Those are the ones that ask for confirmation first, and the dialog
names the traits it is about to free, in the order the generator draws them:
the cascade map is read out of `generate-npc.py`'s `TRAIT_DEPENDENTS` the same
way the two lists are, so a trait that frees nothing — Faction, Weather and
Stance among them — fires on one click and raises no dialog at all.

Beside every live **Re-roll** sits **Set…**, for when you know what you want
rather than wanting another draw. It opens a list of the values that trait
could take _on this NPC_, which is not the whole table: the roller gates most
tables on what the NPC already is, so a civilian's Outfit list comes back as
105 bullets of which 56 are on offer and 49 — every military uniform and
plate carrier — are ruled out by the Role's `civ` flag. That answer is
computed by `generate-npc.py --trait-choices`, which runs the roller's own
filters; nothing in this app works out what is legal, because a second copy
of that filter chain would drift from the real one silently and the list
would simply stop being true.
The dialog separates two things that are easy to confuse. A value can be
_ruled out_ — the traits above it mean the roller would never have drawn it —
or it can be legal in itself but _leave something below it contradicting_,
like a `notac` kimono under a hard-tech visor. Both are greyed, both stay
pickable (you are allowed to overrule the tables; `--set-trait` always has),
and each says which trait it clashes with and what that trait currently is.
Only the second kind offers a fix: a checkbox that re-rolls the conflicting
traits along with your choice. It names them, and says when more will move
than it named — releasing a trait re-rolls its whole cascade, since freeing
Outfit while Headgear, Weapon and Gear stayed pinned to bullets chosen for
the outfit that just went would recreate the contradiction one level down.
Leave it unticked and nothing but the trait you set changes. Set… appears
wherever Re-roll is live and nowhere else — an NPC without raw bullets has
nothing to pin the rest of itself to, and the greyed Re-roll already says so.

## Related

- [The six tabs](../../README.md#the-six-tabs) - the tab this page belongs to, and its five siblings.
- [Import Generated Art](import-generated-art.md) - Review generated NPCs and copy the ones you want into Foundry.
- [Create Spaceship](create-spaceship.md) - Roll spaceships, with ship type, size and theme as pinned controls.
- [Documentation index](../index.md) - every maintained page for this project.
