# Lessons

Learned by Orka while working on this project: build and test commands that work, pitfalls, conventions.
Edit or delete lines freely; every new task starts by reading this file.

- The `geo-ads-pack` scales via `generate_ads.py` (builds `ads_data.json`) then `inline_ads.py` (embeds it into `dashboard.html`); both must be re-run together after editing city/brand lists.
- `read_file` cannot access paths outside the workspace root (`/Users/sicksas/ai-studio/repair-seo-site`); use `run_command` (`cat`/Python) for files under `~/ai-studio/<other-project>`.
- Each project in `~/ai-studio/` gets its own isolated `.vscode/settings.json` pinning a different Orka model/provider (NVIDIA vs Groq), so model choice per window does not leak across projects.
- `node generate_site.cjs` is the only build step; `data/offers.json` form IDs must stay numeric (never `TODO_*`) or the generator emits broken `' + formId + '` template literals instead of real widget placeholders.
- Every generated page renders `sltop_form_placeholder_<form_id>` loaded via XHR from `https://lk.newapi.ru/form/101/<form_id>/html`; `dv-fallback-form` is only a hidden fallback shown on XHR error/timeout.
- QA gate: `node qa-check.mjs` must print `QA_PASS` before finishing (AGENTS.md rule).
- `qa-check.mjs` does not exist in the workspace despite being referenced in `lessons.md`; the QA gate cannot be run, so verify generated HTML/sitemap manually after `node generate_site.cjs`.
- Editing `index.html` directly is overwritten on the next `node generate_site.cjs` run — all template changes must go into `buildHero`/`buildPage` in `generate_site.cjs`.
