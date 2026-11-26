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
  - id: compose
    resource: https://github.com/masterevan27/homelab-infra/blob/main/docs/services.md
    title: Lab site, container and deployment inventory
generated:
  by: claude-code/claude-opus-5
  at: 2026-11-26T09:10:00-05:00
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

### Where the deployed code comes from (observed 2026-11-26)

sfdockerhost1 holds **two separate copies** of each project, and the running
service uses the one that is not a repository:

| Path | What it is |
|---|---|
| `~/GIT-REPOS/lancer-npc-import-gui` | A real Git checkout on `main`, clean, at `origin/main` `bd8171a` |
| `~/GIT-REPOS/lancer-art-generator` | A real Git checkout on `main`, clean, at `origin/main` `86d1b39` |
| `~/lancer-services/projects/lancer-npc-import-gui` | **What the container runs.** Not a repository: `git rev-parse` answers `fatal: not a git repository` |
| `~/lancer-services/projects/lancer-art-generator` | **What the generator runs.** Also not a repository |

Both checkouts use **SSH** remotes (`git@github.com:masterevan27/…`), so
refreshing them needs the owner's key; copying from them to the deployment
needs no network at all.

`compose.yaml` bind-mounts the whole folder once, `./projects:/projects`, so
every project under it appears in both containers. `import-gui` sets
`working_dir: /projects/lancer-npc-import-gui`, runs `node server.js`, reads
`IMPORT_GUI_CONFIG: /projects/lancer-npc-import-gui/config.json` and publishes
`10.8.30.29:5089:5089`. The `art-generator` service is gated behind
`profiles: ["tools"]`, so `docker compose up` does not start it, and it runs
`/projects/lancer-art-generator/.venv/bin/python` — **a Linux virtualenv that
lives inside the deployed copy**. That venv is the main reason the deployment
cannot simply be swapped for a checkout.

Files the deployment owns, which no checkout can supply and which any refresh
must leave in place (all are gitignored in their repositories):

- GUI: `config.json`, `config.json.bak`, `.imported.json`
- Generator: `.venv/`, `art-styles.json`, `color-guidance.json`,
  `.generated-npcs.json`, `.generated-manifest.json`, `.npc-seen.json`,
  `output/`, `__pycache__/`

### How the GUI is deployed, and what that leaves out

The GUI has a real deployment procedure, and it is better than the layout
suggests — but it is undocumented outside this section, it covers the GUI
alone, and it copies only runtime files.

The 1.3.7 deployment left its working directory at
`~/npc-comfyui-settings-20261124/` on sfdockerhost1, holding
`deployed-manifest.json`, `before.tar.gz`, `runtime.tar.gz` and `smoke.js`.
The manifest records the source `revision` (`bd8171a…`), the `version`
(`1.3.7`) and a SHA-256 for each of **46 files**: `server.js`, every
`lib/*.js` and every `public/*`. Nothing else. No tests, no docs, no
`AGENTS.md` — and **nothing for the generator at all**.

That explains the drift pattern exactly, and it is not simple staleness:

- **GUI runtime code is current and provable.** The deployed `lib/version.js`
  reads `1.3.7`, matching `bd8171a`, and the manifest's hashes say what was
  copied.
- **Everything outside those 46 files was never copied**, so the deployed GUI
  has no current docs and is missing several test files.
- **The generator has no deployment procedure.** Its Python happens to be
  byte-identical to `86d1b39` only because no Python changed since the copy;
  every workflow JSON, plus `VERSION`, `AGENTS.md`, `README.md`,
  `REMAINING-WORK.md`, two test files and `.okf/tools/`, differs from its
  checkout.

So what gets left behind is the data the code reads. On 2026-11-26 the deployed
`workflows/api/Util_Expression_QwenEdit_RMBG_v1.json` still asked for
`Qwen\\Qwen-Image-Edit-2509-Lightning-4steps-V1.0-bf16.safetensors`, the path
superseded by lancer-art-generator `70baa35` on 2026-10-29, while current code
sat beside it. The only symptom was 28 identical ComfyUI 400
`value_not_in_list` rejections in the GUI, which read as a model-path problem
rather than an uncopied file.

Two gaps worth closing, in order: the manifest should sit **beside the
deployment** rather than in a dated folder, so the running copy can be asked
what revision it is; and the generator needs the same manifested treatment,
covering `workflows/` as well as `*.py`. Until then, treat a deployed file
edited by hand the same way — invisible to the repository, and lost at the next
copy.

