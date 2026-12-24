# Agent Notes

Last refreshed on 2026-12-24

When adding an illustrated scrolly below an existing real-life procedure video,
follow the [video-to-scrolly authoring guide](./docs/real-life-video-to-scrolly.md).
It traces the Apply lesson from source footage and original artwork through
cue timing, narration, row placement and playback checks.

## Page and app explainer popups

Follow [the Arclight explainer popup skill](./docs/skills/arclight-explainer-popup/SKILL.md)
when creating or updating an explainer. The six-step Full Pupil App intro in
Interactive Learning → Pupil App is the visual reference. Use the requested
app’s own controls and wording for the demonstrations. Resolve the launch level
before styling the popup, and test the actual entry point and Back path.

## Graphics and illustration: read before artwork work

Standing user instruction, 19 November 2026:

1. Search and visually inspect existing app graphics first, especially
   `public/scrolly/`, `public/pdfbasedanims/`, `public/images/` and relevant
   SVG/JS artwork, including reusable layers and components.
2. If a suitable graphic exists, prioritise reusing it or adapting its angle,
   pose or composition while preserving its proportions and clinical meaning.
3. Only if no suitable artwork exists, create the missing graphic and match the
   existing scrolly/PDF illustration style as closely as possible.

Actual reuse is required: keep existing source pixels, vector paths or component
layers through extraction, cropping, compositing or limited pose/angle changes.
Using an existing image only as a style reference for a newly generated lookalike
does not satisfy reuse. Inspect user-named pages and their source PDF/AI before
choosing another character or declaring an asset missing. If a matching person
and tool exist in different scenes, combine those originals first. Recolouring
an unrelated character is not the first choice when the requested character
already exists. The graphics reference records the Front of Eye man and Eye
Pad/Shield scissors as a concrete example.

Practical adaptation is part of reuse. Complete a missing upper arm, elbow,
forearm or wrist when a pose needs it; do not leave a cropped stump or a hand
attached directly to a sleeve. Check head/body, hand/face and upper-arm/forearm
proportions. Preserve useful source features while adapting the missing parts.
For motion, register the hand, held object and contact point together, then
inspect approach, contact, withdrawal and the final hold at actual display size.

Scene revisions from 19 November: keep tabletop objects on one viewing plane
with contact shadows; compare the head sizes of interacting adults. Speech
bubbles should contain the actual procedure scene. A cleaning grip needs a
complete index finger/thumb pinch and a tapered wrist, not an enlarged cropped
hand. For eye dressings, draw the pad before its tape and restore the original
nose in front, leaving the other eye visible. Omit hands when staged material
placement explains the action clearly. Show tape unwinding from its roll before
the snip and separation.

Latest Apply refinements use the linked Apply video for every step: broad round
gauze, curved/shaded tape with pinked ends, and a complete shield rim covering
the pad. Show the seated patient's arms/lap/chair; fill the darker procedure
bubble with an exact rounded crop. Skin cleaning uses cotton alone.

Read [the graphics and illustration reference](./memory-bank/graphics-and-illustration-style.md)
before creating or revising artwork. It records the source locations, palette,
people, shading, comparison layouts, teaching symbols and motion conventions.
This applies to app graphics generally, as well as scrolly pages.

## Current repo orientation

