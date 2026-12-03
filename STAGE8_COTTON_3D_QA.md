# Stage 8 — Real 3D Cotton Plant / Cinematic Story

**As of 2026-12-03.** Changes are on **`staging` only**, not the public `main` build.

## Delivered
- Actual Three.js geometry rendered through WebGL for a cotton plant growing from the soil: a curved central stalk, six lateral branches, multiple curled 3D leaves with center veins, seven irregular cotton bolls with husks and separate cotton lobes.
- A visible growth sequence: stalk appears, branches extend, leaves grow, bolls open. Gentle wind and very slow camera orbit once fully grown.
- Geometry uses TubeGeometry, BufferGeometry and SphereGeometry. **Not** a mere animated SVG, CSS trick, 360-degree panorama or an image pretending to be a 3D mesh.
- Existing local Three.js dependency at `assets/vendor/three-0.152.2.min.js`; no external 3D service, login or paid API.
- `assets/cotton-3d-loader.js` loads the renderer only once the cotton field scene is actually visible. Prefers 2D SVG fallback for WebGL-unavailable devices, reduced-motion users and Data Saver.
- `assets/cotton-plant-3d.css` crossfades from the original cotton plant SVG to the live 3D canvas only after the first successful render.
- The existing stage-7 story remains unchanged: planting → harvesting → bales/trade → yarn → weaving → fabric → Manisha cutting → stitching → finished Style 4638 garment → wholesale enquiry.
- Original white Schiffli homepage hero, authentic Manisha catalogue/workroom assets, collections, Dress Studio and enquiry page preserved.

## Exact technical distinction
The plant is a **real, original, procedural WebGL model** with physically shaded polygon geometry. It is a naturalistic artistic reconstruction, **not** a photorealistic scan of a real cotton plant. No GLB/GLTF model asset has been exported; geometry is constructed in the browser at runtime.

The farm, harvesting and transport photographs are still licensed third-party illustrative imagery. The sewing/workroom and finished dress images remain genuine Manisha assets. The story does not establish that a particular cotton field supplied the pictured dress.

## Checks completed
- Code parsed successfully in the JavaScript compiler.
- Simulated Three.js runtime exercised 60 renderer frames, 3D scene construction, geometry generation and tab-visibility resume; passed.
- Repository contains and links `assets/cotton-plant-3d.js`, `assets/cotton-3d-loader.js` and `assets/cotton-plant-3d.css`.
- The existing vendored Three.js file exists in `staging`.
- First scene contains exactly one `.mo-origin__plant-3d` mount and retains original fallback SVG.
- The full story still has nine chapter elements.
- The new 3D layer respects reduced-motion and provides a static fallback.

## Still outstanding
- Live Chrome, Safari and mobile **visual** checks of the WebGL scene, GPU performance, leaves/branches/bolls and photo blending.
- Refine art direction based on screenshots: plant scale, lighting, botanical realism, cinematic texture, overlap with captions.
- Validate external Pexels photos/video play and image licensing in a deployed browser.
- Verify the exact GitHub Pages publication branch and end-to-end wholesale enquiry receipt.
- Further film-quality realism (scanned/high-detail models, growth simulation beyond the cotton plant, video render/GLB export) would be a separate implementation, not completed by this commit.

**Don't promise asynchronous delivery or call this a fully photorealistic 3D film.**
