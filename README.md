# Lancer NPC Import GUI

A local web tool for turning NPCs rolled by `generate-npc.py` (from the
[lancer-art-generator](https://github.com/masterevan27/lancer-art-generator)
repo, cloned beside this one: `G:\GIT-REPOS\lancer-art-generator`) into Foundry VTT Actors — and for
curating the roll tables that generator draws from — instead of hand-copying
files through Foundry's file picker and hand-editing markdown.

It is a companion to
[foundryvtt-to-sillytavern-nhp-uplink](https://github.com/masterevan27/foundryvtt-to-sillytavern-nhp-uplink),
whose Foundry module contains the half that actually creates the Actors. It has
no dependency on that project's SillyTavern narration relay and works whether or
not you use SillyTavern at all.

![The library grid, showing generated NPCs with their status badges and role categories](examples/01-import-grid.png)

More screenshots — the detail sheet, the 3D and animated-portrait panels, the
expression sprites, the roll-table editor and the phone layout — are in
[`examples/`](examples/README.md).

## What you need

- **Node 20 or newer.** The application uses only Node's standard library.
  The optional [documentation checker](docs/OKF.md) has separate locked
  dependencies under `.okf/tools` and requires Node 20.19 or newer.
- **Python and `generate-npc.py`**, from the
  [lancer-art-generator](https://github.com/masterevan27/lancer-art-generator)
  repo, cloned beside this one: `G:\GIT-REPOS\lancer-art-generator`.
  This tool reads that script's `.generated-npcs.json` run log directly
  off disk, and reads and writes its `npc-generator-tables.md`.
- **The Foundry module**, installed and configured — see
  [Point Foundry at this server](#point-foundry-at-this-server).

## Install

This repository needs no Python `.venv` or `requirements.txt` of its own.
The sibling art generator uses Python's standard library only. If you create
an optional `.venv` there, set this GUI's `pythonExecutable` in `config.json`
to `G:/GIT-REPOS/lancer-art-generator/.venv/Scripts/python.exe` (adjust for
your checkout), then restart the server. See the generator's
[Python setup](https://github.com/masterevan27/lancer-art-generator#python-setup).

```bash
git clone https://github.com/masterevan27/lancer-npc-import-gui
cd lancer-npc-import-gui
cp config.example.json config.json
```

Edit `config.json`. Only these five matter, and only the last two are
required — `port`, `host` and `secret` all fall back to the values below
when omitted:

```json
{
  "port": 5089,
  "host": "127.0.0.1",
  "secret": "",
  "npcManifestPath": "<path to generate-npc.py's .generated-npcs.json>",
  "foundryDataRoot": "<path to your Foundry install's Data directory>"
}
```

`host` is the address the **GUI listens on**, not the ComfyUI server address.
Use `0.0.0.0` inside a Docker bridge container so its reverse proxy can reach
it. Save the image backend under **Settings → ComfyUI → Host / FQDN and Port**.
Use a hostname or IP and port `8000`, or an `https://` hostname and port `443`
for an HTTPS reverse proxy. Restart after saving. A blank host keeps
auto-detection or the local relay. These defaults apply to Create NPC and
Create Spaceship, including Secret mode; other generation operations keep
their existing backend selection. The public Create form's server field
overrides the saved default for that run. See [Docker and ComfyUI troubleshooting](docs/comfyui-deployment.md)
for the sfdockerhost1 setup and verification commands.

Once the server is running, every key below can also be changed from
**⚙ Settings** in the GUI's top bar. The dialog groups the keys by area and
shows each blank field's default or derived path in grey. It warns about set
paths that don't exist. Saving merges into `config.json`, keeps any keys it
doesn't know, and backs up the previous file as `config.json.bak`. The server
reads its config only at startup, so **restart it after saving**; the dialog
keeps a notice up until you do. Saving is allowed only from the machine running
the server, or from elsewhere with the shared `secret`, because
`pythonExecutable` and the script paths are commands the server runs.

Everything else in `config.example.json` is optional and derived by default:

- `pythonExecutable` / `generateNpcScript` — how to invoke the generator for
  **Create NPC** and **Regenerate**. Default `python`, and the script bundled
  alongside `npcManifestPath`.
- `generate3dScript` — `generate-3d.py`, behind the detail sheet's **3D model**
  panel. Defaults to the script beside `generateNpcScript`, which is where it
  lives in the generator repo; set it only if you have moved that one file.
- `animatePortraitScript` — `animate-portrait.py`, behind the detail sheet's
  **Animated portrait** panel. Same default and the same reason to set it.
- `generateExpressionsScript` — `generate-expressions.py`, behind an NPC
  detail sheet's **Expressions** panel. It defaults beside
  `generateNpcScript`; override it only when the expression CLI was moved on
  its own. `expressionTablesPath` defaults to `expression-tables.md` beside
  `npcTablesPath`, and `expressionPresetsDir` defaults to
  `presets/expressions/`. Those overrides are passed to the CLI as explicit
  `--manifest` and `--tables` paths, so a relocated manifest or tables file is
  used by both the editor and renders.
- `sillyTavernCharactersDir` — SillyTavern's `data/<user>/characters` folder.
  It is empty by default and no path is inferred. Set it to enable the
  Expressions panel's explicit import action; an unset or non-folder path is
  reported rather than created.
- `generateArtScript` — `generate-art.py`, behind the **Create Background** tab's
  Render button. Same default as the two above and the same reason to set it.
- `backgroundsDir` — every background still and loop the tab shows, and the
  only folder it reads. Defaults to `output/backgrounds` under the generator
  root. This one is worth pointing elsewhere: it is the folder you will want
  beside SillyTavern, and the tab takes whatever is in it.
- `sillyTavernBackgroundsDir` — SillyTavern's own backgrounds folder,
  `data/<user>/backgrounds` under its install (`default-user` unless you have
  made accounts). **Empty by default and derived from nothing**, because
  SillyTavern's location has no relation to the generator's. Set it and every
  background grows an **Import into SillyTavern** button that copies the still
  and its loop straight into that folder, where SillyTavern's Backgrounds panel
  lists them; leave it empty and the button stays hidden. A path that is set
  but not a folder is reported, never created, since a folder SillyTavern does
  not read would fill up silently.
- `backgroundPromptsDir` — where the scene catalogues live. Defaults to the
  folder holding `npcTablesPath`, and every `*-background-art-prompts.md` in it
  becomes a catalogue in the picker, so a new one needs no config edit.
- `backgroundTablesPath` — the file whose `## Background Animation` table is
  the motion-prompt pool. Defaults to `scene-and-spaceship-tables.md` beside
  `npcTablesPath`.
- `foundryNpcSubdir` — the folder imports are nested under inside
  `foundryDataRoot`. Default `LancerNPCs`.
- `npcTablesPath` / `stagedImportsDir` — where the generator's own
  `npc-generator-tables.md` and its `npc-trait-import` skill's staged candidates
  live, for the **Tables** and **Trait Imports** tabs.
- `stagedRefsDir` — the reference images copied beside each staged run, shown
  on the **Trait Imports** detail sheet. Defaults to `refs/` inside
  `stagedImportsDir`; worth pointing elsewhere only to put them on another
  disk, since at roughly a megabyte an image they are the one thing here that
  gets large.
- `presetsDir` — where saved table presets are written.
  Secret Create NPC presets are stored separately in its `secret-presets/`
  subfolder and are available only after Secret login. They include secret
  table choices and fixed values; see [Secret tables and presets](docs/secret-mode.md#secret-tables-and-disabled-default-tables).
- `secretTablesDir` — your own `.json` or `.md` roll tables, offered on
  **Create NPC** in Secret mode. Defaults to `secret-tables/` beside
  `npcTablesPath`, which the generator repo gitignores. See
  [Secret tables](docs/secret-mode.md#secret-tables-and-disabled-default-tables).
- `secretPromptsDir` — your own `.md` secret prompt templates, offered on
  **Create NPC** in Secret mode. Defaults to a `secret-prompts/` sibling of
  `secretTablesDir`.
- `traitOddsSamples` — rolls behind each sampled NPC/spaceship percentage on
  the **Tables** tab. Expression percentages are exact and do not use it.
  Default 20000, about six seconds; fewer settles sooner and wobbles more.

Eleven more exist for spaceships, and every one of them is optional in the same
way — a GUI pointed at a generator repo that has no `generate-spaceship.py`
hides the ship half of itself rather than offering buttons that fail when
clicked. The server reports which kinds it can actually generate (it looks for
each kind's script on disk), and the page removes the **Create Spaceship** tab
and the **Spaceships** entry on the **Tables** tab's kind select when the ship
script is not among them. The **Spaceships** category on the Import tab is
counted from the manifest instead, so it appears once you have generated a
ship and keeps showing the ships you already have even if the script later
moves. Nothing about the NPC half of the page depends on any of this: if that
report is missing or the request for it fails, every control stays exactly
where it was. The eleven:

- `generateSpaceshipScript` — `generate-spaceship.py`. Defaults to the script
  beside `generateNpcScript`, which is where it lives in the generator repo, and
  its presence is what turns the ship half of this app on at all.
- `spaceshipTablesPath` — the ship roll tables, `spaceship-generator-tables.md`,
  under `prompts/` beside that script by default. This is a *different file*
  from `npcTablesPath` and both carry a `## Backdrop`, which is why every route
  that names a table also names a kind.
- `spaceshipStagedImportsDir` / `spaceshipStagedRefsDir` — the ship half of the
  **Trait Imports** staging, defaulting to `staged-imports-spaceship/` **beside**
  `staged-imports/` rather than inside it. See
  [docs/known-issues.md](docs/known-issues.md) before moving them.
- `spaceshipPresetsDir` / `spaceshipCreatePresetsDir` — ship table presets and
  Create-Spaceship form presets, under `presetsDir/spaceship/` by default so
  there is one folder to move rather than two.
- `foundrySpaceshipSubdir` — the folder ship imports nest under inside
  `foundryDataRoot`. Default `LancerSpaceships`.
- `foundrySpaceshipActorType` — the `actorType` the Foundry module is told to
  create a ship as. Default `deployable`; one line to change if the Lancer
  system wants something else.
- `foundryNpcActorType` — the same for NPCs, and **empty by default**: the
  field is omitted from the payload entirely when it is empty, so today's NPC
  import is byte-for-byte what it always was. Set it to `npc` if you want the
  field sent.
- `spaceshipOutputRoot` — passed to the ship generator as `--out-root` when
  non-empty. Deliberately not `--out`: that names a single *run* folder, so a
  configured `--out` would pin every ship run to one directory.
- `manifestPath` — a preferred alias for `npcManifestPath`; whichever is set
  is the one resolved and checked at startup.

Then:

```bash
node server.js
```

and open <http://127.0.0.1:5089>.

## The six tabs

- **Import Generated Art**

  ![An NPC's detail sheet: portrait, token and animated loop, with the prompts and traits below](examples/02-detail-sheet.png)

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
- **Create NPC**

  ![The Create NPC form with a trait override open, its search narrowed and the full bullet printed below](examples/07-create-npc.png)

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
- **Create Spaceship**

  ![The Create Spaceship form, with ship type, size and theme left to the roller](examples/08-create-spaceship.png)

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
- **Create Background**

  ![The Create Background tab's dynamic scene builder, with environment, view, scene life and layout notes](examples/09-create-background.png)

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
  [Dynamic backgrounds and battlemaps](docs/dynamic-backgrounds.md).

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
- **Trait Imports**

  ![Staged trait candidates in Pictures view, each tile the reference image a bullet was read from](examples/11-trait-imports.png)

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
- **Tables**

  ![The Faction table, each bullet with its weight, sampled percentage and flag checkboxes](examples/12-tables.png)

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
  [known-issues.md](docs/known-issues.md) for the one case that can still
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
in [lib/kinds.js](lib/kinds.js) rather than of branching every route again.

## Point Foundry at this server

In Foundry: **Game Settings → Configure Settings → FoundryVTT to SillyTavern NHP
Uplink**. Set **Import GUI server URL** to this server's address (default
`http://127.0.0.1:5089`), and **Import GUI shared secret** to match
`config.secret` if you set one.

The module's primary GM client polls this server and creates the Actors; a badge
on each card flips to **Imported** once that's done. Deleting the Actor in
Foundry clears the badge again on the next poll, so re-importing later is safe.

The wire format between the two is fixed and documented in
[docs/foundry-importer-contract.md](docs/foundry-importer-contract.md). Read it
before changing any `/importer/*` route — the client ships inside a released
`module.zip`.

## Art styles and Secret mode

To choose values before generating an NPC, open **Create NPC** and click
**+ Set trait** under **Set traits**. Choose a table, then search and select its value. These selections
apply in both normal and Secret mode.

To change a generated NPC, open its card under **Import Generated Art** (use
**Secret Images** for a private NPC) and click **Set…** beside a trait. The same
searchable picker shows the current value and any conflicts, with an option to
re-roll conflicting traits. Setting a value updates the stored traits and
prompts; click **Regenerate** to update the images. Set requires an NPC with
recorded raw traits, as in normal mode.

NPC, spaceship, and background creation include an **Art style** selector. The
generator's `art-styles.json` supplies the custom choices. **Default** preserves
the existing generator prompts. Choose **None (no art style)** to omit the house
rendering style and the `Art style:` suffix; custom styles with blank or
whitespace-only prompts behave the same way. Both built-in choices remain
available when the file is missing or empty, including in regeneration selectors.
Selected styles appear on image cards and details. Update the generator together
with the GUI to use `none`. A catalog entry may carry a short `description`; the
selectors show it in parentheses after the name and as the option's tooltip, and
the built-in choice reads **Default (house painterly illustration)**.

NPC creation and the Regenerate panel also include a **Color guidance** selector,
fed by the generator's `color-guidance.json` (override with `colorGuidancePath`).
Each entry replaces the house "Keep the palette restrained - greys, olive drab and
rust" sentence in the NPC prompts; **Default** keeps it and is listed as **Default
(house palette: greys, olive drab and rust)**. Entries with a `description` show it
the same way, and **Random (a random catalog palette)** picks one of them. Choose
**None (no colour guidance)** to leave the palette sentence out of the prompt entirely; a rolled glow
keeps its own line. Both built-in choices remain available when the file is missing
or empty. The detail sheet shows the guidance an NPC was rendered with, and
Regenerate preselects it. Update the generator together with the GUI to use `none`.

For private generation, configure a username, password hash, and separate image
folder, then open **Settings → Secret**. Hidden styles only become available after
login. All images created in Secret mode appear under the red **Secret Images**
pill, with server authentication protecting the files and metadata. **Leave Secret**
ends the session. See [configuration and access controls](docs/secret-mode.md).

While logged in, **Create NPC** grows a **Secret tables** section: every
`.json` or `.md` table file in `secretTablesDir` with a checkbox per table, and
a checkbox for every default NPC table to switch off, including Backdrop and
Callsigns. A ticked secret table rolls one weighted value
per NPC and the values are appended to the prompt; a ticked default table stays
rolled but its clause leaves the prompt, which is how a table of your own takes
Stance's place without fighting it. Names, callsigns and Theme already add no
direct prompt text and remain in metadata. Update the generator alongside the
GUI and restart the GUI server to load its expanded checkbox list. Both are Secret-mode only and the public
form never sends them. Private tables can be gated with `#tag`s on bullets and
`(when: tag)` on headings; see docs/secret-mode.md.

## Development

Images generated after loading, importing, or saving a Create preset show
**Preset: name** on their cards, including Secret images and spaceships. The
name records the starting preset even if you adjust the form afterward, and
survives preset deletion and image regeneration. Older images without recorded
preset metadata stay unlabeled. Update the generator alongside the GUI for the
new `--preset-name` option.

### Screenshots

The images in [`examples/`](examples/README.md) are captured by
`scripts/capture-screenshots.js`. Rerun it after a change that alters what any
of them shows:

```bash
node scripts/capture-screenshots.js          # every shot, and the gallery index
node scripts/capture-screenshots.js 07 12    # just these
node scripts/capture-screenshots.js --list   # the shot list
```

It needs Chrome (set `CHROME` if it is somewhere unusual) and nothing else —
Node's built-in WebSocket drives it over the DevTools Protocol, so there is
still no `package.json` here. It starts its own server on port 5099 against a
copy of your `config.json` with `secretMode` and the secret paths removed, so
it neither touches nor depends on whatever you have running on 5089.

Secret mode is kept out of the images in three independent ways: that stripped
config gives the server no credentials to authenticate against, no shot goes
near the Secret controls, and before each capture the script checks the region
it is about to photograph for any Secret-mode element and **aborts the run**
rather than writing a file if it finds one. That guard is why the Settings shot
is cropped and the Create NPC shot starts at Count — the dialog's header
carries the Secret button, and the workflow hint above Count mentions Secret
mode.

### Release versioning

The GUI release version starts at `1.0.0` and is displayed in the top bar on
every tab. Each component is limited to two digits and uses the conventional
unpadded form shown in the examples.

Increment the version once for every completed change to the website, including
changes made or committed directly to `main`, even when no branch or worktree
is merged. After a merge, ensure its changes include a version increment; do
not increment twice for the same change. Small
changes, including almost all small fixes, increment the subversion: `1.0.1`.
Large changes increment the minor version and reset the subversion: `1.1.0`.
If a subversion increment would move past `99`, increment the major version and
reset the minor version and subversion. Ask the project owner before making a
major version increase for any other reason.

```bash
node --test --test-concurrency=4 --test-timeout=120000 "test/*.test.js"
```

Expect every discovered test to pass. The exact count changes whenever coverage
is added. No install step; the suite spawns real `server.js` child processes against synthetic fixture
directories, never your real `config.json` or tables. Each test file binds a
**fixed** port because `node --test` runs files concurrently — a new test file
needs a port no other file uses. Four pairs currently break that rule and share
one: 5219 (`api.createPresets`, `api.setFlag`), 5220 (`ui.overrideRow`,
`ui.tableFlags`), 5241 (`api.sillyTavernImport`, `api.tableGroups`) and 5242
(`ui.sillyTavernImport`, `ui.tableGroups`). Each passes alone; a combined run
fails one of the pair only when the two happen to overlap.

**One test reads outside the repo, and a green run does not always mean what it
looks like.** `every flag the live tables use has a checkbox`
(`test/tableFlags.test.js`) compares `lib/tableFlags.js`'s vocabulary against
the *live* tables in a `lancer-art-generator` checked out beside this repo. It
skips entirely when no generator sits beside one, so a green run elsewhere —
CI included — is not evidence the vocabularies agree. Two hermetic tests beside
it (`Glow placement's prop gates each have a checkbox` and `Faction's
'unaffiliated' marker has a checkbox`) pin the six flags that check last caught
drifting, so dropping those again fails everywhere rather than nowhere; they
are a backstop for the known cases, not a replacement for the live comparison.

**The concurrency cap is not decoration; leave it on.** `node --test`
defaults its concurrency to the machine's CPU count, and every file here spawns
a real server and waits up to 20 seconds for it to answer. Past a certain
number of servers coming up at once, one of them loses that race — and the
runner then waits forever rather than failing, so the symptom is a suite that
never finishes and never says why. Measured on a 16-CPU machine at 55 test
files: 53 files finish clean at the default, 54 hangs, 55 hangs; all 55 pass at
`--test-concurrency=8` in 8.8s. Serially (`--test-concurrency=1`) they also
pass, in 59.9s — which is why the cap is a middling number rather than 1.

That was 55 files. At **59** — after the spaceship and flag-editor branches
landed together — 8 is no longer enough on the same machine: two files lose the
readiness race and fail with `ECONNRESET`, though each passes alone. **4 is the
current working number**, and the fact that it moved within a single merge is
the point of the paragraph below.

**That number is this machine's, not a constant, and the headroom shrinks as
the suite grows.** The rule worth carrying is roughly half your CPU count, and count
*servers*, not files. `--test-concurrency` caps the files in flight, but the
thing that loses the readiness race is a server start, and a file starts a
fresh one for every test in it: `test/ui.shipCreate.test.js` starts 23 over its
run, `api.presets` 15, `ui.rerollConfirm` 14. So the suite performs several
hundred server starts, not 59. Adding a *file* raises the peak; adding tests to
an existing file lengthens the run instead, since every file holds only one
server at a time — each binds a single port, so it could not do otherwise — which is why
the cap works at all; what it does not do is stay safe on its own as the suite
grows. Lower it if you run the suite alongside your own dev server, which is
one more process competing for the same CPUs. CI does not pin it at all: an
`ubuntu-latest` runner is 4 vCPU, so `node --test`'s own default there is
already below the cap measured here, and pinning 8 would have doubled it.

**`--test-timeout=120000` is the safety net, and it belongs in every run.**
Without a per-test deadline a file that loses the readiness race hangs the
whole runner with no output; with one, it fails by name in two minutes — far
above the slowest real test here, far below anything worth sitting through.
Supported on the whole supported Node range (added in 20.11), and CI passes it
too.

Ports are written two ways, which is worth knowing before you pick one: of the
72 test files, most declare `const PORT = ...` at the top and pass that, while
eight (`api.createArgs`, `api.createPresets`, `api.nonTableSections`,
`api.presets`, `api.pronouns`, `api.tableBullets`, `api.traitOptions` and
`helpers.testServer`) pass a `port:` inline at each `startTestServer` call. The
enumerated half is the smaller one, and it used to be the other half — which is
the point: grep for both before claiming a number, because a collision does not
fail loudly, it hangs the run until the whole suite times out:

```bash
grep -rhoE "(port: |PORT = )5[0-9]+" test/*.test.js | sort -u
```

Ports 5193–5199, 5201–5234, 5236–5242, 5245 and 5251–5255 are taken. The
last two ranges include the expression API, panel, migration and kind-race tests.

One collision worth naming, because it does not look like a port problem when
it happens: running the suite while a previous run of it is still going produces
two processes reaching for the same fixed ports, and both hang until they time
out rather than either failing. If a run seems to have stalled, check for a
leftover `node --test` process before looking anywhere else.

The same collision bites from outside the runner, which is worth knowing
because the symptom points at the wrong thing: run a single test file while a
full `node --test "test/*.test.js"` is still going and two servers reach for
one port, surfacing as a 20-second readiness timeout in whichever test happened
to lose. Let one run finish before starting another.

CI ([.github/workflows/test.yml](.github/workflows/test.yml)) runs
`node --test --test-timeout=120000` — the same safety net, no concurrency cap
(a 4-vCPU runner already defaults below this machine's cap), and a
`timeout-minutes: 10` on the job — but without the glob, so it also picks up
`test/helpers/testServer.js` as a file
with no tests in it. Expect one more discovered file there for a helper that
declares no tests and therefore cannot fail.

Bare `node --test` is a CI-only command in practice: it discovers by walking
the tree, so run it in a working copy that has scratch directories under it —
a git worktree, say — and it goes looking through all of them. `node --test
--test-concurrency=4 --test-timeout=120000 "test/*.test.js"` is the local form
for that reason, and
the extra file's contribution is measured on its own
(`node --test "test/helpers/testServer.js"`) rather than by sitting through a
bare run.

Parked technical debt is in [docs/known-issues.md](docs/known-issues.md). The
design behind the Tables and Presets features is in
[docs/tables-editor-and-presets-design.md](docs/tables-editor-and-presets-design.md).

**How a roll actually happens**, across this repo and the generator beside it, is
drawn in [docs/rolling-pipeline.html](docs/rolling-pipeline.html) — the twenty-five
draws and their order, the flags an earlier draw leaves behind to gate a later one,
the single random stream, the round trip a Set… or Re-roll makes, and a
where-to-change-what table covering both repos. Open it in a browser; it is one
self-contained file with no build step and no dependencies. It is a picture of
code and goes stale the way code does, so it closes with a list of the specific
things that make a claim in it wrong — read that before trusting it after a change
to `REQUIRED_TABLES`, `TRAIT_DEPENDENTS` or the filter blocks in `roll_npc`.

## License

GPL-3.0-or-later — see [LICENSE](LICENSE).

LANCER is a trademark of Massif Press. This is an unofficial community tool with
no affiliation to Massif Press, Foundry Gaming LLC, or the SillyTavern project.

## Documentation bundle

Start at [docs/index.md](docs/index.md). Follow the pinned metadata and validation
workflow in [docs/OKF.md](docs/OKF.md) when maintaining project documentation.
