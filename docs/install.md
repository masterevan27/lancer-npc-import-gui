---
type: "Runbook"
title: "Install and configuration"
description: "Clone, configure and run the Import GUI, and what each config key does."
status: draft
tags:
  - setup
sources:
  - id: config-example
    resource: ../config.example.json
    title: Every configuration key
  - id: paths
    resource: ../lib/paths.js
    title: Derived configuration paths
  - id: server
    resource: ../server.js
    title: Configuration loading and the HTTP listener
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:10:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Install and configuration

Get the GUI running against your generator checkout and Foundry data folder, and set each configuration key it reads.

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
overrides the saved default for that run. See [Docker and ComfyUI troubleshooting](comfyui-deployment.md)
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
table choices and fixed values; see [Secret tables and presets](secret-mode.md#secret-tables-and-disabled-default-tables).
- `secretTablesDir` — your own `.json` or `.md` roll tables, offered on
**Create NPC** in Secret mode. Defaults to `secret-tables/` beside
`npcTablesPath`, which the generator repo gitignores. See
[Secret tables](secret-mode.md#secret-tables-and-disabled-default-tables).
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
[docs/known-issues.md](known-issues.md) before moving them.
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

## Related

- [Lancer NPC Import GUI](../README.md) - what the tool is and the tabs it offers.
- [Docker and ComfyUI troubleshooting](comfyui-deployment.md) - the GUI listener versus its ComfyUI backend, and the deployed copies.
- [Documentation index](index.md) - every maintained page for this project.
