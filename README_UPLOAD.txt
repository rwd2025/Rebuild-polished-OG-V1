Rolling Wrench Command Center - Stable Add-On Build

Purpose:
- Clean shop-management shell that can be added to without crashing.
- No preloaded customer names, trucks, engines, or demo jobs.
- AI stays under construction and does not load any AI/backend code.
- Repair HUD, Camera/OCR, GPS, Memory, Suppliers, and Reports are safe placeholder modules.

Files:
- index.html: app shell and templates
- style.css: mobile-first Rolling Wrench theme
- app.js: safe routing, records, documents, clocks
- data.js: localStorage data layer with blank defaults
- manifest.json: iPhone/PWA install support
- service-worker.js: safe offline cache
- assets/header-logo.jpeg and assets/badge-logo.jpeg: app logos

Upload to GitHub Pages:
1. Open the ZIP.
2. Upload the files inside RW_STABLE_BUILD to the root of the repo.
3. Do not upload the folder itself unless your GitHub Pages is pointed at that folder.
4. After replacing an older app on iPhone, delete the old Home Screen icon first, then reopen from Safari.

Safe add-on rule:
- Add one feature at a time.
- Do not remove the try/catch safe router in app.js.
- Keep AI/backend modules disabled until shop workflow is stable.
