# Lessons

Learned by Orka while working on this project: build and test commands that work, pitfalls, conventions.
Edit or delete lines freely; every new task starts by reading this file.

- The `geo-ads-pack` scales via `generate_ads.py` (builds `ads_data.json`) then `inline_ads.py` (embeds it into `dashboard.html`); both must be re-run together after editing city/brand lists.
- `read_file` cannot access paths outside the workspace root (`/Users/sicksas/ai-studio/repair-seo-site`); use `run_command` (`cat`/Python) for files under `~/ai-studio/<other-project>`.
- Each project in `~/ai-studio/` gets its own isolated `.vscode/settings.json` pinning a different Orka model/provider (NVIDIA vs Groq), so model choice per window does not leak across projects.
