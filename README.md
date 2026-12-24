# Wedding3d — motion invitation
An original, silent, fictional wedding invitation. Local prototype only. No real guest collection, account, payment, analytics, paid APIs, or reference-video content.

## Start
From the Wedding3d folder: `npm ci`, then `npm run dev` and open http://127.0.0.1:4188/. The bundled Mac launcher builds and opens a production preview on the same strict loopback port. Stop with Ctrl+C. Do not run dev and preview simultaneously.
`npm run lint`, `npm run test`, `npm run build`. Browser checks use the local server and Playwright. Set CHROME_BIN to a browser executable path if needed. Royal Letter (wax envelope) is the default; use ?theme=royal or ?theme=silk (ribbon); ?renderer=css forces the accessible CSS fallback. No WebGL supported? The fallback is automatic. Reduced-motion users reveal immediately.
## Customize
Edit `src/config/wedding.ts` for both themes, names, timezone-bearing ISO date/end, event address, directions, story, schedule, guest count, dress, gifts, optional FAQ/contact and gallery files. Colours use the theme definitions and CSS variables. The original vector art is illustrative (not actual people/venue); replace only with properly licensed photos. Do not include reference MP4 files in public assets or version control. The mock calendar and maps link are clearly illustrative. Update demo labels only when real verified details are configured.
## RSVP
Without a configured endpoint, the form validates in memory, collects/stores/sends no guest information and labels the confirmation as a demo. For later integration, implement a separately authorized endpoint with server verification, rate limits, secure storage, CSRF/abuse mitigation, privacy disclosure, authorization and retention; client code treats only an HTTP success with JSON `{received:true}` as receipt. Default has no actual endpoint or database.
## Hosting
`npm run build` emits static dist/. A future static host can serve this directory; no API variables or commercial subscriptions required for the demo. No hosting or indexing authorized. Keep noindex until approved actual publication.
## Design + licensing
Generated original floral vector paper and illustrative gallery SVGs. Authored 3D procedural paper geometry, animated strip mesh and envelope. System serif/sans fonts, React/Three/Fiber/Drei/GSAP dependencies per package license. See public/assets/LICENSE.txt. No third-party reference frames, reference sound, music or logos. No installation of external assets is needed.

Royal photographic hero uses an original generated fictional wedding portrait, local WebP. No source reference frame is included.

## Moving Royal hero
The Royal hero now uses a real freely licensed Pexels visual clip by Mikhail Nilov, cropped and encoded locally as silent H.264 720×1280, 6.1s. A frame from the same clip is used for the physical invitation and photo fallback. It starts muted/inline after reveal, pauses offscreen or when tab is hidden, retains a discreet accessibility pause control, and does not mount video under reduced-motion or save-data preference. The clip is stock footage, not the fictional people/venue. See public/assets/LICENSE.txt for source/licensing.

Normal first load reserves the stationery stage and displays a neutral preparation status until the 3D canvas has rendered a complete frame. The CSS stationery is a genuine capability/failure fallback, never a normal loading placeholder. To verify cold loads, slowed assets and terminal fallback: `node scripts/check-load-consistency.mjs` with the local production preview running.

The invitation after the original animated reveal uses a responsive white editorial design for both stationery themes. `src/styles/invitation-editorial.css` scopes changes below the hero; edit guest copy/media in `src/config/wedding.ts`. The gallery features a licensed still matching the Royal moving hero, with existing illustrations; the venue mood uses the original generated villa's scenery only and is explicitly illustrative. Run `node scripts/check-editorial.mjs` on the local production preview for width and functional QA.