To give the deployment a recoverable revision without touching a byte of the
running tree, make each deployed copy a repository in place:

```sh
cd ~/lancer-services/projects/lancer-art-generator
git init
git remote add origin ~/GIT-REPOS/lancer-art-generator   # local; no key needed
git fetch origin main
git reset --mixed FETCH_HEAD        # sets HEAD and the index only
git status                          # now reports the deployment's real drift
```

`git reset --mixed` writes no working-tree file, so the service keeps running
and the local-only files above stay untracked. Afterwards `git status` is the
drift report and `git log -1` names the revision. Undo it with `rm -rf .git`.
Do not run `git checkout`, `git restore` or `git clean` there without reviewing
that status first: the 2026-11-24 hand-patched workflows would be reverted, and
`git clean` would delete the venv and the configs.

### Keeping the two projects in sync

Now that both deployed copies are repositories, a refresh is three commands per
project, and the middle one is the gate:

```sh
cd ~/lancer-services/projects/lancer-art-generator
git fetch origin main
git status --porcelain -uno      # every hand-patch, before you overwrite it
git reset --hard FETCH_HEAD
```

`reset --hard` only touches tracked files, so the virtualenv, `config.json`,
the manifests and `output/` survive. Afterwards `git log -1` names what is
running.

The chain that has to stay unbroken is
`your PC main` → *push* → GitHub → *pull* → `~/GIT-REPOS` → *fetch* →
deployment. Only the first hop needs a key: each deployment's `origin` points
at the host's own checkout, so everything after GitHub is local. As of
2026-11-26 both repositories' `main` were ahead of GitHub (the generator by
one commit, the GUI by two), which is why the deployment had to be fed by hand.

Three things to keep in mind:

1. **The GUI needs a container restart; the generator does not.** `import-gui`
   is a long-lived `node server.js`, so changed `lib/` or `server.js` needs
   `docker compose up -d --no-deps import-gui`. The generator is spawned fresh
   per job, so its files take effect immediately.
2. **Refresh them together.** The GUI invokes the generator's scripts by path
   and depends on its workflow JSONs, so a GUI-only refresh can pair new code
   with old data — which is exactly how the 2026-11-26 expression failure
   happened.
3. **Keep `smoke.js`.** It is the acceptance check from the 1.3.7 deployment and
   belongs beside the refresh, not in a dated folder.

> [!warning]
> `generate-3d.py` cannot run against this VM today. Its workflow needs
> `hunyuan3d-dit-v2-mv_fp16.safetensors`, and VM103's checkpoint catalogue has
> no file of that name (checked 2026-11-26). That is a missing model, not a
> path problem, so the generator's name resolution cannot repair it; the model
> has to be installed there before the 3D panel will work on the site.

### Reverse proxy and relay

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
The repair left adjacent `.pre-comfyui-fix-20261124` copies of the original
config, Compose file and two workflows. Those were **deleted on 2026-11-26**,
once the deployment became a real checkout and the hand-patched workflows had
been superseded: the two workflow originals are recoverable from Git history,
and what the config and Compose originals contained — the mistaken listener
hostname and the obsolete `10.8.30.50` relay backend — is recorded above
rather than only in those files. The generator's tracked Windows workflows
were not changed. A fresh deployment must recheck its model catalog.

Only those two workflows were repaired, so the expression and back-view graphs
still carried unresolvable names. Expression generation on the site failed on
2026-11-26 for a different reason as well: the Qwen Image Edit Lightning
4-step LoRA was **not installed on VM103 at all**. Its lora catalog held 234
entries and no Qwen LoRA of any name, which matches the rejection's own
`list of length 234`. The file existed only on the owner PC, at
`G:\Documents\ComfyUI\models\loras\Qwen\Utility\`. It was copied to
`/opt/comfyui/models/loras/Qwen/Utility/` on VM103 (810 MiB, SHA-256 verified
identical, owned `comfyui:comfyui`), after which the catalog reported 235
entries and listed it as
`Qwen/Utility/Qwen-Image-Edit-2509-Lightning-4steps-V1.0-bf16.safetensors`.
ComfyUI picked it up without a restart. VM103 then had 58 GB free (93% used).

Checking a graph against the live catalog separates the two causes, and the
distinction matters because only one of them is a renaming problem:

```powershell
curl.exe -s http://10.8.30.23:8000/object_info/LoraLoaderModelOnly
```

Compare each complete name against that list. A file that appears under a
different folder or separator needs a rename; a basename that appears nowhere
needs the model installed.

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
