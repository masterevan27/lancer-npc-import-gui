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

Clone the repository, copy `config.example.json` to `config.json`, point
it at your generator checkout and Foundry data folder, and run
`node server.js`. Every configuration key, the optional ComfyUI and
SillyTavern paths and the Secret mode settings are in
[Install and configuration](docs/install.md).

## The six tabs

Each tab has its own page:

- **[Import Generated Art](docs/tabs/import-generated-art.md)** - Review generated NPCs and copy the ones you want into Foundry.
- **[Create NPC](docs/tabs/create-npc.md)** - Roll new NPCs with per-table trait overrides and presets.
- **[Create Spaceship](docs/tabs/create-spaceship.md)** - Roll spaceships, with ship type, size and theme as pinned controls.
- **[Create Background](docs/tabs/create-background.md)** - Build dynamic scenes and reference-based battlemaps.
- **[Trait Imports](docs/tabs/trait-imports.md)** - Approve staged reference-image trait candidates into the roll tables.
- **[Tables](docs/tabs/tables.md)** - Edit the generator roll tables, their weights and their flags.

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

Run the test suite, recapture the screenshots and bump the version for
every change: [Development](docs/development.md).

### Screenshots

The images in [`examples/`](examples/README.md) are captured by
`scripts/capture-screenshots.js`; rerun it when a change alters what one
of them shows. See [Development](docs/development.md#screenshots).

### Release versioning

The GUI release version lives in `lib/version.js` and is shown in the top
bar on every tab. Increment it once per completed change. The full rules
are in [Development](docs/development.md#release-versioning) and
[Versioning](docs/VERSIONING.md).

## License

GPL-3.0-or-later — see [LICENSE](LICENSE).

LANCER is a trademark of Massif Press. This is an unofficial community tool with
no affiliation to Massif Press, Foundry Gaming LLC, or the SillyTavern project.

## Documentation bundle

Start at [docs/index.md](docs/index.md). Follow the pinned metadata and validation
workflow in [docs/OKF.md](docs/OKF.md) when maintaining project documentation.
