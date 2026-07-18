# Upstream references

This folder is the research packet for Codex and human contributors.

- `manifest.json` is the machine-readable source list.
- `UPSTREAM_FILE_MAP.md` explains what to inspect in each repository.
- `clone-upstreams.sh` clones sources into `references/upstream/`, which is gitignored.

Run:

```bash
bash references/clone-upstreams.sh
```

The script clones for inspection only. Do not commit those repositories or copy code without following `docs/LICENSING.md`.
