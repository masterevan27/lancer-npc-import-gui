---
type: Runbook
title: Docker and ComfyUI troubleshooting
description: Distinguish the GUI bind address from its ComfyUI backend and verify the sfdockerhost1 deployment.
status: stable
tags: [testing]
sources:
  - id: server
    resource: ../server.js
    title: GUI configuration and generator process
  - id: kinds
    resource: https://github.com/masterevan27/lancer-npc-import-gui/blob/f1da98fa05fedc8629edb736d6ba660dc52db022/lib/kinds.js
    title: Generator server argument
  - id: comfyui
    resource: ../lib/comfyui.js
    title: Saved endpoint validation and assembly
  - id: settings
    resource: ../lib/settings.js
    title: Editable backend fields
  - id: gallery
    resource: ../lib/secretGallery.js
    title: Configured private creation endpoint
generated:
  by: codex/unrecorded
  at: 2026-11-24T22:40:00Z
stale_after: 2027-02-22T22:15:00Z
---
# Docker and ComfyUI troubleshooting

The GUI's `config.json` **host** controls the Node HTTP listener. It must
resolve to an interface in the GUI's own network namespace. In a Docker bridge
container use `0.0.0.0`; the Docker network and reverse proxy control access.
Putting a remote ComfyUI hostname here can crash the GUI with
`listen EADDRNOTAVAIL`, before generation is attempted.

Under **Settings → ComfyUI**, save **Host / FQDN** and **Port** separately.
The host accepts a DNS name or IP, with an optional `http://` or `https://`
prefix. Enter the port in its own field (1–65535, default 8000), with no
credentials, path, query or fragment in the host. For the lab HTTPS proxy,
use `https://comfyui.lab.spiralfrenzy.com` and port `443`; for the VM directly,
use `10.8.30.23` and port `8000`. Restart the GUI after saving.

The public Create form's ComfyUI server value overrides that saved default
for a single run and is passed to the generator as `--server`. A blank form
field uses the saved default; if the saved host is also blank, the generator
probes localhost. A local relay can provide that endpoint while forwarding
to a separate VM. Existing Create presets keep their combined server value.
The defaults apply to Create NPC and Create Spaceship, including private
creation; private requests still cannot override their backend. Regeneration,
expressions, backgrounds, animation and 3D retain their previous endpoint
selection. On sfdockerhost1 those operations can still use the local relay.

## sfdockerhost1 wiring

Observed and repaired on 2026-11-24; these deployment files are unversioned
and are separate from `~/GIT-REPOS/lancer-npc-import-gui`:

| Setting | Location | Value |
|---|---|---|
| GUI listener | `~/lancer-services/projects/lancer-npc-import-gui/config.json` | `host: 0.0.0.0`, port `5089` |
| Relay backend | `~/lancer-services/compose.yaml`, both services | `COMFY_BACKEND_HOST: 10.8.30.23`, `COMFY_BACKEND_PORT: "8000"` |
| Relay listener | `comfy-relay.py`, started by `entrypoint.sh` | `127.0.0.1:8000` inside the container |
| Browser entry | Caddy on `homelab-proxy` network | `https://npc-import.lab.spiralfrenzy.com` |

`comfyui.lab.spiralfrenzy.com` resolves to the reverse proxy on VM101;
the relay connects directly to ComfyUI on VM103. Confirm the VM's current
address in the homelab inventory before changing it. Recreate the GUI from
`~/lancer-services` after changing Compose environment variables:

```sh
docker compose up -d --no-deps import-gui
docker compose ps import-gui
docker logs --tail 30 lancer-import-gui
docker exec lancer-import-gui node -e 'fetch("http://127.0.0.1:5089/health").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(console.log)'
docker exec lancer-import-gui node -e 'fetch("http://127.0.0.1:8000/system_stats").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(x=>console.log(x.system.comfyui_version,x.devices[0].name))'
```

Check both endpoints: GUI health alone does not establish ComfyUI connectivity.
An environment change needs container recreation; restarting an existing
container retains its old environment.

## Model paths after a Windows-to-Linux migration

ComfyUI validates workflow model names against its `/object_info` catalog.
A reachable server may reject a job with HTTP 400 `value_not_in_list` when a
workflow contains a Windows path such as
`Video\\detail_slider_krea2_loraholic.safetensors`. On this VM its catalog name
is `Video/detail_slider_krea2_loraholic.safetensors`. Compare each complete
name against the live catalog before editing; changing separators cannot
supply a missing model.

The repair corrected four catalog-confirmed LoRA inputs in deployed
`Lancer_Scene_Workflow_v1.json` and `Lancer_Scene_Workflow_for_girls_v1.json`
under `~/lancer-services/projects/lancer-art-generator/workflows/api/`.
The original config, Compose file and two workflows retain adjacent
`.pre-comfyui-fix-20261124` backups. The generator's tracked Windows workflows
were not changed. A fresh deployment must recheck its model catalog.

## Verification record

The initial container log reproduced `EADDRNOTAVAIL` with the proxy's
`10.8.30.29` address. After the listener and relay corrections, `/health`
returned `ok: true` and the relay returned ComfyUI `0.45.3` on an RTX 3060.
An isolated male portrait then reproduced the model-path rejection; after
the path correction it generated **1/1**, with **0 failed**, at 256x256 and
one sampling step. Its log is
`~/lancer-services/connection-check-20261124.log` on sfdockerhost1.
The test used a `/tmp` output and manifest inside the container, leaving the
223-entry production manifest untouched. A second isolated one-step 256x256
run through the women's workflow generated its portrait and token, including
background removal: **1/1 generated, 0 failed**. Its log is
`~/lancer-services/connection-check-woman-20261124.log`.
This proves the generator/relay/VM
path; it is not a browser interaction or normal-quality artwork review.

## Related

- [Install and configuration](../README.md#install)
- [Documentation index](index.md)
- [Versioning](VERSIONING.md)
