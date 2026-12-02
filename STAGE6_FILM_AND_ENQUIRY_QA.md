# Manisha Overseas — Cinematic Material-to-Market Film (Stage 6)

**Date:** 2026-12-01. **Branch:** `staging` only. Do not merge to `main` before visual approval.

## Buyer experience
- Retains the original white Schiffli campaign hero and “Cotton. Schiffli. Crafted for the World.”
- The “Watch cotton become thread” hero anchor opens a four-chapter **scroll-controlled** story; browser scrolling stays natural.
- Chapter 1: original lightweight JS canvas animation showing cotton fibres gathering/twisting into yarn, with static SVG fallback.
- Chapter 2: real mechanical loom footage from Pexels, **clearly identified as third-party illustrative footage**. The existing original fabric-worktable photo appears as the no-video fallback.
- Chapter 3: genuine Manisha workroom photography.
- Chapter 4: original Style 4638 catalogue image and Dress Studio link.
- A large “Request a wholesale quote” CTA brings buyers to `contact.html`.
- Existing product gallery, “Design Inspiration” (external stock clearly labelled), manufacturing information and Studio are not modified by the film.

## Important asset and licensing notes
Pexels clip: https://www.pexels.com/video/close-up-of-mechanical-textile-loom-in-action-30183337/  
Pexels source license: https://www.pexels.com/legal-pages/license/

The 1080p loom clip is embedded by **direct HTTPS URL** from the Pexels CDN, only requested after the weaving chapter becomes active on desktop. It is not hosted within the repository. If it fails or video playback is blocked, the original `assets/visuals/fabric-worktable.webp` photograph remains visible. On mobile, reduced-motion settings or data-saver devices, the film does not load this video.

The source video **is not Manisha factory footage** and must not be presented as such. Cotton farming, yarn spinning and weaving are only a conceptual upstream material narrative; the original workroom and catalogue images show Manisha's own business.

## New/modified files
- `index.html`: replaces the earlier v2 small animated fibre card with a cinematic four-scene film and scroll chapters
- `assets/film-journey.css`: sticky film frame, scroll chapter editorial layout, camera-drift on original images, mobile breakpoints and reduced-motion behavior
- `assets/film-journey.js`: scroll-to-scene activation using passive events + requestAnimationFrame, dynamically loads and pauses Pexels video, uses stills on mobile / data saver
- `assets/fibre-to-thread.js`: retained for first-scene animation, not changed
- `assets/enquiry-static.js`: **new GitHub Pages form fallback** — buyer enters details in existing form, which prepares an email to the existing site address `salil@manishaexports.com`. Buyer MUST press Send in their email application. There is also a “Copy enquiry details” fallback.
- `contact.html`: includes the fallback only when hosted on GitHub Pages / file protocol; existing PHP endpoint remains for correctly configured PHP hosting, but server-side delivery was not verified.

## Automated validation
- GitHub staging readback verified all script and CSS files and original image assets
- Four visual scenes and four accessible chapters exist; one `#cotton-to-showroom` anchor
- Original white Schiffli hero, cotton animation, original galleries, inspiration gallery and manufacturing sections preserved
- JavaScript syntax checks for film controller, fibre canvas, and enquiry fallback passed
- Simulated scroll-controller runtime changed chapters, started video once at loom, paused video on factory, and reached 100% progress
- Simulated static enquiry runtime prepared a mailto URI and exposed the copy fallback
- Reduced-motion CSS present and mobile uses images instead of loading the stock video
- Main branch remains unchanged

## Not yet verified in a real browser
- Video CDN playback on the live domain, including cross-origin/hotlink behavior
- Rendering at 375 / 768 / 1440 px, sticky scroller and overlapping mobile header
- Contact email app launch and successful receipt by the business (cannot be guaranteed)
- Actual deployment source of GitHub Pages (could be serving main rather than staging)
- Lighthouse Core Web Vitals, Cumulative Layout Shift, accessibility keyboard tests

**Do not claim these checks are complete or that the film independently guarantees customer orders.**
