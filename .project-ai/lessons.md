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
- GitHub Pages serves `origin/main` directly (no `_config.yml`/Jekyll); live updates propagate with a short delay after push.
- ServiceLead form submission must be `GET /form/101/<formId>/html` via XHR — a `fetch POST no-cors` to `/form/101/<formId>/` (no `/html`) is wrong and must be fixed in both `index.html` and `generate_site.cjs`.
- `node generate_site.cjs` rewrites all pages idempotently, so any template change produces a ~500-file diff and overwrites direct `index.html` edits.
- ServiceLead widget CSS lives in `commonStyle` in `generate_site.cjs` and must be mirrored in `index.html`'s `<style>`, since the generator regenerates `index.html` on every run.
- Override lk.newapi.ru widget styles via `#formAnchor [id^="sltop_form_placeholder_"]` selectors with `!important` (fixes black background and merged text).
- `node generate_site.cjs` is idempotent and rewrites ~500 pages; all template/CSS changes belong in the generator, never in generated HTML directly.
- `offers` (from data/offers.json) holds only form config (title/slug/form_id/description); real page content (chips, prices, brands, faq) lives in the `offerContent` object inside generate_site.cjs — always iterate `offerContent` when building category content panels, not `offers`.
- `node generate_site.cjs` is idempotent and rewrites ~500 pages on every run, so direct edits to index.html or any pages/*.html are lost; all template/CSS/JS changes must go into generate_site.cjs.
- `node generate_site.cjs` is the only build step; `qa-check.mjs` does not exist, so QA must be verified manually after each run.
- Category switching relies on `<button type="button" data-category="...">` tabs and an inline `CATEGORY_CONTENT` JSON object that `setCategory` re-renders via `innerHTML`; do not change these selectors without updating `setCategory`.
- All generated `index.html` and `pages/*.html` files are overwritten idempotently by the generator; template/CSS/JS changes must go only into `generate_site.cjs`, never into generated HTML directly.
- Generated pages’ client IIFE must seed `activeCategory`/`activeFormId` from server options, otherwise `setCategory is not defined` and the 4 category tabs break.
- `anchor.insertBefore(ph, fb.nextSibling)` fails because `dv-fallback-form` lives inside `.form-card`, not `#formAnchor`; use `fb.parentNode.insertBefore(ph, fb)` instead.
- `npx playwright` (v1.66.1) runs headless checks against local `file:///.../index.html`; capture JS errors with `page.on('pageerror')`.
- В `setCategory` `anchor.insertBefore(ph, fb.nextSibling)` ломается, потому что `dv-fallback-form` лежит внутри `.form-card`, а не прямо в `#formAnchor` — используйте `fb.parentNode.insertBefore(ph, fb)`.
- Перед вставкой нового `sltop_form_placeholder_<formId>` удаляйте все существующие `[id^="sltop_form_placeholder_"]` и лишние дубли `.form-card` внутри `#formAnchor`, иначе при переключении вкладок появляется второй блок «Вызвать мастера».
- Проверка дублей формы ведите через `document.querySelectorAll('[id^="sltop_form_placeholder_"]').length === 1` и подсчёт вхождений текста «Вызвать мастера за 30 минут» после каждого клика по `.category-tab`.
- В `buildHero` переменная `active` для вкладки должна подставляться в атрибут класса (`class="category-tab${active}"`); иначе кнопка по умолчанию не получает класс `active` и `setCategory` не подсветит её при загрузке.
- Категория «Все услуги» (ключ `all`) должна быть зарегистрирована в трёх местах: `offerContent.all`, primo в массиве `categories` в `buildHero` и в `buildPage`/`ctx` как `activeCategory = 'all'`.
- `node qa-check.mjs` теперь является QA-гейтом: запускать после `node generate_site.cjs`, он проверяет сводный прайс, единственную форму и раскрытие FAQ до/после переключения вкладок.
- `?city=<city>` parameter on index.html uses a hardcoded dictionary of 72 Russian cities (with nominative and prepositional forms) from generate_site.cjs - any valid city slug substitutes the name into the hero subtitle.
- The `qa-check.mjs` QA gate requires an HTTP server (port 3000) - it cannot run from `file://` due to CORS blocking on XHR to `addorders.php`; the 405 error on the form submission endpoint is expected and harmless.
- All 504 generated pages + index.html have been validated: JSON-LD is always present and parseable, canonical URLs never contain `city=` GET parameters, and every page has non-empty title, description, and h1 tags.
- QA is run with `node qa-static.mjs` (prints QA_STATIC_PASS) and `node qa-playwright.mjs` (prints QA_PLAYWRIGHT_PASS); `qa-check.mjs` does not exist.
- `qa-playwright.mjs` needs a local HTTP server on port 3000 started separately (`python3 -m http.server 3000`); it does not start the server and fails on `file://`.
- `.project-ai/lessons.md` has a pre-existing dirty change that must be left unstaged and out of any commit.
