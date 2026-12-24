# Progress

## Repository documentation refresh — 24 December 2026

- Recorded the early December mobile learning changes, including Visual Acuity lesson tabs, the phone navigation dock and translated workshop folder controls. [Mobile learning browser spec](../tests-e2e/mobile-learning.spec.js).
- Recorded the current Cataract configuration and four-language narration, independent video audio and subtitle controls, and the Full Pupil App explainer and launch flow. [README](../README.md#video-subtitles-and-progress) · [Current learning context](activeContext.md#working-tree-reviewed-on-24-december-2026).
- Updated the technical notes for the faster push and pull request checks, scheduled full validation, app database readiness, and the private cloud reporting service’s aggregate views. [Technical context](techContext.md#key-environment-variables).

## Accessibility and translation audit — 4 December 2026

- Expanded the static audit to 177 tracked HTML files. Fixed names on the RAPD and Cataract dialogs, the flashcard tour, and mini-app switches and referral note fields. Long-form lesson and workshop regions can inherit their names from visible headings.
- Filled 6,889 missing locale values covering the 352 remaining English dictionary keys. The final report found zero dictionary, runtime lookup or template variable gaps.
- Added 127 caption tracks containing 3,377 speech and title cues across the eight Full Animations. The general and Childhood video catalogues now list all 26 subtitle languages for each entry.
- Offline downloads retain the chosen captions independently of narration. The production build serves caption-only tracks on demand with cache revisions. See the [README coverage audit](../README.md#coverage-audit-on-4-december-2026) for scope and review status.
- Re-rendered the corrected Urdu Front of Eye pupil cue in the original Microsoft Uzma voice. Automated transcription recognised **پتلی** in the delivered audio. The rebuilt PCM master matches the original outside the cue window, and the track remains 171.460 s. The production build passed, and Chrome verified the revised audio, subtitle timing and cache revision.

## Learning updates — 23–27 November 2026

- Added Interactive Learning test launchers for Cataract, RAPD and shared
  simulators. The fundus case quiz now presents Sign, Diagnosis and Action on
  the same screen. The Paediatric Playwright spec checks all three labels and
  the caller-specific controls and return path.
- Added the seven-page Direct Ophthalmoscopy mobile reader alongside the
  original PDF. Its authoring record includes Chrome and Windows WebKit checks
  and a Chrome offline reload through all seven pages.
  [Mobile PDF viewer rulebook](../docs/mobile-pdf-viewer-rulebook.md).
- Regrouped Cataract into 19 scenes and revised Apply Eye Pad / Shield to six
  scenes with English, Korean, Urdu and Chichewa narration.
  [Cataract authoring record](../docs/cataract-scroll.md) and
  [Apply authoring record](../docs/apply-eye-pad-shield-scroll.md).
- Verified the Ears curriculum source map and checked topic and lesson layouts
  at phone, tablet and desktop widths. The verification record reports 39
  passing browser cases and three failures of the legacy Dashboard entry test.
  [Ears verification record](../docs/ears-verification-2026-11-23.md).

## Dashboard and lesson documentation — 20 November 2026

- Recorded the shared desktop shell, live titlebars and notification inbox,
  including the persistent desktop Atoms contents rail and mobile overlay.
- Documented the experimental Front of Eye PDF reader, original handout
  extraction, square eversion panels and six-page navigation. Its Playwright
  spec covers desktop page turns, zoom, mobile layout and direct-link Back.
- Updated the Cataract summary to describe the separate distance, pinhole and
  near cues and links to the detailed guides. The focused unit and browser
  specs cover narration, offline assets and return navigation.

## Apply camera, reel axis and seated pose — 19 November 2026

Single-patient scenes now share a rightward camera crop and a temple-fitting
pad. The smaller explanation inset centres on the pad; the adults sit closer.
The seated patient's separate hands rest on supported thighs. Cotton is behind
the full nose patch. Equipment moves upward. The reel has a fixed axis and
projected barrel with a rotating paper face. Complete equipment scissors enter
once, cut three times and withdraw; the lower blade is behind the feed.
Prepared tapes have varied/opposing curvature. The shield reuses equipment
cone shading without stretching and includes an outer-side securing strip.
The latest authoring record reports 22 focused Apply/Make checks, four
production Chromium/WebKit cases, lint, formatting, build budgets and all seven
offline scenes with 69 texture references. See
[the Apply authoring record](../docs/apply-eye-pad-shield-scroll.md).

## Apply timing and contact update — 19 November 2026

Speech silence is trimmed; eight cues now use 62.45s, with localized ends and
0.7s completion controls. The merged scene adds separate diagonal securing tape.
Cotton enters from the left behind the nose; enlarged scissors have no hands;
the roll rotates during unwinding. The smaller procedure bubble stops at pad
placement. The shield apex faces left and its rim covers the pad. The final
English/Korean cue now concludes application instead of referring to the video.
See [the current authoring record](../docs/apply-eye-pad-shield-scroll.md).

## Apply Eye Pad / Shield round-pad and contour revision — 19 November 2026

- Reviewed the linked Apply video for every step and the user's pad/cutting
  references. Equipment is larger, with a broad round pad and larger scissors.
- Extended the original patient into a seated body with arms/lap/chair; the dark
  procedure close-up fills an exactly rounded speech bubble. Cleaning uses cotton
  alone. Cutting now shows a diagonal tensioned feed, an actual blade contact
  and separation only after each snip.
- Source-paper tapes wrap around gauze, face and cone, with contact shadows and
  pinked ends. The complete shallow cone rim covers the pad; nose and other-eye
  visibility are preserved. Seven scenes retain eight cues and the 103s audio.
- The 1.5-second completion pause and shared playback engine are unchanged.
  Rebuild/source/validation: [authoring record](../docs/apply-eye-pad-shield-scroll.md).
- Verified 19 unit checks, four Chromium/iPhone WebKit production cases, lint,
  formatting, build budgets and all offline scene/texture dependencies. Original
  audio hashes are unchanged; verification build source cache is v175.

## Dashboard specialty graphics — 19 November 2026

- Preserved actual full-resolution source WebPs after the user's correction;
  replacement drawings/traces and independent iris motion are removed.
- Moved Eyes copy below its kicker and enlarged the complete eye slightly.
  Cropped the old ear card frame/bottom gap and restored listening-wave motion.
  Skin is flush right/bottom, matches the card surface and animates only the
  original masked hair layer. Touch/reduced-motion and disabled Skin are retained.
- Eyes, Ears, My Learning, Atoms Card, My Profile/Edit Profile and Settings now
  render their real pages inside `.dw-main` with
  the same desktop sidebar, active selection and shared topbar. Atoms controls
  stay inside the main area. Back/forward, direct reloads, rapid tab changes and
  resizing between desktop/mobile preserve the expected route/control behavior.
- Added regressions for persistent sidebar identity, embedded page controls,
  responsive state, delayed navigation and the requested artwork/hover changes.
  This revision bumped the source worker cache to v182; other work may advance
  the shared version. Mobile carousel assets are unchanged.
- Verified 24 workspace browser cases against source/production output, three profile
  editing/settings cases, four desktop/mobile inbox cases and 23 focused unit
  tests, the 181-file accessibility audit and an isolated production build.
  Production fixtures use the profile event and public i18n API rather than
  importing source-only modules that are folded into build bundles.
- Follow-up: reused Interactive Learning's original red dotted ripples for Ears;
  Eyes now looks both ways within a fixed opening before blinking. Filled Skin's
  remaining lower-right gap and unified embedded page/container backgrounds.
- Restored Atoms contents behavior within the main area. Opening cancels
  stale close timers; selection, eye/ear tabs, previous/next, close, focus return
  and Escape are covered on desktop/mobile. Browser coverage expanded to 17 cases.
- Original-UI correction: retained the complete eye outline during gaze to avoid
  thinning/seams; rotated ear ripples toward the ear and sequenced small first.
  My Learning restores bounded compact cards and its original progress-row flow;
  Eyes/Ears keep fixed card proportions and gaps. Atoms retains its original
  single-column contents and side navigation. Settings restores centered
  white sections on its original cool surface. Added outline-area, ripple order,
  seeded progress navigation and original-layout regressions (20 workspace cases).
- Follow-up: iris/pupil now move together, with the original outline retained;
  red ear ripples sit farther from the ear. All workspace backgrounds use the
  cool Settings surface and Profile panels are white.
- The shared red topbar hosts the real page titlebars and live Atoms
  topic title. Mobile restores the same nodes to their native position.
  Source-derived contours remove Atoms' exterior matte without changing clinical
  content, and arrows follow the image through resize/zoom. Added regression
  coverage for clipping pixels, shared headers and card-relative navigation.
- Latest refinement: native sidebar logo, 16px breadcrumbs and a slimmer
  `var(--dw-red)` topbar. The original iris retains its full width/size during
  gaze; separated dotted ear waves keep a narrower shape. Profile white panels
  stack in a centered 680px column like Settings.
- Atoms now uses a persistent right tools panel (280px/240px), flush with the
  topbar/right edge/workspace bottom, with no duplicate heading or X. Desktop
  card arrows are hidden; selection stays in the panel, with the first real card
  selected on entry/tab changes. The desktop toggle is hidden and Escape keeps
  the rail open; mobile retains its original overlay, close button and arrows.
- Removed the logo's white badge and rendered the native dark artwork white
  while retaining the red accent. Ear ripples now use open source `((` arcs
  without oval scaling. Shared search collapses/expands by click or keyboard,
  preserves the query, and cancels stale results on close. A white bell after
  the topbar avatar opens the existing notification inbox from all desktop routes.
  Same-route initialization no longer dismisses an inbox opened during navigation.
- Latest header refinement uses the first splash screen's actual `1.webp` mark
  and `2.webp` lettering at 67px, aligned with sidebar navigation icons. All top
  actions share a 36px height/centerline. The header uses 30px bell and avatar artwork,
  a 24px search icon, and a white language icon with a centered chevron. The sidebar
  opens directly onto navigation. Atoms zoom icons share their size and weight. Three
  source ear arcs have wider gaps, a rounded, uniform 10-unit stroke and small-to-large timing. A closed mobile TOC
  restores as an open desktop rail on workspace mounting.
- Desktop shell polish increases reading sizes and contrast, aligns catalog headings with the carousel controls, and gives Atoms and My Learning a consistent selection color. Profile and Settings use the same surface borders and depth.

## Actual artwork reuse clarification - 19 November 2026

- Clarified that using existing images only as generation references is not
  actual reuse. Existing source pixels, vector paths and component layers take
  priority over newly generated lookalikes.
- Recorded the user-named Front of Eye man and Eye Pad/Shield scissors in
  [the source map](./graphics-and-illustration-style.md#concrete-reuse-example-a-white-man-holding-scissors).
  This update changes documentation only; the image preview is outside the app.

## Graphics reuse and illustration style - 19 November 2026

- Recorded the user's required order: search existing artwork, prioritise reuse
  and angle/composition adaptation, then create only missing graphics in the
  existing scrolly/PDF style.
- Added [the graphics reference](./graphics-and-illustration-style.md) and linked
  it from the README, agent notes, active context, system patterns and Lottie
  authoring guide. This update changes documentation only.

## Desktop dashboard workspace — 18 November 2026

- Applied the selected bento design to the real Dashboard for widths >=1024px.
  The dark sidebar contains the user's saved profile; the main grid has Eyes,
  Ears and disabled Skin, quick tools, four lesson rows and offline copy.
- Preserved the original mobile/tablet carousel and moved the existing search
  control between layouts. Existing lesson, Notes, profile, settings, language,
  tour and download flows remain connected. Alan is visibly unavailable.
- New copy covers 26 locales; source service-worker cache is v167. Six focused
  browser tests, static accessibility and targeted JS lint passed. Global
  translation audit remains limited by existing dictionary gaps.
- Isolated production build, the built desktop layout check at four widths and
  21 focused unit tests passed. Dashboard HTML/CSS are in the offline shell.

## Eyes catalogue hover illustrations — 17 November 2026

- Twenty-two illustrated cards have hover-only motion. Device bodies extend
  below the crop; History writes the existing three lines; Interactive Learning
  spreads red ripples. Cataract blurs, Glaucoma grows only its optic nerve tissue,
  Conditions Childhood moves the glass and Workshops Childhood moves the people.
- Removed patched bitmap boundaries and high-gain colour filters from the five
  affected illustrations. History, Glaucoma, both Childhood cards and Paediatric
  now share one opaque SVG drawing between idle and hover. Lines keep the same
  geometry; heart and people contours come from the existing source artwork in
  public/js/eyesCardArtwork.js. No old source fragments remain underneath.
- Paediatric uses one outer contour clip with overlapping centre clips. Its
  hands extend into the same embrace, while its inset box matches every viewport.
- Chrome checked nine subjects at five phases, at device pixel ratios 1 and 2,
  plus heart geometry at four widths, likes, route navigation, hover exit,
  dragging, touch and reduced motion. Five targeted pixel checks confirmed
  fully empty erased regions and uniform paper, retina and heart interiors.
  All five had zero colour error at both pixel ratios. JS lint/bundling, CSS
  minification and the 181-file HTML accessibility audit passed.
- Service-worker cache: v166. QA records: tmp/eyes-hover-clean. The earlier
  layout suite's edge-dot and missing final-divider failures were reproduced
  without hover code and remain separate from the artwork changes.

## Downloaded Contents hierarchy — 7 November 2026

- Replaced the initial flat section list with Eyes / Ears / Skin → topic → content
  states, rendering each deeper level only when expanded. Empty categories remain
  visible; background refresh and reopen retain expanded branches.
- Reused Eyes download section labels, Ears curriculum/asset mappings and Skin's
  Allan mini-app. Kept shared background inventory and no-scan repeated opens.
- 65 focused unit tests and nine Chrome checks across desktop, tablet and phone
  passed, covering category/topic expansion, Ears lesson titles, Skin placement,
  empty states, preserved branches and no repeat fetch/scan on reopening.

## Optional two-step onboarding — 6 November 2026

- Applied account details → optional personalisation → introduction → learning,
  with direct guest entry and no dashboard introduction link. Existing APIs and sync contracts
  remain unchanged; the optional `arclightExperience` profile record uses the
  existing sync pipeline and needs no account data migration.
- Added regressions for Unicode names, optional answers, Back/draft retention,
  duplicate-submit prevention, recovery navigation and download interruption.
- Desktop/mobile Chromium covered 44 account/profile scenarios. The initial run
  passed 43; an early Edit Profile click exposed a readiness race. Disabling that
  launcher until its handler is installed fixed it, and all eight affected profile
  checks passed on rerun. All 33 API/storage/sync/prompt unit tests passed.
- The production build passed its shell/media budgets, as did the 181-file HTML
  accessibility audit and changed-file lint. Whole-repository translation QA still
  reports unrelated existing gaps; all 20 new labels exist in all 26 dictionaries.
  WebKit is not installed locally. The usual localhost:3000 server was refreshed;
  the editor process was identified separately and retained. Account work was not
  staged or published.

- Follow-up layout revision restores the earlier vertical offset and focused
  speech bubbles, changes the role question to “What is your role?” and matches
  role choices to 14px interest chips. All 16 relevant desktop/mobile onboarding
  checks passed, including saving/skipping through the intro and lesson return.
  Accessibility and lint passed. Direct control of the existing browser tab was
  disabled in Work settings; isolated repository tests supplied render checks.

## Download discovery and inventory — 5 November 2026

- Added the one-time 15-click browser invitation, content-bundle ratios and
  green/orange/red status, with lazy expandable downloaded-content details.
- Shared key enumeration and background snapshots remove full response scans
  from repeated opens. Offline manifest metadata survives reloads.
- 125 focused unit checks and six desktop/mobile Chrome UI checks passed,
  including pause/resume, saved-manifest fallback and repeated opens. Changed
  runtime modules passed lint/formatting; browser bundles compiled in memory.
  The full translation audit reports missing keys, including invitation strings
  with English/Korean entries and English fallback in other locales.
  Full production build stopped with
  ENOSPC; the temporary output from that attempt was removed. Windows WebKit
  binaries were unavailable, so the mobile checks used Chrome emulation.

## Ears source curriculum — 5 November 2026

- Aligned the 51 internal Ears lessons with Eyes: shared Medical Students scroll
  cards/typography, full-ratio images, PEC video geometry and header quality
  toggle, white document surfaces and two wide level-coloured navigation buttons.
  Kept source order, source pages, zoom, quality switching and earned progress.
- Matched all 15 Ears topic lists to Eyes: compact lesson rows, aligned titles,
  icons and progress, grey Start links, inline durations and two grey dots
  between levels. Topic-only overrides keep lesson readers unchanged.
  Thirty Chrome checks passed across desktop, tablet and phone, including
  geometry comparisons for every topic and existing Ears navigation/readers.
- Assigned the supplied archive to 15 topic pages and 51 learning entries across
  examination, hearing assessment, primary ear care procedures and workshops.
- Preserved 18 original PDFs and rendered all 228 pages for an in-app reader;
  retained complete WHO practical page ranges and original teaching downloads.
- Converted three unique source recordings to low/high variants, deduplicated
  the OSCE recording, and built source-based landmark and illustrated panels.
- Added topic/lesson Back flow, page restore, diagram zoom, shared progress,
  My Learning, Dashboard search and Ears offline selection. Document originals
  are packaged as optional content, and shared routing uses a small index.
- Eighteen source and sixteen production desktop/mobile Chrome browser checks,
  73 focused unit checks, accessibility and the complete production build passed.
  Source ownership and packaging checks also cover the new assets; the complete
  translation audit still reports the pre-existing missing keys.

## Cataract case quiz — 4 November 2026

- Added mobile-only history-following scroll up to 767px, with viewport-boundary
  and answer-dialog regression tests.
- Updated first-run randomisation, third-person histories, paired examination
  findings, folder alignment and answer controls in the Cataract quiz.
- Eleven focused unit tests cover first-run/restart shuffle, all case assets,
  unilateral/bilateral findings, immediate answers, scoring, progress, timeout and review.
- Replaced the intro paragraph with a three-step illustrated walkthrough, moved
  eye labels to top tabs, mirrored left retinal views, and reserved full history
  space so the enabled Submit Answer control does not move as lines appear.
- Reviewed all eight reflex/retina pairings against published guidance. Added
  case-specific media haze, obscured views, provisional diagnostic wording,
  urgent PDR teaching, and corrected the detachment image/orientation. Recorded
  sources and limitations in `docs/cataract-case-quiz-clinical-review.md`.
- Refined walkthrough colours, history bubbles and MCQ animation; corrected
  pupil coverage and bitmap corner seams, removed the under-image view label,
  and increased examination/submit spacing.
- Replaced the detachment diagram with an Imagegen edit of the normal fundus
  reference. Saved the new WebP asset and full prompt with source provenance.
  The image is included under the shared quiz asset prefix. Updated the
  development shell cache version to v127 for the new required asset.
- Applied the latest black eye-label text, Primary green accents and lower
  cursor position. Increased history and submit gaps, strengthened the revealed
  correct-answer styling and simplified all case explanations and next steps.
- Remade the detachment image from the user's tear/detachment reference and
  retained right-eye orientation. Added bold answer/next-step feedback rows and
  selective red urgency/referral text without changing the clinical wording.
- Increased the gap above Previous Case/Next Case in the answer dialog from
  16px to 48px, scoped to the Cataract quiz feedback.
- Nine browser checks passed with installed Chrome at desktop, phone and tablet
  sizes, covering folder/simulator return, all eight quiz cases and the correct
  answer revealed after two wrong attempts. Bundled
  Playwright Chromium/WebKit executables are absent on this machine.

## Ears catalog — 4 November 2026

- Added the four-row Ears catalog, empty unnamed carousel cards, and the
  Workshops → PEC workshop → Primary Ear Care Workshop navigation path.
- Reused Eyes responsive styling and kept the existing workshop routes and
  lesson progress intact. Added catalog labels across the supported locales.
- Four focused browser checks passed in desktop Chrome and mobile Chrome,
  covering Dashboard entry, PEC workshop entry, Back, direct links, reload,
  card geometry, and carousel scrolling.

## Eye pad and shield revision — 30 October 2026

- Removed the complete hand-hygiene stage, narration and captions. Eight stages
  now start with equipment. Source audio is 119s and Full Animation is 128s;
  all nine existing voices are retimed without synthesising replacements.
- Rebuilt both 240p/720p videos from the updated scrolly. The twelve remaining
  cues, three title cards, narration menus and lesson routes remain aligned.
- Paper lifts before overlapping; the shadow ends at the lifted edge. Original
  tape artwork uses a wider-top/narrower-bottom projection, then returns to its
  original final pose. Completion controls follow motion and speech by 1.5s.
- Builders: `build-eye-pad-shield-scroll.cjs --scenes-only`,
  `localize-eye-pad-shield-narration.cjs`,
  `retime-eye-pad-shield-narration.cjs` and `build-eye-pad-shield-video.cjs`.
  Source cache is v119. Detailed checks are in the authoring record.

## VS Code Chrome launcher installation - 26 October 2026

- Confirmed the existing 0.0.8 source and VSIX already provide the
  `localhost:3000` status bar button, server startup and direct Google Chrome
  launching. Installed the packaged extension in local VS Code.
- TypeScript no-emit compilation and compiled JavaScript syntax checks passed.
  Reload an already-open VS Code window to activate the newly installed extension.
- Updated README, agent notes and active context to describe Chrome-specific
  behavior instead of the older default-browser implementation.

## Advanced Pupils scrolly — 24 October 2026

- Added **Pupils** immediately below **Pupils Advanced PDF** on Pupils, targeting
  `pupilsAdvancedScrollPage`. The original two-page PDF and PDF-compatible AI
  master supply nine 1169 x 1280 Lotties alongside six shared PEC scenes, with
  seven sections and 35 bilingual cues over 315 seconds. Source masks, proportions, labels and signal colours are
  preserved; pupils, signals, instrument movement and teaching marks animate.
- Uses the shared stage engine and narration clock, English/Korean recorded
  tracks, replay, forward-scroll gating, saved lesson progress, My Learning,
  structural Back and Core Pupils downloads with English language fallback.
- Source provenance, regeneration and validation are documented in
  [the Advanced authoring record](../public/narration/pupils-advanced/full-animation/README.md).
- Revised lighting to sequence device → retina → afferent signals and efferent
  arrival → pupil constriction. Flowchart signals sit behind text; radial and
  swinging arrows reveal tail-to-tip. The device keeps constant brightness while
  its pool and soft face illumination move. Near Response keeps the source bird
  visible and uses two faces with moving irises and delayed status symbols.
- Observation plus five Direct Light Response rects now reference the original PEC
  Lotties and reuse its 101-second English/Korean audio block. Proportional cover
  fills each source-art rect without stretching. Verification is recorded in the
  Advanced authoring record.

- Further Advanced revisions separate instant device/pool illumination from the
  upward shaft, remove duplicate sensory heads, restore full-art reflex wipes and
  shrink the lower flow cards with margin. Consensual circles precede fills/ticks;
  full soft pools move with faster devices. RAPD waits until affected-eye arrival.
  Near scenes preserve source margins, lift the hand before concurrent cues and
  use sharper faces. PEC/Advanced/Full Animation share the early complete fixation
  caption while speech keeps its original timing.
- Revision verification: 26 Jest checks and 16 distinct desktop/mobile browser
  checks passed, with corrected grouped-caption restore assertions rerun. SVG and
  Canvas views, 177 HTML accessibility checks, packaging budgets and 205 runtime
  file/hash comparisons passed. Packaging resumed after a Windows file lock.

## Pupils PEC scrolly-based Full Animation — 24 October 2026

- Added `pupilsPecFullAnimationVideoPage` below Pupils PEC scrolly on Pupils.
  It uses the shared Full Animation player, 240p/720p outputs, English/Korean
  speech and captions, saved progress/My Learning and Core Pupils downloads.
- Added Eye Pad / Shield-style silent section cards: Observation 0–3s and Direct
  Light Response 22–25s. Video is 108s; original scrolly remains 102s. Video-only
  audio, VTT, script and manifest live under `full-animation/video/`.
- `scripts/build-pupils-pec-video.cjs` rebuilds the MP4s and retimed audio/captions
  from original scene/audio assets. Reusable English instructions are in root
  README, agent.md and memory-bank/narration-and-subtitles.md.
- Verification: 77 focused asset/scroll/offline tests, desktop/mobile Chrome
  video tests and the accessibility audit (177 HTML files) pass. Rendered card
  screenshots match the reference; FFmpeg silence detection confirms both card
  intervals in both languages. The production build passes unchanged budgets
  (19,990,932-byte shell, 1,710,536,976-byte media). Physical iPhone audio/rendering
  was not established by the Chrome mobile-emulation checks.

## Lighthouse trace recovery — 19 October 2026

- Added bounded recovery for `NO_NAVSTART`, fresh browsers on trace recovery and
  Playwright disconnect before Lighthouse recording. Failed attempt details
  and available reports are retained under `quality-reports/lighthouse/`.
- Eight regression checks cover reported/thrown trace errors, awaited recovery, exhausted retries,
  other errors and missing reports. Valid low scores are never retried, and
  the existing three-run median thresholds are unchanged.
- Full Jest validation passed all 72 suites and 568 tests. Syntax checks,
  focused formatting and `git diff --check` passed.
- Six live Windows measurements completed without trace errors using CI's locked
  Chromium 143. Dashboard/Eyes performance medians were 79/78, below the unchanged
  threshold of 80; accessibility, best practices and SEO passed. These local
  measurements do not establish Linux CI performance.

## Production shell budget — 19 October 2026

- The Eye Pad / Shield additions pushed the raw shell above its 20 MB budget.
  The build now removes JSON formatting whitespace from deployed translation
  and video catalogues before calculating offline sizes and revisions.
  Source data and all distribution budget limits are preserved.
- Production build passed: shell 19,921,582 bytes, summed gzip 10,068,500 bytes
  and media 1,698,180,522 bytes. All 28 deployed catalogues retain their source
  data and matching manifest sizes and media hashes. The shell saves 98,672
  bytes and catalogue files save 1,500,997 bytes overall. All 63 focused Jest
  checks, type checking, focused lint and formatting passed.

## Eye Pad / Shield Full animation — 19 October 2026

- Added Full animation immediately below the scroll lesson, with a procedure
  deep link and shared Full Animation controls. Both pages now have the nine
  Front of Eye voice/caption languages and translated scrolly headings.
- Low quality is 240p and high is 720p. Lossless input and explicit video colour
  range match the scrolly within one RGB level in the measured background.
- Added Preparation, Make an eye pad and Make an eye shield cards. The video
  is 134s; separate narration/captions retain the scrolly's original 125s clock.
- Downloads select 240p/720p and the requested language for both audio clocks.
  Source service-worker cache is v95.

## VS Code localhost status bar shortcut - 19 October 2026

- Added a separate `localhost:3000` status bar item and contributed command to
  the launcher extension. If port 3000 is not responding, either status bar
  button starts `server.cjs` with VS Code's bundled Node runtime and waits for
  loopback readiness before opening the URL.
- The extension activates after startup; package 0.0.7 is available as a VSIX.
  Reload an already-open VS Code window after installing the extension.

## Paediatric compact cards and mixed MCQs - 9 October 2026

- How to perform live examination videos now end with (videos); Animation and
  PDF suffixes remain distinct. Objective and gallery cards fit content, and
  objective image frames use natural aspect ratios without white letterboxing.
- Disabled Otoscopy Animation has black title text and inline white Coming Soon,
  without a badge, on a darker grey background. Its lesson height is preserved.
  Tympanic membrane names are body text beneath step numbers, images to the right.
- Ear MCQs mix the image order and option order with mixed correct-answer letters.
  The exact arrangement persists with answers through reload; restart reshuffles
  and earned completion remains intact. Scoring uses stable source IDs. Existing
  saved answers and invalid-order recovery are covered. SW fallback is v93.
- Nine focused Jest checks and five source browser cases per engine passed in
  Chromium and iPhone WebKit, including compact cards, natural image ratios,
  gallery placement, mixed order, reload, scoring, review and restart. All ten
  final-build browser cases passed across Chromium and iPhone WebKit.
- Accessibility passed all 174 HTML files. Focused lint, formatting and diff
  checks passed. Production build passed: shell 19,999,512 bytes (20MB limit),
  compressed shell 10,068,923 bytes (12MB limit), media 1,685,271,231 bytes
  (2GB limit).

## Paediatric workshop layout refinement - 9 October 2026

- Moved the card to the start of Eyes Workshops and split its title into
  Paediatric Surgical / Eye & Ear. Workshop structure now uses unboxed bullets;
  animation and PDF lesson titles have the requested suffixes.
- Renamed the Intermediate cases row to Case Study and applied PEC's unlimited
  mode on paediatric entry, including revealed images and no intro/timer. Shared
  Ear/Medical/Case Study accents follow the caller's orange palette.
- Removed Front objective photos while preserving text panels. Remaining
  objectives use clinical image placement and Medical Students practice captions,
  with constrained paired images. Disabled Otoscopy Animation shows white
  “coming soon” beside its title while retaining normal row height.
- Ear MCQs now ask which option best describes the image and use the Fundal
  Reflex Quiz heading style. Answers, scoring, persistence and source labels are
  unchanged. Service-worker fallback is v92.
- Accessibility passed all 174 HTML files. Four focused Jest suites passed
  33 checks covering ear MCQs, offline selection, Medical Students and anterior
  cases. Twenty production browser cases passed in Chromium and iPhone WebKit:
  title/order, bullets, media labels, captions, equal disabled-row height,
  text-only Front objectives, PEC case mode, reload/return and normal-entry
  theme/mode isolation. Two additional final-bundle checks passed for orange
  diabetic quiz controls in both engines, for 22 production browser checks total.
- Final production build passed: shell 19,998,149 bytes (20MB limit), compressed
  shell 10,068,481 bytes (12MB limit), media 1,685,271,231 bytes (2GB limit).
  Focused new-module lint, formatting and diff checks passed. The existing nine
  Case Study lint findings match HEAD. Mobile objective tests explicitly wait
  for the originating folder to restore before opening the next lesson.

## Paediatric Surgical Eye & Ear workshop - 9 October 2026

- Added the carousel card, five folders, six source-derived scrolly lessons,
  one ear-image MCQ quiz, 23 shared lesson links and one disabled animation row. The source
  objectives and ear photographs are integrated with the existing folder,
  scrolly, navigation, progress, My Learning and offline download conventions.
- Reused the actual downloadable PDFs and Full Animation videos alongside
  examination scrolly pages; shared targets return to the new workshop folder,
  and existing Medical Students and Primary Ear Care controls yield to the
  active caller's flow. The existing embedded-return bridge remains available.
- Applied the user's revision: white/grey heart artwork, Intermediate orange,
  skill-name titles and scrolly → Full Animation → PDF → examination video order.
  Front training links only anterior cases and Intermediate Case Study; Fundal
  and Direct each expose the requested single test directly. Objective panels
  reuse labelled app images. The unavailable row has no status copy, zero
  progress and normal height. Shared Ear pages show one orange navigation pair.
  The MCQ quiz supports partial-answer reload, five-image scoring, review and
  restart; correct answers follow source slide 16.
- Fixed Videos-to-Videos sequencing with the existing `showVideosPageById` API;
  Intermediate cases synchronise the chat subpage after the existing card launch.
  Shared-page child-list changes reconcile the caller's navigation after late
  quiz/video rendering. Intermediate case refresh restores its existing launch.
  Recorded slide/image provenance, source-label limits, target mappings and
  import instructions in
  [the content audit](../docs/paediatric-workshop-content-audit.md).
- Focused Jest coverage: 68 checks passed across ear MCQs, paediatric offline selection,
  existing narration downloads and Medical Students. Accessibility audit passed
  all 174 HTML pages. Translation QA matches HEAD's existing counts (985 missing
  keys, 504 missing literal keys, no damaged strings or medical homonym violations).
  New source copy is English; this task does not supply translations for it.
- Production build passed: shell 19,988,719 bytes (20MB limit), compressed shell
  10,065,738 bytes (12MB limit), media 1,685,271,231 bytes (2GB limit).
- All 32 revised browser cases were validated in Chromium and iPhone WebKit
  across the production run and focused final-build checks. Thirty new cases
  passed the broad production run; the final media/quiz return checks passed in
  both engines after asynchronous navigation and folder-restore fixes. The
  desktop quiz check waits for the Fundal folder to restore before opening Direct.
  Eight existing PEC/Ear Care regressions passed: four against production and
  four against source, since the latter import development-only module APIs.
  Mobile media sequencing uses keyboard activation of the same Next controls;
  format order and shared scrolly returns are tested separately, while timed
  Lottie playback remains covered by its existing examination suite. Checks do
  not establish physical-device media/audio quality.
  Focused new-module/importer/browser-test lint passed; the ESM `.cjs` offline test
  was linted with its Babel/jsdom environment. Broader affected-file lint reports
  the pre-existing unused `getRowSectionText` in My Learning.

## Eye pad and shield Lottie lesson - 7 October 2026

- Added a scroll lesson below the existing make-eye-pad video in Eye Pad / Shield.
  Nine stages preserve reference scenes 01–12, beginning with the reused DO
  hand-washing scene, with one continuous final roll,
  tape and camera sequence. English-only AAC narration and VTT captions use the
  supplied instructions and the shared narration/frame clock.
- Applied the third motion revision: preserved original hand proportions and
  registered the cotton hand/thumb pairs, matched brown palm sizes, and used
  the split holdinghand top/bottom in stages 04/05/08 at a shared crop scale.
  Fold/tape share stage 04: stationary gauze stops at the fixed crease, the
  widening flap overlays it, and an extended right hand fades as one baked image.
  Production screenshots exposed canvas precomp opacity bleeding in WebKit;
  `foldinghand.webp` fixes it without altering the original hand artwork.
  Pad/circle cutting progressively removes only the visited quarter arc, then
  dissolves the remaining outline; tape uses the same masks. The current lower
  PNG joins at `[127, 205]`. Both scissors pieces have a four-degree swing to keep
  fingers joined. Cardboard cutting travels only a short distance left before
  turning 90 degrees and stops earlier upwards. Pencil motion travels left-to-right
  in front of the cup, then right-to-left behind it, with a wrist extension.
  It ends before the cup rotates 45 degrees offscreen.
  The complete circle is exposed, followed by a line wipe and then the 8cm label.
  Circle/slit share stage 08. The slit moves the upper blade once and is already
  visible when the blade starts returning.
  Removed the preparation cue; shield completion starts during camera rotation.
  The English track stays 125s (342,727 bytes), with unchanged 13 captions and
  cue intervals. Cache fallback is v89.
- Recorded the builder, artwork ownership, stage mapping, route-specific launch
  logic, progress keys and checks in
  [the authoring record](../docs/make-eye-pad-shield-scroll.md).
- Nine focused media-contract, My Learning and Front of Eye Jest checks passed,
  along with focused authoring/config/test ESLint, service-worker syntax and the
  173-page accessibility audit. The production build contains all 46 runtime
  files (3,042,885 bytes), including matching narration checksums. Browser checks
  cover all nine final frames and intermediate fold/fade, trim, pencil and slit
  renders, replay, completion, Back, captions, My Learning, downloads and existing
  procedure/Front of Eye regressions. Windows WebKit uses the existing mocked
  audio clock; Chromium uses actual AAC. Physical iPhone audio is not checked.
- The serial regression run passed all 18 case bodies; its web-server teardown
  stalled and was stopped after completion. After correcting the WebKit canvas
  fade, the final production lesson suite passed all 8 checks on desktop/WebKit
  with exit code 0 after stopping its owned test server. Final WebKit intermediate
  screenshots confirm that internal hand crops no longer show through.
- Build budgets passed: shell 19,833,985 bytes, compressed shell 10,003,734 bytes
  and media 1,681,264,001 bytes, all within their limits.

## Lottie examination scroll documentation - 7 October 2026

- Studied the DO and combined Fundal Videos pages, their source configs, shared
  stage engine, CSS, timing, language, progress, routing and download wiring.
- Added [the implementation guide](../docs/lottie-examination-scroll-pages.md)
  with file ownership, minimal shell/config examples, per-file options, exact
  section and stage styling, playback and cleanup, WebKit recovery, offline
  dependencies and checks for a future sibling lesson.
- Linked the guide from README, agent notes and the memory bank. Corrected older
  language notes to match the runtime and narration browser tests: manual voice
  choices also select guidance without changing app language.
- Scope: documentation only; runtime, lesson assets and cache revision unchanged.
  Verification passed: documentation formatting, guide links/source references
  and JSON metadata/referenced image existence for all 13 DO and 22 Fundal stages.
  The future implementation test matrix is not a claim of browser tests run.

## PEC procedure video proportions - 2 October 2026

- Standardized all 11 section 3 procedure players to Irrigate an eye's 16:9
  frame at both quality levels, also covering Eyes procedure-card launchers.
- Restored the lost anamorphic display aspect metadata in Visual Acuity,
  Assess Near Vision and Sight Loss Guidance (six MP4 exports) using stream
  copy, preserving footage and audio without re-encoding. Source masters
  declare 16:9 despite their 360x640 stored pixels.
- Bumped the source static cache fallback to v84 for the corrected assets.
- Validation: all 132 browser layout combinations passed across Chromium and
  WebKit, 390/820/1440px viewports and low/high quality; section 2 reuse clears
  the procedure layout. FFprobe confirms 16:9 for all six corrected exports.
- Decoded Visual Acuity frames and shared Eyes players were checked in
  Chromium. Final `npm run build`, syntax/format checks and `git diff --check`
  passed; all six packaged MP4s still declare 16:9.

## Documentation refresh - 2 October 2026

- Aligned README, agent notes and memory-bank context with commits through
  `3edec92f` (ReflexesAnim01), including `9100eb2d` (DownloadNMiniApp01).
- Documented primary eye/ear routes, shared progress and navigation, PEC reflex
  animations/worksheet/quiz, grouped multi-section downloads and pause/resume.
- Corrected current external-embed references to local mini-app content and
  linked the fleet integration evidence. Supplied agent files remain archived
  reference material. Historical dated records remain available.
- Corrected outdated memory-bank storage defaults and build-output orientation.
- This refresh changes documentation only. The integration report records
  prior app checks; no new browser, build or clinical acceptance is claimed.
- Validation: 25 added links/source references resolve across seven documents;
  the documentation diff passes `git diff --check`.

## Lesson progress ARIA labels - 25 September 2026

- Named 184 previously unnamed progress bars across five lesson HTML files by
  referencing each row's visible title, including repeated launchers. Existing
  named bars retain their labels.
- Extended the static accessibility audit to reject progress bars whose label
  reference is absent or empty. Bumped the static cache to v82 for the HTML.
- Validation: `npm run test:a11y` passed on 167 HTML files and `git diff --check`
  passed.

## Visual Acuity sentence wrapping - 24 September 2026

- User-requested exception: keep "Record the test distance ... Snellen fraction."
  and "Here, it is three metres." together in one paragraph.
- Every caption sentence starts a separate balanced paragraph, with the final
  two words kept together to avoid isolated sentence endings. Desktop captions
  may extend up to 48px on each side of the animation, within the content width.
- Full-caption height measurement uses the same formatting for viewport fitting.
  Narration, Full Animation captions and animation timing are unchanged.

## Visual Acuity requested scene adjustments - 23 September 2026

- Caption lines use balanced wrapping, with an explicit sentence break in the
  lighting explanation. Playback alignment reserves the full caption height and
  lifts only scenes whose captions would overflow the viewport.
- Caption fitting passed in Chromium and WebKit at 1158x920, 1024x768 and
  390x844, including replay of the accumulated Distance Vision explanation.
  The focused Jest run stalled before reporting results and was stopped.
- All 11 Chromium shared-guide regression cases passed, along with seven
  WebKit cases. The remaining broad WebKit cases were interrupted after host
  command responsiveness degraded; the two targeted caption-fitting cases passed.
- Verified caption bounds at desktop, tablet and phone widths and the earlier
  Low Vision hold in Chromium and WebKit. Near Vision's transition has no hold.
- Regenerated the final English narration cue and caption for both scroll and
  Full Animation: "If the vision improves, it means they need glasses".
- Full Animation low/high caption and audio synchronisation passed in Chromium.
  WebKit reached the player but timed out waiting for video data; Full Animation
  playback remains unverified there. Targeted lint and `git diff --check` passed.

## Full Animation video quality - 23 September 2026

- Connected all four existing Full Animation pages to separate 220p and 720p
  files through the shared low/high toggle and localisation catalogue.
- Moved the ten supplied delivery videos into `public/videos/FullAnim/`,
  verified their SHA-256 hashes after moving and removed the old videos.
- Validation: seven focused Jest suites passed (144 tests). FFprobe confirmed
  220px/720px heights and source duration differences of at most one frame.
- The isolated build passed and its offline manifest contains exactly ten
  replacement videos. The default build encountered an existing output-folder
  deletion error, so validation used `tmp-codex-build-fullanim-quality`.
- Front of Eye Chromium timeline playback passed; WebKit skipped because this
  host could not decode the MP4. `git diff --check` passed.
- Updated narration source metadata and existing test fixtures. Preserved
  narration, captions and playback holds. Bumped the static cache to v72.

## Documentation and ARIA refresh - 18 September 2026

- Aligned README and agent notes with the combined examination scroll guides,
  narration clock ownership, nine-language headings and WebKit test limits.
- Named the seven examination launcher progress bars in `videos.html` using
  unique references to their visible lesson titles, including repeated launchers.
- Bumped the static cache to v70 for the updated HTML.
- Validation: all 14 tests passed across the Front of Eye scroll, Fundal scroll
  narration and Interactive Learning topic suites. A DOM check confirmed seven
  unique, non-empty progress labels; `git diff --check` passed. Browser playback
  was not rechecked for this documentation and markup update.

## Examination scroll refinements - 17 September 2026

- Increased section-divider clearance to prevent completed-stage arrows from
  overlapping the following heading on desktop and mobile.
- Aligned DO Positioning scene three's green 10–15° display to the measured
  English phrase, and scene four's red-to-green return arrow to "follow … back".
- Restored BIO Preparation scene three's initial strap movement to approximately
  the original 30 fps, keeping its later alignment/thumb checkpoints unchanged.
- Connected all three guides' section headings to their existing nine-language
  Full Animation title translations and narration-language selection.
- Bumped the static cache to v69.
- Validation: production build and translation QA passed; all 14 related Jest
  tests passed. All 12 Chromium/WebKit checks passed, covering 37 stages,
  scene landmarks, completion controls, section-arrow clearance, all nine title
  languages, persisted selection and Auto. WebKit uses the mocked narration
  clock described below; the rendered DO landmarks were visually inspected.

## Examination scroll synchronization - 17 September 2026

- Added narration-clock timelines for all 37 Front of Eye, DO and BIO stages.
- Matched captions to the corresponding Full Animation script cues and languages.
- Hold scenes while speech continues; buffering cannot prematurely expose
  Replay/Next or release forward scrolling. Muting retains timeline progress.
- Prime the reusable audio element on lesson launch for default narration;
  the first sound-button click mutes, including after blocked autoplay.
- Included the missing DO branch-back-to-disc sequence through frame 645.
- Preserved the WebKit renderer overrides and exact pause/final snapshots.
- Windows Playwright WebKit cannot decode AAC or PCM on this host. Its narration
  clock is mocked in UI tests; Chromium tests use real delivery audio. Physical
  iPhone/Safari audio policy still needs device verification.
- Bumped the static cache to v68.
- Validation: production build, translation QA and three Jest suites (14 tests)
  passed. All 37 scenes passed cue/clock/completion checks in Chromium and
  WebKit (mocked narration on the latter); production WebKit also passed the
  complete BIO sequence and the Front of Eye mute/resume check. Front of Eye
  replay, language, progress restoration and exits passed in both browsers.
  Production mute/resume passed in Chromium and WebKit; the existing desktop
  Fundal forward-scroll lock passed (its wheel-only test skips iPhone).

## Front of Eye scroll examination - 17 September 2026

- Added the Front of Eye Examination scrollytelling row above Full Animation.
- Added eleven animations in four numbered sections using the supplied assets.
- Reused the Fundal layout, stage autoplay, replay, input locks and WebKit recovery.
- Connected nine narration tracks and translated guidance from the existing
  Front of Eye script, with persistent audio preferences and route cleanup.
- Added generic lesson progress, completed-route restore and Back/My Learning
  routing. Static cache version is `arclight-static-v67`.
- Added desktop and iPhone WebKit coverage for all stages, final frame content,
  translated guidance, narration controls, replay, progress restore and exit.
- Validation: production build and translation QA passed. Three Jest suites
  passed (12 tests). Browser checks passed 13 tests with one desktop-only wheel
  test skipped on iPhone; two additional production-build smoke tests passed.
  All eleven desktop and iPhone final-frame screenshots were checked. The build
  manifest includes the animations, guidance script and bundled route config.

## Silent title captions - 15 September 2026

- Added 88 translated title captions across the eight non-English tracks for
  Front of Eye (four titles), Direct Ophthalmoscopy (four) and BIO (three).
- Title cues use video time and take priority while the matching card is visible,
  independently of narration lead. Speech captions retain their narration clock.
- `--captions-only` rebuilds VTT without TTS, audio or manifest changes.
  The original 27 audio files and all three English captions are preserved.
- Static cache version: `arclight-static-v65`.
- Validation: six focused suites passed (171 tests), followed by all 64 player
  tests after adding narration-Off and English-switch coverage. SHA-256 checks
  confirmed all 27 M4A files, three English VTT files and three manifests were
  unchanged. Generator checks found 88 title captions and zero title speech cues.
- The production build passed in `tmp-codex-build-title-captions` after a Windows
  lock prevented cleaning the old output. All 24 translated VTT files and their
  sizes match the built offline manifest. Windows access errors prevented a
  complete copy into `dist`; the verified complete build remains in the new
  output folder. Translation QA and formatting checks passed.

## BIO and Front of Eye language parity - 15 September 2026

- Added Spanish, Korean, Nepali, French, Luganda, Hausa, Yoruba and Igbo
  narration and captions to both lessons. Direct Ophthalmoscopy already had
  all eight additions and remains covered by regression checks.
- Kept the English cues, media sources and existing hold timings. The maintained
  translation source is `scripts/full-animation-translations.json`.
- Connected language menus and offline delivery through the shared catalogue.
  Static cache version: `arclight-static-v64`.
- Synthetic speech and translated clinical wording still require native review.
- Validation: nine focused Jest suites passed (180 tests). All 320 new speech
  cues match the current text and voice fingerprints. The 16 new M4A tracks
  match their lesson durations within 0.25 seconds, stay below 2 MB and use
  no cue speed adjustment above 1.08. Original English media and cue timing
  were checked against Git and are unchanged.
- After the final Luganda terminology correction, all 121 tests in the three
  affected delivery/player/offline suites passed again. The production build
  passed and its offline manifest includes all 32 added media files with the
  correct sizes. Translation QA and formatting checks passed.

## Narration documentation update - 15 September 2026

- Recorded the five examination pages' complete production and maintenance
  workflow in [narration-and-subtitles.md](./narration-and-subtitles.md), with
  matching README and `agent.md` sections.
- Confirmed nine audio/caption languages for Fundal Reflex and Direct
  Ophthalmoscopy, English-only BIO and Front of Eye and nine-language audio
  reuse across 22 Fundal scroll stages.
- Replaced current Front of Eye notes about three runtime holds with its
  ten encoded holds on `New_FrontofEyeFullAnim_timed.mp4`.
- Recorded cue formats, voice settings, translation helpers, rebuild commands,
  timing limits, offline fallback and the outstanding native clinical review.
  This documentation update did not change runtime code or delivery media.
- Validation: seven focused Jest suites passed with 102 tests. Separate
  read-only checks confirmed 20 audio manifests, caption counts and 55 local
  documentation links. Formatting and diff whitespace checks passed.

## What Works

- Core application structure: the main `index.html` and module directories are in place, supporting a comprehensive PWA.
- Advanced navigation: a unified dashboard, language/install page, onboarding, professional interest pages, and detailed module pages for Eyes and Ears are functional.
- PWA setup: `manifest.json` and `sw.js` are present, with service worker registration and an update prompt mechanism implemented in the client.
- Content organization: images and videos are organized in dedicated directories and dynamically loaded.
- Module-specific content: each module (for example Anterior Segment Quiz, Cataract, Mires, Morph, Squint) has its own HTML, CSS, and JavaScript files where appropriate.
- VS Code launch configuration: a `launch.json` file exists to run the application locally for debugging.
- "My Learning" (Liked) page: features a masonry layout, search functionality, and persistent "like" state for modules.
- Atoms Card with dynamic TOC: the "Atoms Card" section includes a dynamic table of contents for both Eyes and Ears, with image display and zoom capabilities.
- Quiz system: implemented for "Direct Ophthalmoscopy" and "Anterior Segment Quiz" modules, providing interactive learning and feedback.
- Video players with interactive toolbars: various learning modules feature video players with time-based event handling and interactive toolbars.
- Full-animation local videos: Fundal Reflex, Direct Ophthalmoscopy, BIO and Front of Eye use the shared dedicated player and have nine narration/caption languages. BIO has two runtime holds. Front of Eye uses `New_FrontofEyeFullAnim_timed.mp4` with ten encoded holds. All four have local MP4 source mappings, M4A narration and WebVTT captions. See [the production record](./narration-and-subtitles.md).
- Interactive Learning hybrid embeds: the Videos route now supports both local interactive mini-apps (`public/subapp/*`) and external iframe-based modules (`Fundal Reflex`, `Trauma`, `Amsler`) within the same wrapper flow.
- Interactive Learning eye-examination Connect game: the Primary launcher opens a local 7x7 path puzzle with six image checkpoints in the required History -> VA -> Front of eye -> Pupils -> Fundal reflex -> DO order, all-cell completion validation, a first-play visual tutorial, pointer/touch and keyboard controls, and shared progress/completion ticks.
- Diabetic Retinopathy workshop: the Eyes route now launches a foldered workshop with scroll lessons, video lessons, progress rows, protocol pages, structural Previous/Next controls, and demo quizzes.
- Medical Students workshop curriculum: the route now exposes four nested Introduction groups plus standalone History Taking, with deck-derived orange scrolly lessons, source clinical images, CSS teaching diagrams, exact Childhood Normal Visual Development copy plus the slide 39 card, and Previous/Next navigation that hands off safely to shared video pages. The first nested folder is `Getting Started`; Timetable and Content is merged into the end of Overview, and Visual Acuity now sequences PDF -> shared `vaWhoPage` video -> Practice inside the Medical Students return flow. The Blindness inverse-care source remains whole on desktop, becomes ordered graph/map crops on mobile, and gates its two external links behind a confirmation dialog; Visual System box 04 uses `visualfieldloss.mp4`. Nested folders dim siblings, retain the original mobile width/indent/gap hierarchy, and wrap long labels inside their text area. Training adds Pupil App Practice/Test with Medical Students-owned RAPD navigation, no menu icon, a pickup hint above controls/below dialogs, pointer-stable initial Arclight pickup, and reduced direct response/hippus for severe left and right RAPD; Fundal Reflex App -> `fundalReflexSimulatorPage`, Disc App Back of the Eye -> `morphSimulatorPage`, Swollen Discs -> `swollenDiscsInteractivePage`, and the centered Anterior Segment reference image. The clickable Test folder now contains text-only Visual Acuity, Pupils, and Fundal Reflex MCQs with shared scoring, restart, lesson progress, PowerPoint Notes-based explanations, and score-dependent `Review` / `See why` review labels. Route transitions clear stale interactive-subapp state so the Eyes back button remains available after returning.
- The 4 September media update used `arclight-static-v52`. The checked-in service worker is at `arclight-static-v63` on 15 September 2026; documentation work did not change that version.
- Diabetic/Videos split: diabetic video pages and diabetic demo quizzes now live under `public/html/videos.html`, while the diabetic workshop route owns the folder launcher, scroll lessons, and protocol pages.
- Diabetic workshop progress/navigation: progress bars update through `public/js/diabeticWorkshopProgress.js`, while `public/js/diabeticWorkshopNextFlow.js` controls cross-route sequencing and folder restore behavior.
- Diabetic DO scrollytelling: the Direct Ophthalmoscopy folder now launches `Observation and Fundal Reflex`, `Positioning and Flight Path`, and `How to Examine` as Fundal-style Lottie stage-autoplay pages using assets under `public/scrolly/coreexam/ophths/DO/`.
- Diabetic BIO scrollytelling: the Binocular Indirect Ophthalmoscopy folder now launches `Preparation`, `Fundoscopy Sitting`, and `Fundoscopy with Indentation` as Fundal-style Lottie stage-autoplay pages using assets under `public/scrolly/coreexam/ophths/BIO/`.
- Diabetic scrollytelling pause/iOS hardening: pause-before-frame playback holds the requested frame, accumulated captions survive completion, heavy BIO routes can use iOS renderer/warmup overrides, fragile WebKit pause/final holds can use exact static snapshots, and final scrollytelling pages can expose ordinary `< Previous` / `Next >` controls.
- Diabetic demo quizzes: Videos-route demo quiz pages include matching history to image, findings grouping, connect, retinal-structure tapping, and review-video quiz flows initialized by `public/js/diabeticRetinopathyWorkshop.js`.
- Diabetic protocol media: NCD/protocol visual assets and low-resolution workshop videos are present under `public/images/learning/Diabetic/Diabetes/NCD/` and `public/videos/Workshop/Diabetic/`.
- Childhood Fundal Reflex scrollytelling: `childhoodFundal*` routes share the Lottie stage-autoplay engine in `public/js/childhoodFundalPreparation.js`, with route shells in `public/html/childhoodFundal*.html`, route wiring in `config.js`/`main.js`, and shared layout/control styling in `public/style/pages.css`.
- Combined Fundal Reflex examination narration: `fundalReflexExaminationScrollPage` reuses all nine full-animation tracks through 22 stage intervals. It has language and on/off controls in the Eyes topbar. Short stage guidance uses the dictionary for the resolved narration language without changing app language. Replay and route cleanup manage the shared audio element.
- Fundal route sequence/navigation: `FUNDAL_PAGE_ROUTE_SEQUENCE` controls the Preparation -> Examination -> Newborn Eyes Open/Closed -> Unclear Findings -> Possible Finding -> After Examination flow, including down-arrow/page-next behavior and boundary navigation.
- Offline content management: a modal uses a build-generated/cached manifest to select assets; sensitive, API, report, health, failed, and `no-store` responses are excluded from service-worker caches.
- Server-backed offline downloads: `GET /api/app/offline-assets` provides a static asset manifest with byte sizes, and `languageinstall.js`/`menu.js` use it for full/select/app-only downloads, low/high MP4 filtering, estimates, progress, and Downloaded Contents summaries.
- Offline media playback: the service worker can cache selected assets on demand, satisfy cached MP4 range requests from complete cached MP4s, fall back between cached `_220p` and `_720p` variants, and keep Childhood Eye Screening HLS assets usable offline after download.
- App video subtitles: localized caption tracks are driven by `public/js/videoSubtitles.js`, `public/video-localization/app-video-subtitles.json`, the Childhood Eye Screening subtitle catalog, and VTT subtitle folders under `public/video-subtitles/`.
- Lao localization: `lo` is supported across the main locale dictionary, language/install flow, Medical Students workshop, shared mini-app strings, Fundal Reflex, dynamic notices/quiz feedback/settings/My Learning/case-study copy, accessible labels, and supported app/Childhood video subtitle VTT/HLS assets.
- Lao translation hardening: literal translation now cleans a targeted set of embedded English clinical terms, newly inserted My Learning metadata preserves i18n keys, settings uses localized in-app confirmation dialogs, and translation completeness/terminology tests cover the expanded Lao key set.
- Case/navigation refinement: intermediate case studies provide history-backed Previous/Next controls without counting a case twice, primary flashcards accept desktop mouse/pen swipes as well as touch, and shared Visual Acuity video pages remember their actual launcher for contextual Back navigation.
- General application refinement: ongoing improvements and content integration across various modules, including updates to video playback, navigation, onboarding, and PWA features.
- Menu search refactor: menu search functionality aligns with dashboard compact search patterns, including HTML structure and CSS for consistent styling and behavior.
- Shared lesson progress/completion ticks: `public/js/lessonProgress.js` and `public/js/lessonCompletionTick.js` centralize progress reads/writes, row updates, completion ticks, and the `arclight:lesson-progress-changed` event across videos, workshops, case studies, and My Learning.
- Case-study chat and flashcards: `casestudy.html` hosts primary/intermediate/advanced case-study entries, with primary chat/flashcards in `casestudy_primary.js`, intermediate chat in `casestudy.js`, and glaucoma history-taking in `glaucomaHistoryCaseStudy.js`.
- iPad/tablet responsive fixes: route-specific responsive overrides in `public/style/responsive.css` now cover dashboard/menu/onboarding/My Learning, Videos pages, case-study chat, workshops, and subapp layouts.
- Testing setup: Jest for unit, UI, and API testing, with Git hooks available for automated checks.
- Static accessibility audit: `scripts/test-a11y.mjs` checks media, button and progress-bar accessible names and passes on `167` HTML files as of 25 September 2026.
- Translation audit baseline: `scripts/check-translations.cjs` audits used i18n keys, damaged UTF-8 strings, fallback-English carry-overs, medical homonym guidance, and subtitle homonym coverage; the current baseline is clean.
- CI/CD pipeline: GitHub Actions CI/CD pipeline at `.github/workflows/ci-cd.yml` runs formatting checks, build, runtime security audit, accessibility checks, Jest, and artifact upload.
- Security enhancements: reports Basic Auth, bounded attempt limiting, admin IP allowlisting, strict secrets/proxy validation, signed-cookie telemetry identity, exact-origin checks, route limits, data minimization, and retention pruning are in place.
- Location privacy: PostgreSQL intentionally keeps only raw IP, resolved country name, and timestamp; dashboard/NDJSON IPs remain masked, and GPS never reaches Arclight.
- Supply-chain/runtime hardening: pinned browser libraries are self-hosted, moderate runtime audits gate CI, and the production image runs as the unprivileged `node` user.
- Runtime storage selection: storage uses Postgres when configured, uses NDJSON fallback only for non-production or explicit encrypted production fallback, and can be forced off with `DISABLE_DB_STORAGE=1`.
- Playwright E2E isolation: the configured web server starts with `DISABLE_DB_STORAGE=1`.
- Windows-safe build cleanup: `scripts/build.cjs` renames old build output directories to `.build-cleanup-*`, recreates the target output directory, and writes `version.json` metadata during builds.
- Module system fix: resolved ES module / CommonJS conflict by renaming `server.js` to `server.cjs` and updating related `require` paths and `package.json` scripts.
- CI/Jest ESM interop fix: Jest `moduleNameMapper` maps ESM browser modules to CJS mocks for CJS tests.
- Documentation refresh: updated README files across `README.md`, `.github/`, `reports/`, `security/`, `securitytest/`, `tests/`, and `vscode-alanui-launcher/`.
- Husky hooks enabled: `prepare` runs `husky`, Git hooksPath is `.husky/_`, and `pre-commit` runs `lint-staged`.

## Security Updates (2026-06-29 to 2026-07-10)

Source of truth: `security01`, `security02`, and `security03` on `main`. These security changes landed on `2026-07-07`.

| Item                     | Before                                                                     | After                                                                                    | How                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Report data in the repo  | Telemetry/user files were tracked in Git.                                  | Report data files are no longer tracked.                                                 | Removed `reports/data/telemetry.ndjson`, `telemetry.sql`, and `users.json` from Git, then ignored generated report data.                    |
| Production file storage  | Production could fall back to local NDJSON files when no database was set. | Production uses no-op storage unless file storage is explicitly enabled.                 | Updated storage selection so Postgres is preferred, and NDJSON needs `ENABLE_NDJSON_STORAGE=true`.                                          |
| Telemetry encryption     | Missing encryption secret could allow unsafe local telemetry writes.       | NDJSON telemetry writes require `ENCRYPTION_SECRET`.                                     | Changed encryption helper to throw instead of writing plaintext.                                                                            |
| Telemetry access         | Production telemetry could be too open if no host allowlist was set.       | Production telemetry is disabled until allowed hosts and a server secret are configured. | Tightened telemetry host policy and token-secret checks.                                                                                    |
| Unsafe production config | Weak or missing production settings could be missed until runtime.         | Unsafe production settings stop server startup.                                          | Added runtime config validation for placeholder secrets, NDJSON without encryption, disabled remote DB TLS, and telemetry without a secret. |
| Location telemetry       | Detailed geo and client-controlled identity could reach storage.           | Postgres retains raw IP/country/timestamp only and uses a server-owned identity.         | Stripped location/identity inputs, kept GPS local, and made country lookup opt-in.                                                          |
| Data retention           | Telemetry could remain indefinitely.                                       | Telemetry defaults to 90 days, audit logs to 365 days.                                   | Added retention pruning for Postgres and NDJSON storage.                                                                                    |
| Admin password check     | Dashboard password used a normal string comparison.                        | Dashboard password uses safer timing-resistant comparison.                               | Switched Basic Auth password matching to `crypto.timingSafeEqual`.                                                                          |
| Dependency risk          | Unused or vulnerable packages remained installed.                          | Full `npm audit` reports 0 vulnerabilities.                                              | Removed unused vulnerable packages and outdated dev tools; updated runtime dependencies.                                                    |
| CI security check        | Runtime audits and image privilege were less strict.                       | CI blocks moderate runtime issues and root runtime images.                               | Uses `npm audit --omit=dev --audit-level=moderate` and asserts a non-root UID.                                                              |
| Test coverage            | New security rules were not all covered.                                   | Security behavior is covered by focused tests.                                           | Added tests for encryption, storage selection, runtime config, privacy, and telemetry policy.                                               |

## What's Left to Build

- Security operations: rotate Railway/GitHub secrets outside the repo, keep `TRUST_PROXY=1` for the current Railway topology, explicitly enable country lookup when wanted, and require collaborators to re-clone after the authorized history rewrite.
- Full content population: ensure all educational modules are fully populated with comprehensive content (text, images, videos, quizzes).
- Interactive elements: continue refining quizzes, case studies, and interactive tools for a more engaging user experience.
- Robust error handling: improve client-side error handling for a smoother user experience across features.
- Accessibility features: enhance ARIA attributes, keyboard navigation, and general accessibility across the application.
- Translation and subtitle maintenance: keep new user-facing HTML/JS copy, accessible label attributes, locale JSON, subtitle catalogs, and VTT files synchronized so the clean `npm run check-translations` baseline stays clean.
- Offline download maintenance: keep asset paths, offline catalog matching, low/high video filtering, HLS/subtitle cache inclusion, service-worker cache behavior, and Downloaded Contents summaries aligned when adding media. For full-animation MP4 lessons, keep `public/videos/FullAnim/` file names and `VIDEO_PAGE_SOURCES` entries aligned with launcher rows and tests.
- Progress/row maintenance: use the shared lesson progress and completion tick helpers for new rows instead of adding route-specific progress storage.
- Case-study maintenance: keep `data-target` values, page IDs, progress targets, My Learning mappings, and `casechat-*` styles synchronized when adding or moving case-study content.
- Fundal scrollytelling maintenance: preserve the FR06 playback/settle baseline and keep route shells, route maps, shared engine config, workshop mappings, and CSS synchronized when adding or changing `childhoodFundal*` pages. For iOS/WebKit white-frame glitches at pause/final holds, use exact static snapshot recovery before changing segment ranges or adding runtime previous-frame fallbacks.
- Testing: continue to expand automated tests for new features, edge cases, error handling, and PWA behaviors.
- Performance optimization: further optimize media loading and overall application performance.

## Current Status

The project is a feature-rich PWA with a strong emphasis on interactive learning and offline capabilities. The Express server (`server.cjs`) supports local/prod hosting, telemetry/report APIs, password-protected reports pages, and the offline asset manifest endpoint. Runtime storage uses Postgres when configured, non-production NDJSON fallback when appropriate, and no-op storage in production unless encrypted NDJSON fallback is explicitly enabled. Jest, Playwright, accessibility checks, translation QA, and security audit checks are in place. The Interactive Learning page mixes local mini-apps, external embedded tools, Videos-route diabetic demo quizzes, full-animation local MP4 lessons, localized videos/subtitles, case-study chat flows, and workshop-linked progress rows. The Eyes route includes both a substantial Diabetic Retinopathy workshop flow whose video/demo content crosses into the Videos route and a Childhood Fundal Reflex scrollytelling sequence powered by a shared Lottie stage-autoplay engine.

## Known Issues

- The application might not immediately show the latest version due to browser caching of the service worker.
- Some placeholder content still exists and needs to be replaced with actual educational material.
- Some security modules under `security/` are placeholders pending re-enablement as middleware.
- External interactive embeds depend on remote site uptime and iframe permissions, and they are not as controllable or offline-cacheable as local `public/subapp/*` content.
- Translation QA is clean as of `2026-08-28`, but new copy can regress it if locale keys, mini-app dictionaries, VTT files, generated HLS subtitles, or subtitle catalogs are not updated with the feature change.
- Offline video behavior depends on complete cached MP4s for service-worker range responses; if only online or partial media is available, playback falls back to the network.
- Full-animation video rows depend on synchronized target IDs across `childhoodEyeScreeningWorkshop.html`, `diabeticRetinopathyWorkshop.html`, `videos.html`, `videos.js`, and topic-target tests.
- Diabetic workshop behavior depends on IDs being synchronized across `diabeticRetinopathyWorkshop.html`, `videos.html`, `videos.js`, `diabeticWorkshopNextFlow.js`, and progress storage keys.
- Case-study progress depends on IDs being synchronized across `casestudy.html`, `casestudy.js`, `casestudy_primary.js`, `glaucomaHistoryCaseStudy.js`, My Learning mappings, and shared progress keys.
- Tablet/iPad CSS is now substantial and route-specific; a fix for one viewport can still disturb phone or desktop layouts if selectors are too broad.
- Fundal scrollytelling behavior depends on `childhoodFundal*` route shells, `config.js`, `main.js`, `childhoodFundalPreparation.js`, Childhood Workshop mappings, Lottie data files, and `.childhood-fundal-scroll-page` CSS staying synchronized.
- Fundal Lottie settle/playback has a history of blank-frame regressions; FR06 is the canonical stable baseline and shared-engine changes should be checked with the Fundal regression suite and manual desktop/mobile passes.
- Diabetic Fundal-style routes need iOS/WebKit checks after renderer, pause, or cache changes because Safari can expose different Lottie timing/direction and memory behavior than desktop Chromium. If WebKit flashes white at a correct pause/final frame, generate and configure an exact static snapshot for that frame rather than falling back to the previous live frame.
- `.build-cleanup-*` folders can remain after builds on Windows if old output files were locked; they are ignored and can be removed once no build is running.
- Reports telemetry will appear empty when `DISABLE_DB_STORAGE=1` is set, when production has no Postgres or explicit encrypted NDJSON fallback, or when the selected runtime store has no collected profile/refresh rows.
- Startup intentionally fails for missing, weak, placeholder, or reused dashboard/telemetry secrets, invalid proxy trust, unsafe production NDJSON/TLS settings, or an unusable telemetry host policy.

## Evolution of Project Decisions

- The decision to use a PWA-first approach was made early and has been consistently reinforced, leading to advanced offline features.
- The modular design has proven effective for integrating diverse and expanding educational content.
- The repo maintains a pragmatic mix of ESM and CJS where needed (server/tests), with Jest mappings/mocks used to keep tests stable.
- Interactive Learning continues to use the shared Videos-route subpage pattern, even when the underlying content is hosted externally, to avoid introducing a second navigation model.
- Workshop flows now use stable row/page identifiers plus session storage to preserve progress, folder state, and cross-route sequencing without introducing a separate router.
- Lesson rows now share progress storage/event/tick helpers so completion UI stays consistent across Videos, workshops, case studies, and My Learning.
- Added view/download routes and lesson rows for the Visual Acuity, Pupils PEC, Pupils Advanced, and Front of Eye Core Examination PDFs, including Fundal-style rendered-image viewing, section-specific back navigation, My Learning, and offline-catalog wiring.
- Fixed structural Back history replacement so `lesson -> PDF -> lesson -> Eyes` cannot loop back into the PDF.
- Offline install/download behavior now favors a generated server manifest plus client-side selection/filtering over static all-content lists.
- Local video localization now favors JSON subtitle catalogs and VTT assets that the runtime attaches to matching video sources.
- Full-animation MP4 lessons are treated as local Videos-route video pages rather than scrollytelling routes; low/high source mapping and launcher progress rows are the synchronization contract.
- Diabetic workshop pages can be split across route fragments when it keeps large video/demo content in the Videos route, but the shared IDs and progress events are the contract.
- Childhood Fundal scrollytelling pages keep minimal HTML shells and let the shared JS engine own stage DOM creation, replay controls, down-arrow/page-next behavior, scroll locking, and settle-frame logic.
- FR06 remains the user-approved baseline for Fundal route playback/settle behavior.
- iOS/WebKit Fundal white-frame recovery should prefer exact static snapshots configured through route-level snapshot maps, with WebKit iPhone E2E coverage for held frame, snapshot URL, overlay visibility, and non-white pixels.
- Build output cleaning favors preserving build continuity on Windows over deleting locked folders synchronously; stale renamed cleanup folders are treated as disposable artifacts.

### 18 September 2026 — Product audit implementation

Added generated shell/pack manifests, split deployment outputs, download resume
and revision checks, RTL direction/layout, browser quality matrix and Lighthouse
and incremental type gates. Kept existing corrected Spanish/Korean timed copy,
synchronized broad cues and regenerated their audio. Release approval remains
pending a real bilingual clinician; automated semantic checks do not approve it.
See README Product quality gates for commands, artifact deployment and limits.

Validation: 448 Jest tests, all 43 quality-matrix cases and 18 examination
journeys passed including targeted final rechecks. The existing Fundal browser
suite passed 20 tests with six browser-specific skips. Lighthouse median gates
passed for dashboard and Eyes. Complete shell: 19,174,231 bytes, summed gzip
9,845,022 bytes. Detailed evidence and limitations are recorded in
`docs/product-quality-2026-09-18.md`; human clinical approval remains pending.

- Added Visual Acuity Full Animation below Visual Acuity PDF, with low/high local sources and a dedicated video page. Generated 24 English narration/caption cues using en-GB-SoniaNeural, then applied the user’s timing/copy revisions including N12 and eye-specific chart instructions. Nine encoded holds preserve full speech at normal speed and keep subsequent scenes aligned on a 222.93-second delivery clock. Source script, delivery audio, WebVTT and manifest live in `public/narration/visual-acuity/full-animation/`. The practice graphic holds on the supplied reference scene from 13.0 to 18.6 seconds; later cue times are unchanged.

### Visual Acuity scroll lesson — 23 September 2026

Added `visualAcuityExaminationScrollPage` above Full Animation in Visual Acuity. The shared Fundal stage engine renders 15 numbered Lotties in five sections (4/3/3/1/4); Low Vision uses its root `data.json`. Existing English Full Animation audio/cues drive text and playback; Auto falls back to English. Shared responsive/iOS rendering, replay, forward scroll gating, completion restore, lesson progress, structural Back and core offline assets are included. Source assets remain under `public/scrolly/coreexam/visualacuity/`.

Validation: 26 focused Playwright cases passed across Chromium desktop and iPhone WebKit (new Visual Acuity playback/sync/responsive checks plus existing Front of Eye/DO/BIO and heading regressions); 10 shared narration/revisit Jest tests passed. Production build and asset manifest succeeded. WebKit uses the existing mocked audio clock on this Windows host; physical iOS audio is not established by these tests. New-file lint is clean; shared-file lint findings match the pre-change baseline.

Visual Acuity review adjustments: caption blocks are constrained to the animation width on this scroll page only. The Low Vision hold uses local frame 151, before the woman/chart crossfade begins at 152. Near Vision stage 3 no longer holds at frame 170. Cue va-24 now reads "If the vision improves, it means they need glasses" in the shared script, scroll fallback copy, English VTT and regenerated English narration; audio duration and all cue times remain unchanged.

- 24 September 2026: Restored “If fingers cannot be counted,” and “If movement cannot be seen,” in the shared English Full Animation script, narration and captions and in the Visual Acuity scroll fallback text. Cue boundaries and the 222.93-second video timeline are unchanged.

### Offline follow-up — realdownload04

Adjusted the offline notice colour and shortened/repositioned quality guidance. Replaced default same-window PDF export with a closable save dialog, file-share support and a separate download fallback. Added cancellation, failed/pending request, download-context and real-worker offline PDF regression coverage.

### Local-only Pupils Advanced preview — 29 October 2026

Separated pupilsAdvancedScrollPage from published HTML, bundles and offline manifests. Kept the lesson and all dedicated files locally while removing Git tracking. Verified local rendering, production asset rejection and preserved Advanced PDF access. Publication requires a deliberate policy change and restoring the ignored files to Git.

### Cataract scrolly artwork revision — 8 November 2026

Cataract now uses complete History Taking actors, speaker-specific bubbles and a speaking-arm gesture; teaching glyphs share a 110-unit size. Examination method scenes reuse the linked detailed scrolly compositions. Visual Acuity has sequential distance/pinhole/near scenes and revised bilingual narration. Authoring and verification details: `docs/cataract-scroll.md`.
