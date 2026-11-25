---
type: Design
title: Saved ComfyUI creation settings
description: Configure a persistent ComfyUI host and port independently of the GUI listener.
status: stable
tags: [ui]
generated:
  by: codex/unrecorded
  at: 2026-11-24T22:40:00Z
---
# Saved ComfyUI creation settings

The owner requested editable ComfyUI host and port settings, then instructed
the agent to finish, sweep documentation, land and deploy. Use the proposed
saved-defaults approach in the existing Settings dialog. Keep the public Create
form's combined server field as a per-run override, preserving existing presets.

Add `comfyuiHost` and `comfyuiPort` (default 8000) to a separate ComfyUI settings
group. A blank host preserves generator auto-detection/local relay. The host
accepts a DNS name, IPv4, IPv6 or an HTTP(S) origin without credentials, path,
query, fragment or embedded port; port is a separate integer from 1 to 65535.
HTTP is the default; an HTTPS prefix supports the lab reverse proxy.

These defaults apply to Create NPC and the shared Create Spaceship path,
including authenticated private creation. Private requests still cannot
override their backend. Other generator operations retain their existing
backend selection. Saving uses the existing protected configuration API,
backup and restart notice. Relabel the GUI listener fields to avoid confusing
them with the image backend. Do not change the generator, relay or privacy rules.

## Approaches

Saved operator defaults address repeated setup and preserve existing form and
preset compatibility. Replacing the form with split fields would only change
per-run entry and require migrating presets; it does not solve persistent
configuration. Editing the Compose relay alone is not an editable GUI setting.

## Verification

Test settings round-trip and invalid host/port rejection, endpoint assembly,
public default/override precedence, blank-host compatibility and private
creation's configured endpoint with override rejection. Run the full capped
suite, OKF and external documentation checks. Deploy only reviewed task files
with backups to the unversioned VM application, then check Settings and creation
using a temporary fixture server and generator stub, leaving production scripts
and manifests untouched.

## Related

- [Deployment runbook](../../comfyui-deployment.md)