- Arclight is a static-first PWA served from `public/` in development and `dist/` after builds, with `server.cjs` providing hosting, reports/admin protection, and app/telemetry APIs.
- Runtime storage uses Postgres when DB URLs are configured; non-production can use encrypted NDJSON fallback when DB URLs are absent, while production uses no-op storage unless `ENABLE_NDJSON_STORAGE=true` and `ENCRYPTION_SECRET` are set.
- Playwright starts its local web server with `DISABLE_DB_STORAGE=1`, so E2E tests should not write telemetry.
- Offline install/downloads are server-manifest driven: production uses the build-generated `offline-assets.json`, development caches one asynchronous manifest, and the endpoint returns the pre-serialized result with ETag/cache headers.
- The service worker handles cached media but always bypasses API, tracking, reports, and health URLs; cache messages reject sensitive URLs and `no-store`/failed responses are not cached.
- Telemetry profile identity is server-derived from a signed HttpOnly cookie. Client identity and detailed-location fields are ignored.
- PostgreSQL intentionally stores raw client IP, resolved `country_name`, and `ts` only. GPS remains browser-local and, after disclosure, is sent directly to BigDataCloud for reverse geocoding rather than Arclight.
- Pinned Lottie, Leaflet, html2canvas, and Font Awesome assets are self-hosted and synchronized by `scripts/sync-vendor-assets.cjs` before builds.
- App-video subtitles are synchronized by `public/js/videoSubtitles.js` from `public/video-localization/app-video-subtitles.json`. Childhood Eye Screening video pages also use `public/video-localization/childhood-eye-screening.json` and VTT files under `public/video-subtitles/`. Keep independent audio and subtitle selections in `videos.js` and `videoSubtitles.js`. Auto subtitles can follow audio, and an explicit subtitle choice survives audio changes. Use `tests-e2e/video-language-controls.spec.js`.
- Lao (`lo`) is a first-class locale across the main dictionary, shared subapps, Fundal Reflex, and supported app/Childhood video subtitles. The runtime also translates dynamically created labels/cards/dialogs and applies targeted Lao clinical-term cleanup for legacy literal strings.
- Eight Full Animation MP4 lessons use hidden pages in `public/html/videos.html`, `VIDEO_PAGE_SOURCES` in `public/js/videos.js` and media under `public/videos/FullAnim/`. All eight have captions in 26 languages. Narration has 11 variants per lesson except Pupils Advanced, which has four. Front of Eye uses the `FrontofEyeFullAnim_timed` pair with ten encoded holds. BIO and Direct Ophthalmoscopy use runtime holds. The combined `fundalReflexExaminationScrollPage` reuses the 11 Fundal Reflex tracks as 22 stage clips. See [Narration and caption maintenance](#narration-and-caption-maintenance).
- Shared lesson progress lives in `public/js/lessonProgress.js` and `public/js/lessonCompletionTick.js`; rows with progress bars are updated from compatible `lessonProgress:`, `videoProgress:`, `childhoodWorkshop:progress:`, `diabeticWorkshop:progress:`, and `glaucomaWorkshop:progress:` storage keys and receive completion ticks at completion.
- The Eyes route includes a Diabetic Retinopathy workshop at `public/html/diabeticRetinopathyWorkshop.html`.
- For Eyes lesson folders, use the expanded `Eye Movements/Squint` panel on `extendedExaminationPage` as the layout and interaction reference. Keep its title on one line, the `Close ^` button within the heading, centred inset lesson rows, and in-place open/close with focus restored to the launcher. See [Eyes expanded folder layout](./README.md#eyes-expanded-folder-layout) for selectors, dimensions and the regression test.
- The Medical Students workshop Introduction is a foldered orange Diabetic-style scrolly curriculum in `public/html/medicalStudentsWorkshop.html`. Its Training section contains nested Pupil App and Disc App launchers plus the PDF-style Anterior Segment reference page. Pupil RAPD uses Medical Students-owned Previous/Next navigation; Fundal Reflex launches `fundalReflexSimulatorPage`, and Disc App launches `morphSimulatorPage` / `swollenDiscsInteractivePage`. Its active Test folder contains text-only Visual Acuity, Pupils, and Fundal Reflex MCQs rendered by `public/js/medicalStudentsTestQuiz.js`. `public/js/medicalStudentsWorkshop.js` owns nested-folder restore, mini-app return paths, and Previous/Next navigation across local lessons plus the shared `mumVisionPage` and `howToUseArclightVideoPage` video targets; source-slide images live under `public/images/learning/MedicalStudents/Introduction/` and `public/images/learning/MedicalStudents/Training/`.
- The diabetic workshop is split across routes:
  - `public/html/diabeticRetinopathyWorkshop.html` owns the folder launcher, scroll lessons, protocol pages, and rows that jump to Videos-route lessons.
  - `public/html/videos.html` owns the diabetic video pages and the Interactive Learning `Demo Quizzes` folder/pages.
  - `public/js/diabeticRetinopathyWorkshop.js` initializes workshop-only behavior plus the diabetic demo quiz pages when those pages exist.
  - `public/js/diabeticWorkshopProgress.js` and `public/js/diabeticWorkshopNextFlow.js` keep progress, previous/next flow, and return-to-folder behavior aligned across route boundaries.
- Interactive Learning's For Test section lives in `public/html/videos.html`.
  `public/js/videos.js` restores `testCataract` and `testPupilApp` via
  `interactiveLearning:testFolderOpen`. Preserve Cataract's distinct regular
  folder return in `cataractCaseQuiz.js` and pass the explicit Practice or Test
  launch mode to RAPD. The shared fundus case quiz in
  `diabeticRetinopathyWorkshop.js` presents Sign, Diagnosis and Action together.
  The Paediatric workshop spec checks the question labels, caller colour and
  return path.
- The Videos route hosts local mini-app iframes; for any future external lessons, cross-origin iframe internals cannot be styled or scripted from Arclight.
- The Case Study route (`public/html/casestudy.html`) owns primary/intermediate/advanced case-study pages. Primary chat and flashcard behavior live in `public/js/casestudy_primary.js`; intermediate chat behavior lives in `public/js/casestudy.js`. The Glaucoma history case-study route lives in `public/html/glaucomaHistoryCaseStudy.html` and `public/js/glaucomaHistoryCaseStudy.js`.
- Childhood Fundal Reflex scrollytelling routes (`childhoodFundalPreparation` through `childhoodFundalAfterExamination`) share `public/js/childhoodFundalPreparation.js` for Lottie stage autoplay, settle frames, replay/down-arrow controls, text toggles, scroll locks, and `FUNDAL_PAGE_ROUTE_SEQUENCE`; route shells stay minimal in `public/html/childhoodFundal*.html`.
- `scripts/build.cjs` cleans build outputs by renaming old output directories to `.build-cleanup-*`, recreating the target output directory, and falling back to retrying removal when Windows file locks block the rename.

## Desktop workspace and lesson maintenance

- On tablets and desktop, `public/js/desktopWorkspaceRoutes.js` mounts Eyes, Ears,
  My Learning, Atoms Card, My Profile, Edit Profile and Settings inside the
  Dashboard workspace. Keep `public/js/workspaceViewport.js` and
  `public/style/dashboard-workspace.css` aligned. The workspace starts at 600px
  wide and also requires a 600px height on touch-first screens, so it stays
  active in both tablet orientations and leaves landscape phones on the mobile
  layout. `public/js/desktopWorkspaceHeader.js` moves the live
  page titlebars between the desktop topbar and their mobile positions.
  Preserve shell identity, existing route initializers, active control state,
  direct links and Back/Forward when changing either path.
- The desktop notification bell and mobile Profile bell share
  `public/js/notificationInbox.js` and unread state. Keep the inbox open when the
  current route finishes initializing. Atoms keeps its desktop contents rail
  visible and restores mobile overlay behavior across the breakpoint. Rebuild
  its 33 source-derived image masks with `node scripts/build-atoms-card-outlines.cjs`
  when card sources change. Use `tests-e2e/dashboard-workspace.spec.js` and
  `tests-e2e/practice-reminders.spec.js` for these interactions.
- The experimental `frontOfEyePdfTest` route sits beneath the original PDF in
  the Front of Eye lesson list. Keep its bookmark and lesson progress keyed to
  the test reader, its original illustration order and its Back target.
  Regenerate lossless WebPs with `scripts/build-front-of-eye-book.cjs`; the
  Python helper squares the eversion panel borders in a temporary PDF copy.
  Use `tests-e2e/front-of-eye-pdf-test.spec.js` for reader changes.
- For Direct Ophthalmoscopy PDF (Mobile), keep the seven-page source map,
  section chooser, zoom focus return and independent session bookmark aligned
  with `directOphthalmoscopyBookData.js`. Keep all 15 derivatives in the
  Ophthalmoscopy offline pack. See the
  [mobile PDF viewer rulebook](./docs/mobile-pdf-viewer-rulebook.md).
- For Cataract, keep the 19 replay points, six detailed-guide shortcuts, 34 cue
  IDs and `condition-cataract` offline dependencies aligned. The 304-second
  English, Korean, Urdu and Chichewa tracks share scene starts. Each language
  has its own speech-driven frame timing. Read `public/js/cataractScroll.js` and
  `public/narration/cataract/full-animation/` before editing. Run
  `tests/cataract-scroll.test.js` and `tests-e2e/cataract-scroll.spec.js`.
- For Apply Eye Pad / Shield, keep the six scenes and eleven cues on the shared
  media clock across English, Korean, Urdu and Chichewa. End each scene with its
  complete captions. See the [Apply authoring guide](./docs/apply-eye-pad-shield-scroll.md).

## VS Code localhost launcher

- Reuse `vscode-alanui-launcher/` for the bottom-right `localhost:3000` button.
  Both status bar commands start `server.cjs` when needed and open Google
  Chrome directly. Package 0.0.8 includes this behavior; install its VSIX and
  reload an already-open VS Code window. Do not replace it with
  `vscode.env.openExternal()`, which delegates to the default browser.

## Primary workshops, downloads and mini-apps

- Paediatric Surgical Eye & Ear uses `paediatricSurgicalEyeEarWorkshop` and the
  shared primary folder/progress contracts. Read
  [its source and reuse audit](./docs/paediatric-workshop-content-audit.md) before
  changing source copy or targets. It uses Intermediate orange, skill-name row
  titles (Animation / PDF / (videos) suffixes) and scrolly → Full Animation → PDF → examination
  video order. Its carousel card comes first and uses two title lines. Single-item
  Train and Test sections render directly. Shared
  global Back uses a window capture handler; embedded mini-app Back uses the
  existing `interactiveLearning:returnTarget` bridge. Preserve folder restore,
  English source fallbacks, ear lesson-key selection and existing owner controls.
  The deck contains no otoscopy animation: retain a grey disabled row with white
  “Coming Soon” inline beside the black title, without a badge, and equal lesson
  height until an asset is supplied.
  `paediatricEarQuiz.js` supplies five source-image MCQs with saved answers,
  scoring, review and restart. Image and choice order are mixed; preserve that
  order with answers on reload and reshuffle on restart. Grade by stable source
  IDs rather than display letters. Correct answers follow slide 16's source labels;
  preserve the slide 15/16 label discrepancy documented in the audit.
  Front objectives are text-only. Other objective images reuse existing app assets
  with Medical Students clinical layout and practice captions. Objectives are
  content-sized and image frames follow each image's natural aspect ratio. Gallery
  names belong in body text beneath the numbered step, with the image on the right.
  Caller-scoped orange
  styling also applies to shared Ear and Case Study controls. Use `showVideosPageById` after routing shared
  Videos lessons so their media initialisers and cleanup run; select the
  Intermediate case-study card and sync the chat subpage when launching cases.
  Paediatric case entry uses PEC's unlimited settings, with revealed images and
  no intro/timer. Preserve the standalone Case Study's normal mode.
- PEC and Primary Ear Care use `pecWorkshop` and `primaryEarCareWorkshop`
  routes, matching HTML/JS modules, `primaryWorkshopProgress.js` and
  `workshopLessonMedia.js`. Keep lesson IDs, launch contexts, shared-page return
  paths and Previous/Next sequencing aligned when moving rows. PEC can cross
  into Medical Students content as well as Videos pages.
- Preserve `primaryWorkshop:progress:<workshop>:<lesson>` earned progress and
  the `primaryWorkshop:activeLesson` session context. Folder ticks derive from
  child completion; shared target progress can contribute to the same row.
- PEC illustrated reflex panels use `pecFundalReflexGuide.js`, supplied layered
  WebP assets and Web Animations. Preserve stationary reveal/wipe geometry,
  image-decode gating, visibility pause, explicit replay, reduced-motion final
  scenes and route cleanup. This guide is separate from the shared Lottie
  Fundal engine and its FR06 guardrails. Recheck
  `tests-e2e/pec-fundal-reflex-guide.spec.js` after playback/layout edits.
- Keep the PEC interpretation worksheet and standalone `fundalReflexQuiz`
  scoring aligned with their slide-source records. Consult
  `docs/peec-workshop-content-audit.md` before changing reused source content.
- Downloads support multiple sections, grouped cache status and estimates.
  Keep `languageinstall.js`, `offline.js`, `sw.js` and menu summaries aligned;
  preserve `CACHE_CANCEL` / `CACHE_PAUSED` and retained completed files during
  pause/resume. The download browser spec mocks the worker.
- The local fleet has 15 apps, including Discs, and a Gallery. Fundal Reflex,
  Trauma and Amsler now load locally. Read
  `docs/miniapps/20260930/INTEGRATION_REPORT.md` before fleet integration edits;
  archived `AGENTS.source.md` files are reference material, not active policy.
- Run `npm run check:miniapps` for fleet changes. Preserve earned-progress keys,
  sibling/host caches, locale hooks, nonce-aware encoded HTML routes, export
  CSP handling and relative CSS imports. Keep developer fixtures excluded from
  deployment/offline manifests. Rebuild changed bundles with each app's
  canonical builder; keep clinical review and physical-device limits explicit.
- Read `public/sw.js` for the current source service-worker cache name.
  Production can inject `__BUILD_CACHE_NAME__`.

## Scrolly-based Full Animation video authoring

- Follow [the reusable workflow](./README.md#creating-full-animation-videos-from-scrolly-lessons)
  and [the production record](./memory-bank/narration-and-subtitles.md#scrolly-to-full-animation-workflow--24-october-2026)
  when asked to make a Full Animation video from an existing scrolly.
- Reuse the shipped Lottie scenes, teaching order, original frame clock, cue
  wording and narration voices. Render exact decoded Canvas frames over HTTP,
  then encode lossless PNGs to limited-range BT.709 H.264 with `yuv420p`,
  one-second keyframes and fast-start metadata. Keep narration separate.
- Match Eye Pad / Shield's silent 3s section cards: centred white English text
  on `#0f0f0f`, with translated title captions. Encode cards into the video.
  Preserve original scroll files and create video-clock audio/script/VTT/manifest
  under `full-animation/video/`. Retiming must include both cue ends and matching
  audio silence. Always read original audio or cached utterances on rebuild.
- Pupils PEC uses `scripts/build-pupils-pec-video.cjs`, six scenes and English/
  Korean tracks. Scroll stays 102s; video is 108s. Observation is 0–3s and Direct
  Light Response is 22–25s. Low is 240p; high is 720p. The video row follows
  `pupilsPecScrollPage` on `pupilsPage` and opens `pupilsPecFullAnimationVideoPage`.
- Reuse the Full Animation shell and player; align source mapping, dedicated
  subtitle panel registration, catalogue, Back, progress/My Learning and offline
  language/quality selection. Verify title boundaries, all cues, seeking, quality
  retention, final images and route cleanup on desktop/mobile, then run focused
  tests, accessibility and the build. Inspect offline assets and bump cached
  behavior's service-worker version. Do not change the shared scrolly engine
  just to create a video. See the lesson's narration README for regeneration.

## Combined examination scroll guides

- Advanced Pupils uses `pupilsAdvancedScrollPage` / `pupilsAdvancedScroll`, a
  **Pupils** row immediately below Pupils Advanced PDF in `videos/pupilsPage`.
  `pupilsAdvancedScroll.js` owns fifteen stages, seven sections and 35 English/
  Korean cues (315s). Rebuild with `extract-pupils-advanced-art.py`,
  `build-pupils-advanced-scroll.cjs`, then `generate-pupils-advanced-narration.py`.
  Follow [the source and authoring record](./public/narration/pupils-advanced/full-animation/README.md).
  Reuse PEC stage paths and source audio for Observation and all five Direct Light
  Response scenes. Keep device brightness constant, move its light pool together,
  grow full arrows tail-to-tip, and keep flow signals behind opaque boxes. Near
  results contain two faces with iris motion followed by result symbols. PDF-filled
  sclera masks must explicitly close (`c: true`) for Lottie. Follow the proportional
  cover rule in [the authoring workflow](./docs/lottie-examination-scroll-pages.md).
  Preserve original PDF layers and source labels, uniform status-circle size,
  `lessonProgress:` storage, both Videos initialization paths and narration-clock
  registration. Fixed Lottie properties must use `a: 0`; a single animated
  keyframe can interrupt rendering even when completion assertions pass. Inspect
  rendered final frames and run the Advanced asset/offline/browser tests plus PEC
  regressions after editing these scenes.
  Its **Pupils Full Animation** row follows the Advanced scrolly and opens
  `pupilsAdvancedFullAnimationVideoPage`. Build with
  `scripts/build-pupils-advanced-video.cjs`: fifteen scenes, seven silent 3s cards,
  315s scroll / 318.1s video (first pathway and near examination tails trimmed to
  1.5s after completion), separate English/Korean video-clock audio and captions,
  and 240p/720p MP4s using the shared PEC Full Animation player and offline selection.

- Pupils caption groups use `caption` / `captionUntil` metadata independently of
  spoken cue times. Regenerate their VTT with `scripts/lib/pupils-caption-authoring.cjs`.
  Keep a single distance-matched afferent head per colour, full soft light pools,
  and RAPD dilation after affected-eye arrival. Preserve requested source margins
  in Near Response and keep face texture resolution comparable to vector irises.

- The Eye Pad / Shield procedure owns `makeEyePadShieldScrollPage`, launched
  directly below its `make_eye_pad` video row. Read
  [its authoring record](./docs/make-eye-pad-shield-scroll.md) for artwork, timing,
  narration and validation. `eyePadShieldScroll.js` supplies eight configs to the
  shared engine; scenes 10–12 remain one roll/tape/camera animation. Both scroll
  and `makeEyePadShieldFullAnimationVideoPage` support the nine Front of Eye
  caption/narration languages. Scroll is 119s; video is 128s with three
  silent section cards and separate tracks under `full-animation/video/`.
  Low video is 240p and high is 720p. Hand hygiene has been removed; equipment comes first. Fold/tape share stage 04 and circle/slit share stage 08.
  Preserve original hand proportions. Register `holdinghand_top.png` and
  `holdinghand_bottom.png` at one scale, above/below the held object, in 04/05/08.
  Show complete gauze textures at 700px width and register the flap along their
  sloping edge, scaling the held assembly together about the left grip.
  Bake the right hand and wrist
  into `foldinghand.webp` before fading. A Lottie precomp still bleeds internal
  child layers on iOS canvas, so keep the generated single texture. Extend wrists
  offscreen. Scissors share measured screw anchors and a 16-degree cutting swing;
  trim the visited short arc progressively, then dissolve only the remaining
  outline, including tape. The cardboard stage holds only the box. Keep the pad
  tape at 165px, landed at the gauze's upper edge, and use the flexible strip mesh.
  Fade the folding strips by frame 135, before holding-thumb contact at frame 141.
  Stage 04 omits the separate finger-shadow texture and raises the tape slightly.
  The cone keeps a top view through folding/taping, with only a 10px apex rise.
  Its right paper edge
  moves over the left with a narrow tracking contact shadow; no gap or broad
  quarter-disc shading. Cast its tape shadow left. Move the camera only afterwards.
  Keep the paper stiff with a straight free edge. The 30 October revision lifts
  and foreshortens the cut lip before it sweeps sideways, with directional
  surface lighting to reveal the cone from above. It settles before tape lands;
  frame 315–435 camera geometry and the final white finish stay unchanged. Overlap travel
  is 0.85 radians, and the oval deformation follows the visible start of the roll.
  Contact-shadow angular width is 0.11 radians; cone tape sits at 56% of the radius.
  The follow-up makes the contact shadow use the same lifted projection as the
  free edge. The user subsequently requested the original scene-11 tape graphic
  again. Use `11tape.webp` through 32 masked strips for a trapezoid projection,
  wider above and narrower below, while retaining the earlier cone geometry. Preserve its original final rotation 0,
  scale [125, 90] and position at frame 435. Do not replace it with a vector strip.
  All nine narration languages skip trailing silence using the motion-end and
  speech-end tables in `eyePadShieldScroll.js`; refresh spoken ends from QA when
  regenerating voices. Its optional `narrationCompletionPauseSeconds: 1.5`
  shows controls after both motion and speech finish. Preserve the source audio,
  cue slots and other lessons' default completion behaviour.
  Use lower-scissor corrections of 1.28 for trimming and 1.22 for circle cutting.
  Register its grip slightly closer to the upper palm with anchor [115, 217].
  Omit the brown finger extension; mask the source's two extended finger portions
  and the protruding lower joint corner in both scenes. Match both paper faces
  to the same 0.955 white.
  Reveal the slit at the start of the
  upper blade's four-degree return.
  The containing route remains
  `eyePadShield`, not Videos. Its runtime row has its own click handler: do not
  add `data-route`, which also triggers the global router and returns to the root.
- Procedure scroll initialisation must coalesce calls for the same page and
  serialise fragment replacements while lazy imports are pending. Recheck
  `tests-e2e/eye-pad-shield-scroll.spec.js` and the shared speech-clock/headings
  tests after changes. Include the route metadata when iterating the timing
  registry; entries are no longer all hosted in Videos.

- For requests to build a page like `videos/directOphthalmoscopyScrollPage` or
  `videos/fundalReflexExaminationScrollPage`, read
  [the Lottie examination scroll implementation guide](./docs/lottie-examination-scroll-pages.md).
  This is the shared `stageAutoplay` format. Reuse the generated stage DOM and
  existing runtime; use the separate article/image scrolly instructions only
  when that is the requested format.
- A sibling Videos lesson uses a hidden shell in `videos.html` and a
  `ROUTE_CONFIG` engine key, initialised through both Videos page-display paths.
  It does not need a new top-level `config.js` route. Register standalone config
  modules before `configureExaminationTiming` runs and align all per-file arrays.
- Extend the combined-page CSS selector groups for list/sections/dividers and
  their mobile overrides. The shared class alone does not apply their zero outer
  gap, 107px stage gap, black section bands and 120px arrow clearance. Preserve
  stage aspect ratios, desktop sizing and asset-specific caption overrides.
- Keep the chosen progress writer and `progressStoragePrefix` aligned. Scroll
  progress caps at 95; the engine completion event awards 100. Check fresh,
  partial and completed visits, replay, Back, My Learning, cleanup and selective
  downloads for every JSON, referenced image, snapshot and narration track.
- Lesson guidance follows the narration selector without changing `prefLang`.
  DO uses translated script cues; Fundal uses the selected narration language's
  dictionary. Auto follows app language; global language changes reset to Auto
  while preserving mute. Fundal keeps its clip-based motion timing.
- The Videos route owns `frontOfEyeExaminationScrollPage`, `directOphthalmoscopyScrollPage`, `binocularIndirectOphthalmoscopyScrollPage` and `fundalReflexExaminationScrollPage`. Keep launcher targets, My Learning and progress keys aligned.
- Front of Eye uses eleven Lottie files across four sections. Its order, frame holds and audio intervals live in `public/js/frontOfEyeExaminationScroll.js`; the shared runtime is `public/js/childhoodFundalPreparation.js`.
- Front of Eye, DO and BIO use `public/js/examinationScrollTiming.js` to map narration time to scene frames and teaching holds. Muted playback uses a monotonic virtual clock. Preserve launcher audio priming, saved mute choices and completion gating until narration ends. Fundal retains its existing playback path.
- Section headings follow the narration language and reuse Full Animation title translations. Preserve all nine languages and section clearance below completed-stage arrows.
- All lesson progress bars use unique `aria-labelledby` references to their visible `.lesson-type` titles, so translated titles also name the bars. Give repeated launchers separate title IDs and run `npm run test:a11y` after adding rows. Retain accessible names and pressed state on narration controls; avoid hard-coded English labels that override translated visible text.
- For timing or layout changes, run the focused Jest tests and the Front of Eye, examination scroll sync and examination scroll headings Playwright specs. WebKit sync tests use a mocked narration clock; they do not establish real-device audio quality.

## Current docs baseline

- Use [README.md](./README.md) for setup and current feature entry points. Update [active context](./memory-bank/activeContext.md) for the working baseline, [progress](./memory-bank/progress.md) for dated changes, and [technical context](./memory-bank/techContext.md) for runtime and validation details.
- Use [test documentation](./tests/README.md) for local checks. Read [push CI](./.github/workflows/ci-cd.yml) and [full validation](./.github/workflows/full-validation.yml) for the current workflow and release gates.
- Use [reports](./reports/README.md), [security](./security/README.md), and the [emergency runbook](./security/EMERGENCY_PLAN.md) for dashboard operations. The [cloud reporting service](./cloud-reporting/README.md) uses its own aggregate database role.

## Security Updates (2026-06-29 to 2026-07-15)

Source of truth: `security01`, `security02`, and `security03` on `main`. These security changes landed on `2026-07-07`.

| Item                     | Before                                                                     | After                                                                                    | How                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Report data in the repo  | Telemetry/user files were tracked in Git.                                  | Report data files are no longer tracked.                                                 | Removed `reports/data/telemetry.ndjson`, `telemetry.sql`, and `users.json` from Git, then ignored generated report data.                    |
| Production file storage  | Production could fall back to local NDJSON files when no database was set. | Production uses no-op storage unless file storage is explicitly enabled.                 | Updated storage selection so Postgres is preferred, and NDJSON needs `ENABLE_NDJSON_STORAGE=true`.                                          |
| Telemetry encryption     | Missing encryption secret could allow unsafe local telemetry writes.       | NDJSON telemetry writes require `ENCRYPTION_SECRET`.                                     | Changed encryption helper to throw instead of writing plaintext.                                                                            |
| Telemetry access         | Production telemetry could be too open if no host allowlist was set.       | Production telemetry is disabled until allowed hosts and a server secret are configured. | Tightened telemetry host policy and token-secret checks.                                                                                    |
| Unsafe production config | Weak or missing production settings could be missed until runtime.         | Unsafe production settings stop server startup.                                          | Added runtime config validation for placeholder secrets, NDJSON without encryption, disabled remote DB TLS, and telemetry without a secret. |
| Location telemetry       | Detailed geo and client-selected identity could reach storage.             | Postgres retains only raw IP, country name, and timestamp; identity is server-derived.   | Stripped location/identity inputs, made country lookup opt-in, and kept GPS out of Arclight.                                                |
| Data retention           | Telemetry could remain indefinitely.                                       | Telemetry defaults to 90 days, audit logs to 365 days.                                   | Added retention pruning for Postgres and NDJSON storage.                                                                                    |
| Admin password check     | Dashboard password used a normal string comparison.                        | Dashboard password uses safer timing-resistant comparison.                               | Switched Basic Auth password matching to `crypto.timingSafeEqual`.                                                                          |
| Dependency risk          | Unused or vulnerable packages remained installed.                          | Full `npm audit` reports 0 vulnerabilities.                                              | Removed unused vulnerable packages and outdated dev tools; updated runtime dependencies.                                                    |
| CI security check        | Runtime audits and image privilege were less strict.                       | CI blocks moderate runtime issues and root runtime images.                               | Uses `npm audit --omit=dev --audit-level=moderate` and asserts a non-root UID.                                                              |
| Proxy/secrets            | Proxy trust and secret independence were not uniformly enforced.           | Proxy trust is validated/disabled by default; weak or reused secrets stop startup.       | Requires 24+ character dashboard and independent 32+ character telemetry secrets in every environment.                                      |
| Test coverage            | New security rules were not all covered.                                   | Security behavior is covered by focused tests.                                           | Added tests for encryption, storage selection, runtime config, privacy, and telemetry policy.                                               |

## Agent guardrails

- Prefer code-referenced documentation over aspirational descriptions.
- Keep `README.md`, `memory-bank/activeContext.md`, and `memory-bank/progress.md` aligned when features or runtime behavior change.
- For Lao/i18n changes, keep `public/translation/lao.json`, `public/subapp/i18n-lo.js`, `public/subapp/Fundal Reflex/i18n-lo.js`, subtitle catalogs, source VTT files, and generated Childhood HLS subtitle outputs synchronized. Dynamic DOM must retain its `data-i18n` metadata or call `window.I18N?.applyTranslations?.(node)` after insertion; run `npm run check-translations` and the relevant translation tests.
- Keep telemetry/report security docs aligned with `storage/index.cjs`, `security/runtime-config.cjs`, `security/telemetry-guard.cjs`, `security/privacy.cjs`, and the GitHub Actions audit policy when security behavior changes. PostgreSQL raw IP retention is intentional; coordinates and detailed geo are prohibited.
- When adding or moving downloadable content, keep the server manifest assumptions, `OFFLINE_CATALOG_OPTIONS`/`matchesOfflineCatalog`, video quality filtering, service-worker cache behavior, and menu Downloaded Contents summary aligned. Bump the service worker cache name when required cached assets or cache behavior change.
- When adding local app videos, update `VIDEO_PAGE_SOURCES`, progress target wiring, subtitle catalogs/VTT files, and offline-download categorization together. For Childhood Eye Screening subtitle pilot pages, keep MP4, HLS manifest, fallback mode, and subtitle language metadata in sync.
- When adding or renaming full-animation MP4 lessons, keep all launcher rows, hidden `.page` IDs, `VIDEO_PAGE_SOURCES` keys, `public/videos/FullAnim/` file names, progress targets, and Interactive Learning target tests synchronized. These pages should stay on the local video-page pattern unless the user explicitly asks for Lottie scrollytelling behavior.
- When adding lesson rows with progress bars, prefer `setLessonProgress`/`updateLessonProgressRows` and let `lessonCompletionTick.js` render completion state. Keep `data-target` values stable because progress keys, My Learning rows, and workshop restore flows depend on them.
- Case-study chat pages depend on stable page IDs and progress targets: `caseStudyChatPagePrimary`, `caseStudyFlashcardPagePrimary`, `caseStudyChatPage`, and `glaucomaHistoryCaseStudy`. Update `casestudy.html`, the owning JS module, progress keys, styles, and My Learning mappings together.
- Intermediate case Previous/Next navigation is history-backed and each case contributes to progress only once; primary flashcards support touch and non-touch pointer swipes. Preserve both input paths and scoring semantics when changing case navigation.
- Shared Videos pages can store `videos:contextualReturn:v1` so Back returns to the launcher that actually opened the lesson (currently used by Visual Acuity). Do not replace this with a hard-coded structural destination when a page has multiple launch contexts.
- Responsive layout fixes for iPad/tablet live mainly in `public/style/responsive.css`; keep route-specific overrides constrained to the affected page IDs/classes and recheck desktop/mobile after tablet-only changes.
- Preserve stable `data-target`, `data-lesson`, `data-folder`, and `data-route` values in the Diabetic Retinopathy workshop and Videos-route demo/video pages unless all dependent navigation/progress/next-flow mappings are updated together.
- When moving diabetic pages between `diabeticRetinopathyWorkshop.html` and `videos.html`, recheck `main.js` initialization, `videos.js` subpage routing, `diabeticWorkshopNextFlow.js`, and progress bar updates together.
- Do not treat `.build-cleanup-*` directories as source artifacts; they are ignored temporary output directories left by safe build cleanup.
- For Fundal scroll work, preserve the mandatory FR06 behavior guardrails below unless the user explicitly approves a change and it is manually rechecked.
- Folder item-count badges are intentionally disabled by feature flags, not deleted. To restore them, set `CHILDHOOD_FOLDER_ITEM_COUNTS_ENABLED` in `public/js/childhoodEyeScreeningWorkshop.js`, `GLAUCOMA_FOLDER_ITEM_COUNTS_ENABLED` in `public/js/glaucomaWorkshop.js`, and `INTERACTIVE_FOLDER_ITEM_COUNTS_ENABLED` in `public/js/videos.js` to `true`. The old render/cleanup logic and CSS classes remain in place.

## Narration and caption maintenance

Read the [production record](./memory-bank/narration-and-subtitles.md) before
changing these lessons. It contains the source map, voice table, exact hold
times, scroll intervals, rebuild commands and verification steps. Keep it
aligned with the [README overview](./README.md#narration-and-captions-for-examination-lessons),
`memory-bank/activeContext.md` and `memory-bank/progress.md`.

### Scope and sources

- See the [eight Full Animation routes and media folders](./README.md#pages-and-languages).
  `childhood-eye-screening.json` maps all 26 subtitle languages. It uses `es`
  for the `es-419.vtt` file.
- `fundalReflexExaminationScrollPage` uses the 11 Fundal Reflex M4A files from
  `FUNDAL_REFLEX_EXAMINATION_SCROLL_NARRATION_TRACKS` and the stage intervals
  in `FUNDAL_REFLEX_EXAMINATION_SCROLL_NARRATION_CLIPS`.

### Production rules

- Edit `script.json` as the source of truth. Regenerate M4A and VTT outputs
  with `scripts/generate-fundal-narration.py`, then update their manifest and
  the `childhood-eye-screening.json` catalogue together. Audio and translations
  are prepared ahead of time; the browser does not generate them.
- Maintain caption-only locales in their checked-in VTT files. Copy the English
  speech cue IDs and times and the authored title-card cue IDs and times.
  Preserve caption-only URLs when reconnecting narration tracks. Offline packs
  include the requested caption language even when audio falls back to English.
  The production packager serves these captions on demand and includes their
  revisions in the manifest.
- Preserve cue IDs and scene boundaries. Fundal Reflex captions use
  `timedCues`; its speech uses `timedAudioCues`. Their counts can differ.
  Keep translated title cards in captions only. Use `ttsText` for pronunciation
  changes without putting phonetic spellings into the visible captions.
- Maintain translated source arrays in `localize-direct-ophthalmoscopy-narration.cjs`,
  `refine-parity-narration.cjs` or `refine-ha-yo-ig-narration.cjs` when changing
  the languages they own. These scripts can overwrite later manual edits.
- BIO and Front of Eye use `scripts/full-animation-translations.json` and
  `scripts/localize-full-animation-narration.cjs`. Update their maintained
  translations together with `script.json`, then regenerate only changed voices.
- Urdu Front of Eye cue `structures-06` uses **پتلی** in both speech and
  captions. The full Urdu track uses `ur-PK-UzmaNeural`, including the corrected
  cue. Preserve its `81.5–85.7 s` window, retain the other cue recordings and
  verify the rebuilt Urdu M4A against its manifest.
- The three lessons' non-English title cards use `videoTitleCues`, maintained in
  `scripts/full-animation-title-captions.json`. The localisers copy these into
  `script.json`. Generate title changes with `--captions-only`; never add them
  to speech cues. `video-title-` WebVTT IDs use video time and take priority over
  narration captions in `videos.js`, including during holds and seeking.
- Rebuild only the requested languages. Use `--tts-only` to inspect timing
  overruns. Use `--skip-tts` only with cues generated from the current text
  and voice. Shorten speech that exceeds the 1.08 speed limit. Keep each
  delivery track within 2,000,000 bytes and 0.25 seconds of the script duration.
- Keep British English narration clear and calm. Write new documentation in
  simple British English without an Oxford comma. Retain native language labels,
  UTF-8 text and the intended clinical meaning in translations.
- Keep speech tools, model weights and cue caches in `tmp/`. Keep WAV masters,
  review MP4s and QA reports in `.codex-artifacts/`. Retain the recorded voice
  models, model revisions and licence notes. Automated checks do not establish
  native clinical review or pronunciation quality.

### Playback rules

- Rebuild Front of Eye with `scripts/build-front-of-eye-timed-video.cjs` before
  regenerating its audio. Its 171.46-second timeline already includes all ten
  holds. The original editing MP4 is no longer shipped in `public/`; restore it
  separately for rebuilds. Encode the timed output as 220p and 720p delivery
  files and avoid adding runtime holds to the timed version.
- Preserve Direct Ophthalmoscopy's runtime holds at 46, 52.2 and 141 seconds
  and their resume/catch-up settings. Preserve BIO's holds at 43.7 and 103.6
  seconds. Captions follow the narration clock during an active audio lead.
  A review MP4 made by the generator does not reproduce runtime holds.
- Keep the dedicated caption panel inside the full-screen container. Preserve
  hard audio synchronisation on play, seek and buffering recovery. Retain the
  iOS rule that skips repeated small corrective seeks during normal playback.
- Keep Auto, Off and explicit language choices working. Preserve the separate
  page keys `videoNarration:<pageId>` and `videoNarrationLanguage:<pageId>`.
- Scroll narration follows the existing stage order and may continue over a
  settled frame. Guidance follows the narration language: Fundal uses the
  dictionary and clock-driven guides use script cues. Preserve replay, blocked-audio recovery and route
  cleanup. Keep the FR06 behaviour guardrails below.
- Register new video languages in the catalogue. Also update scroll track
  maps and language normalisers when extending scroll support. Keep
  `languageinstall.js` download selection and its per-lesson English fallback
  aligned. Confirm completed downloads contain the intended audio and VTT.
- Use the focused asset, player, scroll and offline tests listed in the
  production record. Run the Front of Eye timeline test for timing changes
  and Fundal/WebKit checks for shared scroll changes. Bump the service worker
  cache for shipped asset or runtime changes, not for documentation alone.

## Diabetic Scrolly Format / Scroll Pages Format Style

Use this when the user asks to make a Diabetic Retinopathy workshop page in the `scrolly format`, `scroll pages format style`, or similar wording. This style is based on the lesson-row scroll pages in `public/html/diabeticRetinopathyWorkshop.html`: `diabeticPragmaticScreeningPage`, `diabeticNcdClinicScreeningPage`, `diabeticOtherEyeDiseasesScreeningPage`, and `diabeticProliferativeOtherDiseasePage`. It intentionally excludes the custom animated `diabeticArclightPackagePage`.

- Page shell: keep the page as `.page.pupils-like.has-eyes-topbar` with a `.container.pupils-container.diabetic-screening-page`, the standard `.eyes-topbar`, and an empty `.pupils-subtitle`.
- Lesson wrapper: use `<section class="diabetic-screening-lesson ...">` with `data-diabetic-scroll-lesson`, an `aria-label`, a `.diabetic-screening-scroll-cue`, a `.diabetic-screening-hero[data-diabetic-scroll-step]`, then a `.diabetic-screening-stack` of `<article class="diabetic-screening-panel" data-diabetic-scroll-step>`.
- Scroll behavior: `public/js/diabeticRetinopathyWorkshop.js` upgrades the cue and toggles `.is-visible` / `.is-current` on every `[data-diabetic-scroll-step]`. Put animations and stateful visual emphasis behind `.is-current`; use `data-diabetic-visible-class` only for a local visual that needs an extra in-view class.
- Overall layout: full-bleed white lesson band (`width: 100vw`, centered with `calc(50% - 50vw)`), narrow mobile-first content, and vertically stacked reveal panels. Base panels are `width: min(88vw, 430px)`, `min-height: 70dvh`, centered, padded, white/translucent, `border-radius: 28px`, subtle border, blur, and soft shadow. On wider screens panels expand toward `min(76vw, 760px)` and may use two columns when the visual needs room.
- Typography: use the diabetic screening hierarchy. Eyebrow is orange `#f25600`, uppercase, 12px, 800 weight, wide tracking. Hero `h2` is black, very bold, tight, `clamp(31px, 9vw, 46px)`, `line-height` near 1. Panel `h3` is black, bold, `clamp(24px, 7vw, 34px)`, tight line height. Body copy is gray `#374151`, semi-bold (`550`-ish), `clamp(15px, 4.1vw, 18px)`, generous `line-height: 1.65`.
- Step markers: every panel starts with `<span class="diabetic-screening-step">01</span>` style circular orange number badge, 42px square, white text, bold.
- Lists and chips: use `.diabetic-screening-checklist` for numbered clinical steps with gray rounded rows and orange number dots. Use `.diabetic-screening-chip-list` for compact orange-outline pills.
- Images: use real clinical/learning images in `figure` or grid/collage containers, with meaningful `alt` text and `loading="lazy"`. Avoid decorative standalone SVGs for this format unless the existing page pattern already uses a diagram or flow.
- Captions: image captions use high-contrast orange labels. `diabetic-disease-card figcaption` / sorter captions are absolute bottom bars with orange `#f25600`, white text, small bold type (`11px`, 950 weight), centered, flush with the image bottom. Images usually have rounded top corners and square bottom corners so the caption bar and image edges line up cleanly.
- Index style: supporting tags like `Sight threatening`, `Refer`, or disease/category labels use the diabetic disease-card index tag pattern: small uppercase text, white background, colored border/text, rounded top corners, no bottom border, positioned immediately above the image/caption group like a tab. Use this pattern for “index style” requests, swapping the accent color only when the workshop has an explicit alternate accent.
- Disease galleries: for proliferative/other disease pages, use `.diabetic-disease-gallery`, `.diabetic-disease-card`, `.diabetic-disease-card--danger`, `--wide`, and `--contain` rather than inventing new card systems. Clinical images use rounded tops, object-fit cover by default, contain mode for full retinal photos, and animated pop-in from `.is-current .diabetic-disease-card`.
- NCD/other disease specifics: use `.diabetic-no-eye-check` for the missed-screening image with an animated red X; `.diabetic-eye-disease-collage` for two-column disease tiles with orange bottom labels; `.diabetic-screening-flow--connected` for clinic-to-screening-to-referral flow with orange connected stations.
- Responsive rules: check desktop and mobile. Base/mobile layout is one column: hero and panels stay around `min(86vw-88vw, 430px)`, panels use `min-height: 70dvh` unless marked content-fit, `.diabetic-screening-stack` uses tighter gaps, clinical collages stay compact two-column only when labels still fit, and captions must not overlap images or following content. At tablet/desktop widths, hero/panels expand toward `min(76vw, 760px)`, stack gaps increase to roughly `48px`-`56px`, panels may switch to two columns (`text + visual`) with `grid-template-columns`, NCD flow switches from vertical connectors to horizontal station flow, and disease sorter/gallery lanes can expand to 2 or 3 columns. Desktop-specific overrides often target exact panel positions with `nth-of-type`; mirror that only when the content needs a custom layout.
- Motion/accessibility: preserve `prefers-reduced-motion` behavior by keeping animations tied to `.is-current` and transition classes, not required content. Keep all scroll steps readable without animation.

### Workshop Scrolly Derivatives

Use the Diabetic scrolly format above as the canonical visual reference when normalizing `lesson-row lesson-row--scroll` child pages in the Childhood Eye Screening and Glaucoma workshops.

- Childhood article/image pages use `.childhood-scrolly-page` with the same hero, reveal panel, numbered badge, image/caption, and white-card stack pattern; keep the Childhood green accent. Current examples include `childhoodIntroVisualDevelopmentPage`, `childhoodNormalVisualDevelopmentPage`, `visualImpairmentPage`, `signsVICasesPage`, and `childhoodReferPage`.
- Childhood custom scrollytelling pages such as Fundal Reflex Lottie routes and Eyes & Brain keep their own animation engines. If they need visual alignment, add only the shared shell/hero where it does not disturb the stage runtime.
- Glaucoma scroll pages in `public/html/glaucomascrollImages.html` use `.glaucoma-scrolly-page`, `.glaucoma-scrolly-hero`, `.glaucoma-scrolly-stack`, and `.glaucoma-scrolly-panel`; slide text should be converted into real HTML text with `.glaucoma-scrolly-copy` plus `.glaucoma-diagram` CSS diagrams where useful, not embedded as full-slide images. The reveal classes are driven by `initializeGlaucomaScrollyPages()` in `public/js/glaucomaWorkshopProgress.js`.
- Do not convert interactive Glaucoma mini-app pages (`glaucomaACDInteractive`, `glaucomaRAPDFullSwingInteractive`) into image panels; keep their existing interactive layout and route-specific initializers.

## scrollytelling

Use this when the user asks to make a page like `childhoodFundalPreparationPage`, "Fundal preparation scrollytelling", or a scrollytelling page that should behave exactly like `http://localhost:3000/#/childhoodFundalPreparation`. This is the Fundal Lottie stage-autoplay scrollytelling format, not the separate `.childhood-scrolly-page` article/card format.

- Canonical source files:
  - Page shell: `public/html/childhoodFundalPreparation.html`
  - Route map: `public/js/config.js` (`childhoodFundalPreparation: "html/childhoodFundalPreparation.html"`)
  - Route initializer: `public/js/main.js` `FUNDAL_REFLEX_SCROLL_ROUTES`
  - Engine/config: `public/js/childhoodFundalPreparation.js`
  - CSS: `public/style/pages.css`, especially `.childhood-fundal-scroll-page` rules around the Fundal section
  - Lottie/runtime assets: `/vendor/lottie.min.js`, `/scrolly/coreexam/fundalreflex/.../data.json`, `/images/icon/base/replay.webp`, `/scrolly/workshop/childhood/eyesbrain/down.png`, `/scrolly/workshop/childhood/eyesbrain/hand.png`

- HTML shell: use one page root with `class="page has-eyes-topbar childhood-fundal-scroll-page"` and a stable page id such as `childhoodFundalPreparationPage`. Add `data-fundal-scroll-key` for the route, keep a standard `.container.pupils-container`, `.eyes-topbar`, `.eyes-topbar__title`, menu span `.icon.menuBtn`, empty `.pupils-subtitle`, then a single empty `.childhood-fundal-prep-list` with an accessible `aria-label`. The JS engine owns all stage DOM inside this list; do not hand-code individual animation stages in the HTML.

- Route wiring: add the page to `public/js/config.js`, add the route name to `FUNDAL_REFLEX_SCROLL_ROUTES` in `public/js/main.js`, and add a matching `ROUTE_CONFIG[routeName]` entry in `public/js/childhoodFundalPreparation.js`. If the page participates in the Fundal next/previous sequence, also update `FUNDAL_PAGE_ROUTE_SEQUENCE`; if it is launched from Childhood Workshop, check `childhoodWorkshopProgress.js`, `childhoodWorkshopNextFlow.js`, and `childhoodEyeScreeningWorkshop.js` mappings.

- Required route config shape: set `pageId`, `label`, `enableReplay: true`, `segmentTextToggleOnTitle: true`, `paths`, and `playMode: "stageAutoplay"`. For this exact Preparation behavior, the source values are:
  - `paths`: prep `1` through `4` data files under `/scrolly/coreexam/fundalreflex/prep/`
  - `playbackRateByFile: [1, 1, 1, 1.3]`
  - `autoplayStartFrameByFile: [0, 0, 0, 90]`
  - `autoplayEndFrameByFile: [null, null, 375, null]`
  - `segmentTextTriggerFramesByFile: [null, null, null, [0, 196, 317, 384]]`
  - `segmentRanges`: file 1 `[37-239]`; file 2 `[0-120], [121-205], [206-299]`; file 3 `[0-101], [102-222], [236-354], [380-539]`; file 4 `[0-164], [271-316], [317-398], [399-539]`
  - `settleFrameOverrides`: `[239]`, `[120,205,299]`, `[101,222,354,539]`, `[164,316,398,539]`
  - `segmentStartTexts`: `Wash hands`; then `Use brightest light setting`, `Push lenses up`, `Examine in quiet, dim room`; then `Hold Arclight close to your eye`; then `Swaddle newborn`, `Parents should hold older baby`, blank spacer, `Older children can sit alone`
  - `segmentTextModeByFile: ["append", "append", "append", "append"]`
  - Keep the stability flags unless intentionally changing renderer behavior: `strictFrameLockNoFallback`, `strictFrameRemountOnBlank`, `iosAggressiveSettleSegments`, `richSettleContentFiles`, and `richSettleMinAreaByFile`.
  - For "pause before frame N" behavior, split playback with explicit `segmentRanges`, put the pause duration in `segmentPauseAfterMsByFile`, and pin each pause/completion with `settleFrameOverrides`. Recheck that the paused frame is the intended visual frame, not the final frame or a blank white renderer state.
  - If a route needs different speeds before/after a visual event, prefer per-segment playback rates over editing Lottie JSON. Keep caption trigger frames aligned to the visible event after speed changes.

- Runtime behavior: initialization cleans the prior active Fundal session, builds one `.childhood-fundal-prep-item` per Lottie file, and inserts `.childhood-fundal-prep-stage`, `.childhood-fundal-segment-text[aria-live="polite"]`, and a disabled next button. It prewarms Lottie image assets, loads `/vendor/lottie.min.js`, then creates each animation with `loop: false`, `autoplay: false`, and renderer `svg` by default; iOS/iPadOS uses canvas unless overridden. File 1 auto-starts when ready. Later files auto-start only after the previous file completed and the next stage is near viewport center. During playback, forward scroll is locked; on completion, the engine freezes on the configured settle frame, shows accumulated guidance text, shows a stage replay button, and enables the next-stage control.
  - Completion text must preserve all accumulated `append`/`appendInline` segment text. If a replay or pause change causes only the first caption to remain, fix the shared completion-text path rather than patching a single page.
  - Left-aligned captions should not be wider than the visible animation on desktop. Use the shared left-aligned caption class or equivalent max-width behavior, especially for bullet captions below wide BIO animations.

- Navigation behavior: the circular down-arrow button scrolls to the next stage. On the last stage, if there is a next Fundal route, the same control changes to a "Next page" pill and calls `navigateAdjacentFundalPage`. Wheel, touch, and keyboard boundary handlers also navigate across `FUNDAL_PAGE_ROUTE_SEQUENCE`, but only at the first/last boundary and after completion. Completion dispatches `childhoodWorkshop:route-complete` with `{ target: cfg.pageId }`.
  - For Diabetic scrollytelling groups, pages inside the group should continue by scroll/down-arrow. The last scrollytelling page in a group should also include ordinary `< Previous` / `Next >` buttons at the bottom, matching non-scrollytelling workshop pages and returning to the surrounding workshop flow when needed.

- Text behavior: segment text is centered below each animation, `font-size: 14px`, `line-height: 1.85`, `font-weight: 600`, color `#1f2937`, `white-space: pre-line`, and `aria-live="polite"`. In `append` mode, new segment copy accumulates instead of replacing older copy. Clicking or pressing Enter/Space on `.eyes-topbar__title.childhood-fundal-title-toggle` toggles all segment text via `.childhood-fundal-segment-text-hidden`.

- Layout: `.childhood-fundal-prep-list` is a vertical flex column with `gap: 107px`, `padding-bottom: 32px`, and `margin: 0 -22px`. If the route has a next page, the list gets an empty trailing spacer of `136px` so the final next-page control can fully enter view; on mobile this spacer is `76px`. Each stage has default aspect ratio `1169 / 1280`, `width: 100%`, background `#f5f6f7`, `position: relative`, `overflow: hidden`, and no rounded card frame. On desktop (`>=1024px`), stages are centered and shrink to `width: min(66.6667%, calc(var(--fundal-stage-max-height) * var(--fundal-stage-aspect-ratio)))` with default `--fundal-stage-max-height: 68vh`. JS breakpoints are `<=768px` narrow mobile, `>=1024px` desktop, and `>=1440px` wide desktop. Desktop scroll alignment pins the stage just below the topbar plus a top gap; mobile normally centers the stage vertically.

- Renderer sizing: Lottie `svg` and `canvas` are absolutely positioned with `inset: -1px`, `width/height: calc(100% + 2px) !important`, `z-index: 2`, and `clip-path: inset(0)` to avoid edge gaps. On iOS-like touch scrolling, keep the `translateZ(0)`, `will-change`, and `backface-visibility` stabilization rules.

- iOS/WebKit white-frame glitch recovery pattern:
  - First compare against the Childhood Fundal Reflex fixes in `public/js/childhoodFundalPreparation.js`, especially `iosRendererByFile`, `iosAggressiveSettleSegments`, `completionSnapshotImageByFile`, `preserveCompletionSnapshotOverlayByFile`, and `settleSnapshotImageByFile`.
  - If the animation is correct but iOS flashes white/blank at a pause, settle, or completion frame, prefer an exact static snapshot for that intended frame instead of changing segment timing or falling back to the previous live-rendered frame.
  - Generate the snapshot from the running local app/server, not a `file://` render, so Lottie image paths, fonts, CSS sizing, and canvas/SVG composition match production. Store it beside the affected Lottie folder as `pause_frame_<frame>.png` or `final_frame.png`.
  - Add the image to the route config with `settleSnapshotImageByFile` for pause/settle frames or `completionSnapshotImageByFile` for final completion frames. Prewarm those URLs with the route asset warmup path before playback.
  - At the hold point, seek/pin the exact target frame, then show the configured static snapshot immediately before any async settle/stability wait. The runtime canvas/SVG clone should remain only as a fallback when no configured image exists.
  - Do not use a previous-frame fallback for iOS blank recovery. It hides the blank but creates a visible frame regression/stutter on scroll pauses.
  - Keep renderer overrides separate from snapshot recovery: use `iosRendererByFile` when a file needs `svg` or `canvas` for mask correctness, and use static snapshots when WebKit drops a layer or canvas surface during a hold.
  - After changing this path, add/extend WebKit iPhone Playwright coverage that asserts the exact held frame, configured snapshot image URL, non-white screenshot content, and no early reveal for masked assets.

- Icon/button style: stage next is a circular button positioned below the item (`top: calc(100% + 12px)`, centered). Mobile/base size is `54px`; desktop size is `75px`. Background is `rgba(58, 58, 58, 0.46)`, no border, fully rounded, hidden by opacity until `.is-visible`, with pointer events only when visible and enabled. The icon is three CSS chevrons made from right/bottom borders, animated by `fundalArrowGrayShift` with staggered delays. Stage replay is also circular (`54px` mobile/base, `75px` desktop), same translucent gray background, anchored to the rendered animation's lower-right corner using `--fundal-replay-right` and `--fundal-replay-bottom`; the image is `/images/icon/base/replay.webp` at `37.5px x 33px` base and `49.5px x 46.5px` desktop. Do not reintroduce the old topbar `.childhood-fundal-replay-btn` unless maintaining legacy behavior; the current visible replay is stage-level.

- Next-page pill: when advancing to another page, the control uses `.childhood-fundal-scroll-down-arrow--page`. The wrapper is transparent but contains `.childhood-fundal-page-next-pill` with gray translucent background `#9d9d9db3`, pill radius, label `12px` bold lowercase, and chevrons. On small mobile (`max-width: 37.5em`), the pill becomes `86px x 128px`, hides CSS chevrons, and instead displays `down.png` plus the floating `hand.png` animation.

- Topbar details: keep the standard back/menu topbar. On small mobile, `.childhood-fundal-scroll-page .eyes-topbar__icons` uses the Fundal-specific offset and the hamburger is `36px x 36px`, `font-size: 25px`, flex-centered, with a small left shift. The title is `white-space: nowrap` and becomes a button-like caption toggle only when `segmentTextToggleOnTitle` is true.

- Verification checklist: open `http://localhost:3000/#/<routeName>` and check at mobile (`390x844` or similar) and desktop (`1280x720` or wider). Confirm first stage starts/settles without a blank frame, text appears below the stage, replay appears inside the stage lower-right, the down button scrolls to the next animation, later animations auto-play only when centered, title toggles text, final page-next pill is fully visible, and no menu/topbar icons overlap. If touching shared Fundal engine or settle behavior, run or manually cover the Fundal regression paths noted in the guardrails below.
  - iOS/WebKit verification is mandatory for new or changed scrollytelling routes. Confirm the route loads without repeated WebKit crashes, renderer overrides still display the intended animation direction, pauses hold the correct configured frame/snapshot, text survives pauses/completion, and the service worker cache name is bumped when cached HTML/JS/CSS behavior changes.

# Newborn Eyes Open Scroll Notes

## 2026-03-11 Interactive Learning External Embed Notes

Historical record: these three embeds now load local content under
`public/subapp/` following the 2 October integration.

- Page: `interactiveLearningPage` inside `public/html/videos.html`
- Added external embed cards:
  - Primary: `Fundal Reflex`, `Trauma`
  - Intermediate: `Amsler`
- Embed targets:
  - `https://fundalreflex.netlify.app/`
  - `https://trauma26.netlify.app/`
  - `https://amsler2.netlify.app/`
- Integration pattern:
  - Use the existing Videos-route subpage flow (`data-page`, `data-target`, hidden `.page` blocks, lazy `iframe[data-src]` loading in `public/js/videos.js`).
  - Keep the same wrapper UI as local subapps (`backBtn`, header, shared container flow).
- Styling constraint:
  - Arclight can change the outer wrapper, card spacing, iframe size, and surrounding UI.
  - Arclight cannot directly restyle or reposition icons/elements inside those embedded sites because they are cross-origin iframes.
- Operational note:
  - If any remote site later sends `X-Frame-Options` or restrictive `frame-ancestors` CSP, the iframe embed will break and needs a fallback plan.

## Context

- Page: `childhoodFundalNewbornEyesOpen`
- File set: `eyesopen/1`, `eyesopen/2`, `eyesopen/3` (`eyesopen/4` removed)

## Translation Rule (Persistent)

- In locale JSON files, UI symbol values must be preserved and not translated.
- Keep symbols exactly as-is across languages, including `?`, `<`, `?`.
- Correct mistranslations caused by homonyms and keep the wording medically precise.
- Keep tone consistent and formal where the copy is instructional, clinical, or UI-confirmation text.
- Standardize UI wording to natural target-language actions instead of literal `OK` / `Cancel` carry-overs when better equivalents exist.
- Keep language names in selectors/popups in their native script where applicable.
- Prefer explicit scoped i18n keys for new work, but keep required legacy root alias keys aligned when existing pages/tests still depend on them.
- Check JS-rendered captions, toggles, menus, and aria labels for hardcoded English; translation QA is not limited to static HTML.
- Give each interactive control a meaningful name. Use native text or a form label, `aria-labelledby` for visible headings, and a localized `aria-label` for icon-only actions. Put a checkbox label on the focusable input or connect it to visible text. Keep toggle names stable and expose the state through `aria-pressed` or the native checked state.
- Assign a dynamic dialog’s heading ID before opening it. Keep hidden template shells free of dangling references and check rendered dialogs and keyboard focus in a browser.
- For `aria-label`, `title`, `placeholder`, and non-decorative `alt` text, use an explicit `data-i18n` attribute target when a scoped key exists; otherwise use a literal already covered by `i18nLiteral`.
- After creating dynamic DOM with translated accessible labels, call `window.I18N?.applyTranslations?.(node)` after insertion.
- Save locale JSON, VTT subtitle sources, and generated subtitle outputs as UTF-8; do not ship replacement-character damage, `???`, or mojibake.
- After translation or subtitle edits, scan both source files and generated iOS HLS subtitle outputs for `???`, `�`, and unintended fallback English in the target language.

## QA Baseline

- Run `npm run check-translations -- --strict-english --coverage` to require dictionary and catalogue completeness, including runtime lookup coverage and template variables. Review static ARIA findings and check lesson-owned JS and mini-app data through their own runtime paths. Use `tests/video-localization-assets.test.cjs` to check caption timing and `tests/languageinstall-offline-narration.test.cjs` for offline selection.
- `scripts/i18n-qa-rules.cjs` stores the standing medical homonym guidance; use those meanings first when a source term is ambiguous.
- Media elements must either be explicitly decorative or have an accessible name via `alt`, `aria-label`, `aria-labelledby`, or `title`. Runtime support now lives in `public/js/mediaA11y.js`, and the static audit is `scripts/test-a11y.mjs`.
- Accessibility baseline on 4 December 2026 covers 177 tracked HTML files, including link, form, dialog, and progress-bar naming and `aria-labelledby` references. The [README coverage audit](./README.md#coverage-audit-on-4-december-2026) records complete dictionary and subtitle catalogue coverage and the remaining ARIA review.

## Issue Summary

- After file 2 and file 3 complete, the stage can look like a near-white blank screen with only a few elements visible.
- This happens when settling on terminal tail frames (`"last"`) in long tail segments where renderer state can drop layers (especially with large frame jumps between segments).

## Root Cause

- Segment playback is correct, but settle frame choice at the end of file 2 segment 3 and file 3 segment 4 is unstable.
- Tail-end frames can be visually sparse or can expose SVG layer-drop behavior, so pinning to `"last"` can produce an effectively blank result.

## Current Fix

- Historical notes below this heading are legacy context and are superseded by `2026-02-26 Mandatory Guardrail` when they conflict.
- Keep playback ranges unchanged.
- Override settle frames to stable frames for the problematic segments:
  - file 2 segment 3: settle to frame `205`
  - file 3 segment 4: settle to frame `262`
- Keep required custom behavior:
  - file 3 segment 3 settles to `205` (outside its playback segment) by explicit override.

## Guardrail For Future Edits

- If tail-white/blank appears again on this page, do not first change segment ranges.
- First adjust `settleFrameOverrides` for the affected segment(s) to a stable frame with full visual content.

## 2026-02 Follow-up Update

- Added a richer settle-frame check for `childhoodFundalNewbornEyesOpen` files 2 and 3:
  - During settle/pin, sparse frames (only a few small elements visible) are rejected.
  - The engine searches backward for a frame with enough visible area before freezing.
  - Final pinning now runs in bounded passes (no infinite desktop pin loop) to reduce repeated SVG layer drop.
  - Settled frames for terminal segments were forced to known stable non-white frames:
    - file 2 segment 3 -> frame `205`
    - file 3 segment 4 -> frame `262`
  - Rich-frame memory (`lastRichVisibleFrame*`) is tracked so settle fallback can prefer previously verified full-content frames.
- `childhoodFundalNewbornEyesClosed` update:
  - file 1 now plays from `00000` to end, then holds last frame.
  - file 3 removed from the page sequence.
- Size normalization update:
  - `Unclear Findings` now defines per-file stage aspect ratios so files 1/2/3 are no longer undersized.
  - `Possible Findings` now defines a tall stage aspect ratio so horizontal size matches other animations without shrinking.
  - `Unclear Findings` file 1 gets extra top-visibility bias (`centerTopBiasByFile`, `firstFileExtraTopGap`) to reduce top clipping.

## White-Screen Prevention Coverage (Fundal Scroll Engine)

- Common protections used by all Fundal scroll pages (Preparation, Examination, Newborn Eyes Open/Closed, Unclear, Possible, After Examination):
  - `isStageFrameBlank()` blank-frame detection before final settle/pin.
  - `resolveSettledFrame()` backward search when target frame is blank/unstable.
  - `resolveAnyVisibleFrame()` fallback scan to nearest visible frame.
  - `forceSvgVisibleForController()` Safari/iOS SVG layer stabilization.
  - bounded `startFinalPinLoop()` passes to avoid prolonged pin-loop instability.
- Route-specific protection for `childhoodFundalNewbornEyesOpen`:
  - `richSettleContentFiles` + `richSettleMinAreaByFile` to reject sparse frames at settle time.
  - terminal settle overrides pinned to non-white frames (`205`, `262`).
  - rich-frame memory (`lastRichVisibleFrame*`) as additional fallback source.

## 2026-02-25 Asset Alignment

- `Unclear Findings` file 2 visual alignment request:
  - Updated `public/scrolly/coreexam/fundalreflex/unclear/1/data.json` layer using `image_6` (`img_6.png`) Y position from `46.286` to `54.5` so it sits lower like `unclear/2`.

## Text Overlay Policy (Fundal Scroll Pages)

- Segment text should accumulate and remain visible.
- New segment text should be appended below existing text, not replace it.
- Default engine mode for segment text is `append` when no explicit per-file mode is set.
- Current text style for fundal segment captions:
  - `font-size: 14px`
  - `line-height: 1.85`
  - centered alignment
- Top-bar title click can be used to toggle segment text on/off on enabled routes.
- This is enabled for:
  - `Preparation`
  - `Examination`
  - `Newborn - Eyes Open`
  - `Newborn - Eyes Closed`
  - `Unclear Findings`
  - `Possible Findings`
  - `After Examination`

## 2026-02-26 Mandatory Guardrail (Do Not Regress)

- For all Fundal `segmentScroll` routes, each segment must freeze on that segment's terminal frame (`to`, or file end when `to` is omitted).
- Do not use `settleFrameOverrides` to move the final hold to a different frame unless there is explicit approval for that route and segment.
- White-screen prevention must preserve the same terminal frame:
  - Use same-frame repin/recovery (`goToAndStop(target)` + SVG visibility forcing + renderer refresh).
  - If a nudge is needed for renderer recovery, always return to the exact target frame before final pin.
- Any edit to Fundal scroll/settle logic must be manually rechecked on:
  - `Preparation` file 2 and file 3
  - `Examination` (multi-segment files)
  - `Newborn - Eyes Open` file 2 and file 3

## 2026-02-26 Mandatory Baseline (User-Approved)

- Canonical stable reference for Fundal scroll behavior is commit `4fdee95` (`FR06`), especially `public/js/childhoodFundalPreparation.js`.
- User-verified outcome: FR06 does **not** show the white blank screen regression after segment/scroll animation completion.
- Mandatory rule: keep FR06 behavior as baseline for all Fundal routes (`Preparation`, `Examination`, `Newborn - Eyes Open/Closed`, `Unclear Findings`, `Possible Findings`, `After Examination`).
- If white blank regression appears again, first step is FR06 comparison/restore for this file before adding new logic.
- Do not ship new settle/pin/blank-detection experiments on this file unless explicitly requested and re-verified against FR06 behavior.

## Pupils Advanced publication policy

videos/pupilsAdvancedScrollPage is published. Track its dedicated configuration, artwork, narration, authoring scripts and tests. Production builds and offline manifests include its runtime assets. See docs/local-only-lessons.md.

Apply composition clarification (19 November): single-patient scenes use a
registered rightward camera crop; pad/shield and nose contacts move together.
A reel rotates within its fixed projected axle, without rotating its camera
plane. Complete equipment-scissor halves share a screw, enter once for three
cuts and put the lower blade behind the tape. Seated hands rest separately on
the thighs. Prepared tape varies its curvature across the pad. The cone reuses
the equipment cone's original shading, with outer and nasal securing tape.
