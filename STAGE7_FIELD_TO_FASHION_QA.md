# Manisha Overseas — Field to Fashion, Stage 7

**Updated:** 2026-12-02. **Branch:** `staging` only. Production `main` remains unchanged.

## Creative decision
The founder requested a credible, genuinely animated story that begins at a **growing cotton plant**, follows **harvesting and sale/transport of raw cotton**, and shows **fabric arriving at Manisha Overseas**, where cutting and stitching turn cloth into a finished dress. The solution is a nine-chapter, normal-scroll cinematic editorial chapter after the original white Schiffli campaign hero.

## Story sequence
1. Cotton field with SVG stem-growth animation and blooming cotton bolls (photograph of a cotton field, animated botanical overlay).
2. Farm hand-harvesting photograph.
3. Cotton bales move into the agricultural/textile trading supply chain.
4. Fibres gather and twist into yarn (in-browser Canvas; no remote service).
5. Weaving loom video (lazy load on desktop; image fallback/mobile still).
6. Fabric/textile macro when material is ready for garment development (representative image).
7. Original Manisha factory cutting/worktable photograph.
8. Original Manisha stitching-floor photograph.
9. Original Manisha Style 4638 finished dress, with a Dress Studio link.
Then a prominent wholesale quotation CTA plus an immediate skip-to-collections / quote link above the story.

### Photography and attribution
All upstream photographs are Pexels stock, **not Manisha's own farms or supply-chain operators**. The site explicitly avoids such claims.
- Cotton-field photograph: https://www.pexels.com/photo/field-of-cotton-plant-8730509/ — Павел Гавриков
- Hand-harvest photograph: https://www.pexels.com/photo/hands-with-cotton-plants-in-sunlit-field-37540768/ — Svet Svet
- Cotton bales: https://www.pexels.com/photo/round-bales-of-harvested-cotton-wrapped-in-yellow-plastic-in-the-field-13924878/ — Mark Stebnicki
- Mechanical-loom footage: https://www.pexels.com/video/close-up-of-mechanical-textile-loom-in-action-30183337/ — illustrative third-party B-roll
- License: https://www.pexels.com/license/ — Pexels allows free photos/videos for commercial websites; do not imply models/brands endorse the business.

The photo CDN URLs are external, not copied into the GitHub repository. Binary CDN delivery and video hotlink permissions need live-browser testing. If video is blocked, the existing `assets/visuals/process-01.webp` fabric image remains underneath.

Company-owned photo assets used in the film: `assets/visuals/fabric-worktable.webp` (cutting/worktable), `assets/visuals/production-floor-overview.webp` (stitching), `assets/visuals/style-4638-front.webp` (finished garment). `assets/visuals/fabric-01.webp` is a representative Schiffli textile closeup, not proof that the exact fabric came from a stock cotton farm in the story.

## Code
- `index.html`: one `#cotton-to-showroom` section; nine accessible text chapters, nine visual chapters, original website gallery/studio/nav intact.
- `assets/field-to-fashion.css`: editorial typography, rich photo backgrounds, SVG growth, scene transitions, mobile sticky image panel, reduced-motion static fallback.
- `assets/field-to-fashion.js`: normal scroll to scene, progress and captions, lazy loom video on desktop, video pause on exit, reduced-motion/Data Saver fallbacks.
- `assets/fibre-to-thread.js`: existing canvas animation; now only activates while the yarn chapter is onscreen/selected.
- Older `assets/film-journey.css/.js` remain in repository history but are **not included** by homepage.

## Honest limitations / buyer conversion
- Actual time-lapse cotton-plant growth is an **original animated illustration composited over a real photograph**, *not* a filmed botanical growth time-lapse. Other upstream scenes use real still photography with cinematic transitions; weaving uses real stock video.
- Photos illustrate a **representative supply chain**, not traceability of the pictured final garment to the pictured specific cotton field.
- GitHub Pages cannot run `submit-enquiry.php`. The separate `assets/enquiry-static.js` prepares an email and buyer must press Send. Do not claim an enquiry has been received until independently verified.
- No guarantees about buyer conversions; conversion must be measured with real visitors and enquiry receipts.

## QA completed
- GitHub connector readback: nine scenes and nine chapter nodes; exact one story ID.
- All original Manisha site sections retained on `staging`.
- New stylesheet has balanced CSS braces; JavaScript syntax check passed.
- Simulated scroll runtime stepped through all nine captions; loom loaded/played once, paused when leaving and progress reached 100%.
- Reduced-motion and mobile/data-saver guard rules present.

## Remaining checks
- Actual screenshots and motion verification on desktop/tablet/phones.
- External cotton photo URLs and loom video loading, CORS/hotlink and broken-image handling.
- Scroll sticky behavior under browser-specific viewport conditions and accessibility high-zoom.
- Enquiry receipt and exact GitHub Pages publishing source.
- Commercial permission review for any repurposed media or actual new-product claims.

**Changes staged, not yet released to the live GitHub Pages `main` build.**
