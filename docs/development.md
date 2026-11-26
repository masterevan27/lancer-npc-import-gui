---
type: "Runbook"
title: "Development"
description: "Run the tests, recapture the screenshots and apply the release versioning rules."
status: draft
tags:
  - testing
  - versioning
sources:
  - id: capture-screenshots
    resource: ../scripts/capture-screenshots.js
    title: Screenshot capture script
  - id: version
    resource: ../lib/version.js
    title: Release version source
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:10:00-05:00
stale_after: 2027-02-26T00:00:00Z
---
# Development

What to run after a change: the test suite, the screenshot capture, and the version bump every change needs.

Images generated after loading, importing, or saving a Create preset show
**Preset: name** on their cards, including Secret images and spaceships. The
name records the starting preset even if you adjust the form afterward, and
survives preset deletion and image regeneration. Older images without recorded
preset metadata stay unlabeled. Update the generator alongside the GUI for the
new `--preset-name` option.

## Screenshots

The images in [`examples/`](../examples/README.md) are captured by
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

## Release versioning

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

CI ([.github/workflows/test.yml](../.github/workflows/test.yml)) runs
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

Parked technical debt is in [docs/known-issues.md](known-issues.md). The
design behind the Tables and Presets features is in
[docs/tables-editor-and-presets-design.md](tables-editor-and-presets-design.md).

**How a roll actually happens**, across this repo and the generator beside it, is
drawn in [docs/rolling-pipeline.html](rolling-pipeline.html) — the twenty-five
draws and their order, the flags an earlier draw leaves behind to gate a later one,
the single random stream, the round trip a Set… or Re-roll makes, and a
where-to-change-what table covering both repos. Open it in a browser; it is one
self-contained file with no build step and no dependencies. It is a picture of
code and goes stale the way code does, so it closes with a list of the specific
things that make a claim in it wrong — read that before trusting it after a change
to `REQUIRED_TABLES`, `TRAIT_DEPENDENTS` or the filter blocks in `roll_npc`.

## Related

- [Versioning](VERSIONING.md) - the machine-readable version source and the increment rules.
- [Maintain the documentation bundle](OKF.md) - validate the docs and understand coverage.
- [Documentation index](index.md) - every maintained page for this project.
