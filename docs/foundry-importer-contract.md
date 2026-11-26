---
type: "Reference"
title: "The Foundry importer contract"
description: "Request, asset and actor contracts shared by the GUI and Foundry importer."
status: stable
tags:
  - foundry-import
sources:
  - id: server
    resource: https://github.com/masterevan27/lancer-npc-import-gui/blob/e68b9ad52511c7b299127bbb590306bd70a9cab0/server.js
    title: Importer routes and authentication
  - id: importer-contract-test
    resource: https://github.com/masterevan27/lancer-npc-import-gui/blob/e68b9ad52511c7b299127bbb590306bd70a9cab0/test/importerContract.test.js
    title: Importer contract tests
  - id: config-example
    resource: https://github.com/masterevan27/lancer-npc-import-gui/blob/e68b9ad52511c7b299127bbb590306bd70a9cab0/config.example.json
    title: Example configuration including secret
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:20:00-05:00
stale_after: 2026-12-06T00:00:00Z
---
# The Foundry importer contract

This server's `/importer/*` routes are consumed by
`scripts/importer.js` inside the Foundry module of
[foundryvtt-to-sillytavern-nhp-uplink](https://github.com/masterevan27/foundryvtt-to-sillytavern-nhp-uplink),
which ships inside `module.zip`. The two live in different repositories and
version independently, and a released module is already installed in worlds
nobody here can update.

**So these three routes cannot change unilaterally.** `test/importerContract.test.js`
pins them. A failure there means a shipped Foundry module has been broken.

## Direction

Foundry only ever calls *out*. This server never reaches into a running world,
and the module declares `"socket": false`. Exactly one client polls: the primary
active GM.

## Authentication

Every `/importer/*` request carries:

```
X-Import-Gui-Key: <config.secret>
```

An empty `secret` in `config.json` disables the check. A mismatch is
`401 {"error": "bad or missing X-Import-Gui-Key"}`. If the header is absent,
the server also accepts the secret as a `key` query parameter (e.g.
`?key=<config.secret>`) as a fallback — the Foundry client always sends the
header, so this only matters for a request made some other way.

Responses set `Access-Control-Allow-Origin`, because these requests are
cross-origin from Foundry's browser page. The `/api/*` routes do not need this —
they are same-origin with the page this server itself serves.

## `GET /importer/pending`

Returns jobs the GM queued and marks each one `sent`.

```json
{ "jobs": [
  {
    "jobId": "<uuid>",
    "itemId": "<generator's stable item id>",
    "kind": "npc",
    "name": "...",
    "callsign": "...",
    "role": "... or null",
    "faction": "... or null",
    "portraitPath": "<path relative to Foundry's Data/>",
    "tokenPath": "<path relative to Foundry's Data/>",
    "status": "sent",
    "queuedAt": 1234567890,
    "sentAt": 1234567890
  }
] }
```

`portraitPath` and `tokenPath` are already relative to Foundry's `Data/`
directory — this server resolves and, if needed, copies the files under
`config.foundryDataRoot` before queueing. The module sets them straight onto the
Actor; no file transfer happens over this connection.

A job left `sent` for more than two minutes (`SENT_STALE_MS`) is re-offered on
the next poll, so a GM who reloaded mid-import is not stuck.

**Optional fields, present only when the source generator recorded them.** A
module that does not know these keys must ignore them; a job that lacks them
behaves exactly as before.

- `actorType` — the Foundry Actor type to create (`"npc"`, `"deployable"`).
  Absent ⇒ the module's existing default. **A module that does not recognise
  the value must fall back to its default rather than fail** — the ship type
  is a configured guess, not a verified one.
- `tokenWidth`, `tokenHeight` — the prototype token's footprint in **grid
  units**, integers ≥ 1. Absent ⇒ 1×1. A Lancer spaceship is 1, 2, 3 or 5
  hexes wide. When the two differ the module should also set
  `texture.scaleX`/`scaleY` to fit and leave `lockRotation` false.
- `role` and `faction` are NPC trait names and are `null` for kinds that have
  no such traits. Do not substitute another trait into them.

`actorType` is emitted only when the deployment has configured one *for that
item's kind* — `config.foundryNpcActorType` / `config.foundrySpaceshipActorType`,
each independently empty-or-set. In the shipped default config, only spaceship
jobs carry `actorType` (`"deployable"`); NPC jobs carry none, which is today's
existing wire behaviour preserved byte-for-byte.

A worked example — a ship job with a recorded size, under the shipped default
config:

```json
{
  "jobId": "8c2c9e5e-....",
  "itemId": "ship-aurora-drift-1",
  "kind": "spaceship",
  "name": "Aurora Drift",
  "callsign": null,
  "role": null,
  "faction": null,
  "portraitPath": "LancerSpaceships/Frigate/Aurora Drift/portrait.png",
  "tokenPath": "LancerSpaceships/Frigate/Aurora Drift/token.png",
  "actorType": "deployable",
  "tokenWidth": 3,
  "tokenHeight": 2,
  "status": "sent",
  "queuedAt": 1234567890,
  "sentAt": 1234567890
}
```

`tokenWidth`/`tokenHeight` here are `3`/`2` — the manifest entry's
**`gridWidth`/`gridHeight`** — even though that same entry's own
`tokenWidth`/`tokenHeight` fields (the rendered canvas) might read `1728`/
`1152` pixels. The wire's field names are pixels' names on the manifest but
grid units on this endpoint; see `queueImport()` in `server.js`.

Until the module is bumped, a spaceship imports as a 1×1 actor of the
module's default type with correct art — degraded, never wrong.

## `POST /importer/complete`

```json
{ "jobId": "...", "itemId": "...", "ok": true, "actorId": "...", "actorUuid": "...", "error": "only when ok is false" }
```

`200 {"ok": true}` when the `jobId` matches the job held for that `itemId`;
`409 {"ok": false}` when it does not. A `409` is not an error condition — it is
how a duplicate or stale report is refused.

## `POST /importer/reconcile`

```json
{ "entries": [ { "itemId": "...", "actorId": "...", "actorUuid": "..." } ] }
```

The **full** set of Actors currently carrying the module's `importItemId` flag,
sent on every poll. This server replaces its index with it, so deleting an Actor
in Foundry makes that item importable again on the next tick and a fresh machine
with no local state still sees the right picture on first connect.

- `kinds` (optional array of strings) — the item kinds this report covers.
  Omitted ⇒ `["npc"]`, so a module that only scans NPC actors cannot
  un-import a spaceship it never looked for.

Returns `200 {"ok": true, "tracked": <index size>}`.

## Changing any of this

Land the server change and the module change together, and bump the module. If
the module cannot be updated in step, add a route rather than altering one.

## Related

- [Import Generated Art](tabs/import-generated-art.md) - the tab that sends these requests.
- [Known Issues](known-issues.md) - recorded limitations, including import edge cases.
- [Documentation index](index.md) - every maintained page for this project.
