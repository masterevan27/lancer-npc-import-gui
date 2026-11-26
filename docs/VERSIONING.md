---
type: "Reference"
title: "Versioning"
description: "Release version source, increment rules and automation for this repository."
status: stable
tags:
  - documentation
  - versioning
sources:
  - id: version-module
    resource: ../lib/version.js
    title: Displayed release version source
  - id: version-test
    resource: ../test/version.test.js
    title: Displayed version test
generated:
  by: codex/unrecorded
  at: 2026-11-24T22:40:00Z
stale_after: 2027-01-18T00:00:00Z
---
# Versioning

The GUI release version remains exported from `lib/version.js`.

Version `1.3.8` records how the sfdockerhost1 deployment is actually wired —
the Git checkouts beside the unversioned copies the containers run, the single
`./projects` bind mount, the deployed virtualenv and configs a refresh must
preserve, and how to give a deployed copy a recoverable revision — together
with the 2026-11-26 finding that the expression LoRA was missing from VM103
rather than misnamed. Documentation only; no GUI behaviour changed.

Version `1.3.7` adds saved ComfyUI host and port defaults in Settings for
NPC and spaceship creation, while preserving public per-run overrides and
auto-detection when the configured host is blank.

Every completed change should update the project version once, including changes made directly on the default branch. Use patch/subversion increases for ordinary changes, minor increases for larger compatible changes, and reserve major increases for intentional breaking or owner-approved releases. Use conventional unpadded numeric versions where the existing project format permits it.

Canonical version source: [`lib/version.js`](../lib/version.js). Keep this file as the agent-facing explanation of that source; do not create a competing version field when release automation already owns the version.

The existing source is authoritative for this project. Update it according to the project workflow before reporting a completed change.

