---
type: Plan
title: ComfyUI settings implementation
description: Test, implement and deploy saved creation backend settings.
status: stable
tags: [ui, testing]
generated:
  by: codex/unrecorded
  at: 2026-11-24T22:40:00Z
---
# ComfyUI settings implementation

> Execute inline with superpowers:executing-plans and request a final independent review.

**Goal:** Save a ComfyUI creation host and port in Settings.
**Architecture:** A small endpoint helper validates config and builds the
generator's `--server`; existing settings metadata renders the fields.
**Tech stack:** Node standard library, existing Node tests and vanilla UI.
**Spec:** [Saved ComfyUI creation settings](../specs/2026-11-24-comfyui-settings-design.md).

## Constraints and review focus

Preserve public per-run overrides and preset formats; private overrides remain
forbidden. Blank host retains the relay. Reject malformed hosts, credentials,
paths, embedded ports and invalid port numbers; support IPv6 and HTTPS origins.
Keep listener fields separate. Apply defaults to creation only; document that
scope and the restart requirement. Preserve VM configuration/private files.

## Task 1: Saved backend settings

- [x] Add helper, settings, public argv and private argv tests.
- [x] Observe missing defaults/validation failures before implementation.
- [x] Implement `lib/comfyui.js`, settings metadata/validation, config defaults
  and Create job fallback in `server.js` and `lib/secretGallery.js`.
- [x] Run targeted tests and the full suite: 1,154 passed serially after five
  startup/readiness failures at concurrency 4. Final focused suite: 30 passed.
- [x] Update README, deployment runbook, version source/test and indexes.
- [x] Run docs-sweep, OKF/external checks and independent review. Reviewer found
  HTTPS on unbracketed IPv6 lost its scheme; regression failed, fix passed.
- [ ] Commit and fast-forward local main; record closeout.
- [ ] Back up and deploy reviewed application files to sfdockerhost1; verify
  health, saved settings and configured generator endpoint without changing
  production manifests. Record deployment evidence.

Landing and deployment outcomes are recorded in the task's dashboard closeout;
the unchecked steps above describe the remaining gates when this plan was committed.

## Related

- [Documentation index](../../index.md)
