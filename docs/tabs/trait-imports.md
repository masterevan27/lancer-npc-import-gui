---
type: "Reference"
title: "Trait Imports"
description: "Approve staged reference-image trait candidates into the roll tables."
status: draft
tags:
  - traits
  - tables
sources:
  - id: trait-candidate-edit
    resource: ../../lib/traitCandidateEdit.js
    title: Candidate editing rules
  - id: apply-trait
    resource: ../../lib/applyTrait.js
    title: Applying an approved candidate
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:10:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Trait Imports

Review the trait candidates the npc-trait-import skill staged from reference images, and append the ones you approve as new table bullets.

- **Trait Imports**

![Staged trait candidates in Pictures view, each tile the reference image a bullet was read from](../../examples/11-trait-imports.png)

Lists reference-image trait candidates staged by the
`npc-trait-import` skill, sortable and dated, and appends the ones you approve
as new bullets in `npc-generator-tables.md`. Search the bullets, narrow to one
table, and use **Filter by** to cut the list down to the candidates you still
have to deal with — not yet imported, already imported, or the ones with and
without a reference image to check them against. Each option carries a count
of what picking it would leave, measured against whatever the search box and
the table dropdown have already narrowed the list to, so an option that would
show nothing says so before you pick it. Clicking a candidate opens its
detail sheet, which names the reference image the bullet was read from and
shows it — hover the preview for the full-size image, the same way the
generated-art sheet works. The picture is the point: whether a bullet
describes what is really in the frame is a judgment you can only make
against the frame. The skill copies each referenced image into
`prompts/staged-imports/refs/<run>/` as it stages a run, and the sheet asks
for it from there; a run staged before it did that, or one whose copies have
since been deleted, still names its source and simply shows no preview.
When the skill got a candidate wrong — a build staged under `Build (she)`
that suits a man better, a cut staged as `Hair (she) +` that reads as
`Hair (he) +` — correct it on the same sheet before importing: pick another
table (the staged table's own pronoun variants are listed first) and/or
reword the bullet, then **Save correction**. The fix is written into the
staged run, the row gets an **Edited** badge, the sheet shows what was
originally staged, and **Revert to staged** undoes it. Already-imported
candidates are read-only here; change those on the **Tables** tab.

Two views, switched with **List / Pictures** (remembered per browser).
**List** is one row per candidate. **Pictures** tiles the reference images
instead, one tile per image with a count of the traits read from it, and
clicking a tile opens that image beside every candidate taken from it, each
with its own checkbox. A large run can be worked through from the keyboard,
with the shortcuts printed under the toolbar:

| Where | Keys |
| --- | --- |
| List | `J`/`K` or `↑`/`↓` move · `Space`/`X` select · `Enter` open |
| Pictures | arrows move · `Space` select the image's traits · `Enter` open |
| Either view | `A` select all shown (again to deselect) · `U` clear selection · `/` search · `V` switch view |
| Detail sheet | `←`/`→` previous/next · `Space` select · `Enter` select and move on |
| Image sheet | `←`/`→` previous/next image · `1`–`9` toggle a trait · `A` select all · `Enter` select all and move on |

Both sheets also have the same actions as buttons. **Filter by → Selected**
lists exactly what **Import Selected** is about to append, and **Clear
selection** starts over. Import itself stays a button.

## Related

- [The six tabs](../../README.md#the-six-tabs) - the tab this page belongs to, and its five siblings.
- [Import Generated Art](import-generated-art.md) - Review generated NPCs and copy the ones you want into Foundry.
- [Create NPC](create-npc.md) - Roll new NPCs with per-table trait overrides and presets.
- [Documentation index](../index.md) - every maintained page for this project.
