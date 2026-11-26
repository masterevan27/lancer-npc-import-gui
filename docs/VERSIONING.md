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
  by: claude-code/claude-opus-5
  at: 2026-11-26T08:20:00-05:00
stale_after: 2027-01-18T00:00:00Z
---
# Versioning

The GUI release version remains exported from `lib/version.js`.

Version `1.3.11` records that the `.pre-comfyui-fix-20261124` backups were
deleted on 2026-11-26, once the deployment became a real checkout: the two
workflow originals are recoverable from Git history, and what the config and
Compose originals held is already written into the runbook. Documentation only.

Version `1.3.10` records that the Expressions panel is NPC-only and names the
generator command that makes sprites from any image on disk, adds the refresh
procedure that keeps the deployed copies in step with their checkouts, and
warns that VM103 has no `hunyuan3d-dit-v2-mv_fp16.safetensors`, so the 3D
panel cannot run there until that model is installed. Documentation only.

Version `1.3.9` splits the documentation into one-topic pages: the README's
six-tab walkthrough, install and development sections move into `docs/tabs/`,
`docs/install.md` and `docs/development.md`, and the tables editor design's
server and client halves into their own subpages. Every original heading stays
in its hub with a summary and a link, so existing anchors still resolve. Each
page gained a `## Related` section. Text was moved, not re-verified.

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

## Related

- [Development](development.md) - the full release-versioning rules and the checks to run first.
- [Maintain the documentation bundle](OKF.md) - validating the docs that accompany a release.
- [Documentation index](index.md) - every maintained page for this project.
