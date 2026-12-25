# Arclight App

To build an illustrated lesson below an existing real-life procedure video,
follow the [video-to-scrolly authoring guide](./docs/real-life-video-to-scrolly.md).

The desktop dashboard opens the introduction through **Take a quick tour**.

Arclight is a media-rich, offline-capable (PWA) educational web application for clinical learning (ophthalmology + otoscopy).

The app is primarily static (served from `public/` in dev, and `dist/` plus `dist-media/` in production builds). A lightweight Express server (`server.cjs`) handles:

- local development serving (with/without watch)
- serving static assets in production
- a small set of app + telemetry APIs
- collecting an offline asset manifest for install/download flows
- protecting and serving the reports/admin pages

## Contents

The Cataract quiz follows each newly revealed history bubble on mobile screens
up to 767px.

Interactive Learning → Cataract includes Facilitators Material (the simulator)
and an eight-case quiz. Cases are shuffled on first entry and restart; the
90-second timer, two attempts, progress, review and previous/next navigation
remain attached to each case. The quiz presents third-person histories and
paired right/left fundal-reflex and back-of-eye findings using existing teaching
assets. White reflexes and obscured retinal views are illustrative overlays.
The retinal-detachment example uses an edited fundus photograph, with its
synthetic provenance and full Imagegen prompt in
`public/images/quiz/cataract/sources.json`.
Answer feedback uses bold answer and next-step rows with selective red urgency
and referral terms. Case navigation sits 48px below the answer explanation.
The current detachment edit follows the supplied reference
photograph's tear and folded retinal surface.
Three illustrated steps introduce the quiz. Eye labels sit above each image;
left-eye retinal references are mirrored to preserve disc/macula laterality.
Submit Answer is enabled from the start and remains below the final history
position, with space reserved as each line is revealed.
Retinal clarity is modelled separately from retinal disease; see the
[eight-case clinical consistency review](./docs/cataract-case-quiz-clinical-review.md)
for evidence, source-image corrections and the urgent proliferative-retinopathy
teaching update.

Dashboard's Ears card opens the Ears catalog (`#/ears`), which shares the Eyes
catalog layout. Its four rows are Exam: Extent Ear & Otoscopy, Hearing Assessment,
Primary Ear Care Procedures, and Workshops. The supplied Ears archive populates
15 topic pages and 51 learning entries, including in-app PDF reading, source
diagram panels, low/high otoscopy videos and teaching resources. Workshops keeps
PEC workshop connected to `primaryEarCareWorkshop`. The
[Ears source map](./docs/ears-content-source-map.md) records curriculum order,
original materials, complete procedure page ranges and regeneration commands.
Ears topic lists follow the Eyes lesson layout: compact rows, inline video
durations, grey Start links and two grey dots between learning levels.
Internal guides reuse the Eyes Medical Students scroll cards and typography;
video pages follow the Eyes PEC player layout with the header quality toggle.
Readers retain source-page selection and zoom on a white document surface.
Lessons use the shared wide Previous/Next controls and their level colour.

- App docs (this file): setup, scripts, env vars
- CI/CD: [CI and release validation](#ci-and-release-validation)
- Tests: [`tests/README.md`](./tests/README.md)
- Telemetry / Reports: [`reports/README.md`](./reports/README.md)
- Security notes: [`security/README.md`](./security/README.md)
- Emergency runbook: [`security/EMERGENCY_PLAN.md`](./security/EMERGENCY_PLAN.md)
- Security test scripts: [`securitytest/README.md`](./securitytest/README.md)
- VS Code launcher extension: [`vscode-alanui-launcher/README.md`](./vscode-alanui-launcher/README.md)
- Memory bank: [`memory-bank/`](./memory-bank/)
- Agent notes: [`agent.md`](./agent.md)
- Page and app explainers: [Full Pupil App authoring reference](./docs/skills/arclight-explainer-popup/SKILL.md)
- Desktop dashboard and embedded routes: [Workspace layout](#desktop-dashboard-workspace)
- Experimental Front of Eye PDF reader: [Reader and source assets](#experimental-front-of-eye-pdf-reader)
- Direct Ophthalmoscopy mobile reader: [Reader and source assets](#direct-ophthalmoscopy-mobile-reader)
- Interactive Learning tests: [Quiz and simulator entry points](#interactive-learning-tests)
- Lottie examination scroll pages: [implementation guide](./docs/lottie-examination-scroll-pages.md)
- Narration and captions: [overview](#narration-and-captions-for-examination-lessons) and [production record](./memory-bank/narration-and-subtitles.md)

## Graphics and illustration reuse

Before creating any app graphic, search and visually inspect existing artwork in
`public/scrolly/`, `public/pdfbasedanims/`, `public/images/` and relevant
SVG/JS sources, including the component layers used by existing lessons.

1. If suitable artwork exists, prioritise reusing it, adapting its viewing angle,
   pose or composition when needed while retaining its proportions and meaning.
2. If no suitable artwork exists, create only the missing graphic and match the
   existing scrolly/PDF illustration style as closely as possible.

Reuse means retaining the actual source pixels, vector paths or extracted
layers. A newly generated lookalike based on a reference image does not count.
Check any pages named by the user first, following their Lottie assets and
PDF/AI originals. Combine an existing person and an existing tool even when
they come from different scenes; create only components that are truly missing.
For example, use the man from `#/videos/frontOfEyeExaminationScrollPage` and
the scissors from `#/eyePadShield/makeEyePadShieldScrollPage` for a man holding
scissors, rather than generating replacements.

Reusing artwork still requires a complete, proportionate composition. Adapt or
add missing limb segments in the same style, connect shoulder/elbow/wrist
naturally and check the hand against the face and torso. Keep hands and held
objects registered during motion, with clear contact and withdrawal phases.

Keep tabletop items on a common viewing plane with contact shadows. Match adult
head proportions and put the demonstrated scene inside a speech bubble. Check
complete fingers/thumbs and wrist taper when adapting a cleaning hand. For eye
dressings, keep tape above the pad/shield and the nose in front; leave the other
eye visible. Hands are optional when staged placement is clearer. Show tape
unrolling before cutting. The Apply lesson now combines placement and securing
into one scene (seven scenes, eight narration cues) and delays Replay/Next until
0.7 seconds after narration and animation finish.

Latest Apply refinements use the linked Apply video for every step: broad round
gauze, curved/shaded tape with pinked ends, and a complete shield rim covering
the pad. Show the seated patient's arms/lap/chair; fill the darker procedure
bubble with an exact rounded crop. Skin cleaning uses cotton alone.

Read the [graphics and illustration reference](./memory-bank/graphics-and-illustration-style.md)
for the standing user instruction, source map and visual/motion conventions.
The app uses clear, flat silhouettes, warm skin tones, teal medical clothing,
quiet grey/beige backgrounds and purposeful teaching colours, with selective
shading, light effects and clinical textures where the source requires them.

## Building another JSON animation scroll lesson

For a page alongside `#/videos/directOphthalmoscopyScrollPage` or
`#/videos/fundalReflexExaminationScrollPage`, use the
[Lottie examination scroll implementation guide](./docs/lottie-examination-scroll-pages.md).
It covers the minimal Videos HTML shell, shared stage-autoplay config, JSON and
image dependencies, combined section styles, narration/frame timing, text and
language controls, replay, scroll locks, progress restore, routing, offline
delivery, WebKit recovery and checks for a new lesson.

Both pages reuse `public/js/childhoodFundalPreparation.js` and
`.childhood-fundal-scroll-page` styles. A sibling Videos page also needs
`videos.js` initialisation and progress wiring, membership in the combined-page
CSS selector groups, Back and My Learning mappings and verified download
categorisation. DO follows the narration frame clock; Fundal retains segment
playback with stage audio clips. These pages use the shared engine's generated
stage DOM and are separate from workshop article/image reveal pages.

Source review recorded 7 October 2026; this update documents the implementation
without changing lesson behaviour.

The Eye Pad / Shield procedure includes **Make an eye pad and eye shield** at
`#/eyePadShield/makeEyePadShieldScrollPage` and its **Full animation** video at
`#/eyePadShield/makeEyePadShieldFullAnimationVideoPage`.
The 30 October revision removes hand hygiene completely. Eight scrolly stages
start with equipment and retain the twelve procedure instructions in nine
languages. Source narration is 119s; the video is 128s including three silent
3s section cards, with regenerated 240p and 720p versions.

The shield paper lifts before overlapping, with its contact shadow ending at
the lifted edge. The original tape graphic uses an overhead trapezoid projection
with a wider upper edge, returning to the original final camera pose. Scrolly
controls appear about 1.5s after both motion and speech finish. Existing progress,
My Learning, narration menus, section titles and downloads retain their routes.
See [authoring and checks](./docs/make-eye-pad-shield-scroll.md).

**Apply an eye pad and eye shield** opens at
`#/eyePadShield/applyEyePadShieldScrollPage`. The lesson uses seven scenes and
eight English/Korean narration cues on a 62.45-second timeline. Placement and
securing share a scene, with a caption change at the second cue. Replay and Next
appear 0.7 seconds after speech and motion finish. The illustrations reuse the
original patient, equipment and tape artwork. The tape unwinds from a fixed-axis
reel before three cuts, and the shield rim covers the fitted pad.
See [Apply authoring, sources and checks](./docs/apply-eye-pad-shield-scroll.md).

## Experimental Front of Eye PDF reader

Eyes → Front of Eye lists **Front of Eye PDF(test)** directly below the original
PDF. The test reader opens at `#/frontOfEyePdfTest` and presents the original
handout's illustrations across six pages in three sections. Section buttons,
Previous/Next and arrow keys navigate the reader. Each illustration opens in a
zoom dialog, and the current page is saved for the browser session. Back returns
to the Front of Eye lesson list.

The clinical gallery and eyelid eversion grid use square corners. The image
builder extracts lossless WebPs from the source PDF and squares the eversion
panel borders in a temporary copy while preserving the internal artwork. Use
`node scripts/build-front-of-eye-book.cjs` with Python/pypdf and Poppler's
`pdftoppm` to regenerate the images. See the
[reader regression spec](./tests-e2e/front-of-eye-pdf-test.spec.js).

## Direct Ophthalmoscopy mobile reader

**Direct Ophthalmoscopy PDF (Mobile)** appears immediately below the original PDF
in `#/videos/directOphthalmoscopy`. The reader has seven pages, a section chooser,
keyboard page turns and image zoom. It saves a session bookmark and records the
furthest page reached as lesson progress. The Ophthalmoscopy offline pack includes
the 15 extracted panels. See the [mobile PDF viewer rulebook](./docs/mobile-pdf-viewer-rulebook.md).

## Advanced Pupils scroll lesson

Advanced Pupils now has a **Pupils** scrolly row immediately below **Pupils Advanced
PDF** on `#/videos/pupilsPage`, opening `#/videos/pupilsAdvancedScrollPage`. The
Advanced PDF/AI sources supply nine local Lottie scenes; Observation and all five
Direct Light Response scenes reuse PEC verbatim, for fifteen scenes with seven
sections and 35 English/Korean cues on a 315s clock. It uses the same shared stage
engine as Pupils PEC, including replay, narration controls, saved progress,
My Learning and Core Pupils offline selection. See the
[Advanced authoring record](./public/narration/pupils-advanced/full-animation/README.md)
for source ownership, regeneration and checks.

## Creating Full Animation videos from scrolly lessons

Pupils PEC is the current worked example: its **Pupils PEC Full Animation** row
immediately follows the scrolly on `#/videos/pupilsPage` and opens
`#/videos/pupilsPecFullAnimationVideoPage`. It renders the same six scenes and
uses the existing English/Korean narration and captions. Two silent 3-second
cards introduce Observation (video 0–3s) and Direct Light Response (22–25s).
The scrolly stays 102s; the video is 108s. Eye Pad / Shield uses the same pattern
with nine scenes, three cards and separate 125s/134s clocks.

Use this workflow when converting another existing scrolly into a video:

1. Read its config module, generated Lottie JSONs, section boundaries, frame
   ranges and narration script. Treat the shipped scrolly as the visual and
   timing source. Reuse its artwork, teaching order, wording and voice tracks.
2. Render each scene from a local HTTP origin with pinned Lottie Canvas, after
   `DOMLoaded` and image decoding. Resolve image paths relative to each JSON.
   Seek exact frames with `goToAndStop(frame, true)` at the authored frame rate;
   include opening holds and any teaching pauses explicitly in the export.
3. Insert silent 3s section cards with centred bold white English text on
   `#0f0f0f`, as in Eye Pad / Shield. Encode these into the MP4 so seeking works
   independently of runtime timers. Provide translated title captions; avoid
   duplicating the baked English heading in the caption panel.
4. Keep the original scroll clock and audio files unchanged. Create a separate
   `full-animation/video/` script, M4A tracks, VTT captions and checksum manifest.
   Shift each cue by all cards preceding its source start; shift both ends by
   the same amount. Insert matching silence into the source audio, or reuse
   cached utterances with the shared narration generator. Never shift only the
   picture or route the scrolly to the longer video track. Rebuild from original
   audio rather than repeatedly re-encoding an earlier video delivery.
5. Pipe lossless PNG frames into FFmpeg. Encode limited-range BT.709 H.264,
   `yuv420p`, square pixels, one-second keyframes and `+faststart`. Keep narration
   separate (`-an` for video). Pupils PEC and Eye Pad / Shield ship 658 × 720
   high and 220 × 240 low outputs, named `_720p.mp4` and `_240p.mp4`.
6. Add an accessible video row immediately below the source scrolly, a hidden
   `.page.full-animation-video-page` shell, `VIDEO_PAGE_SOURCES` entry and
   `DEDICATED_SUBTITLE_PANEL_PAGE_IDS` entry in `videos.js`. Use the shared player
   for quality, voice selection, captions, full screen and sharing. Connect the
   video-clock tracks in `video-localization/childhood-eye-screening.json`.
   Align structural Back, progress and My Learning IDs with the owning route.
   Procedure-hosted pages initialise via `initializeFullAnimationVideoPage`;
   Videos-hosted pages use the existing `show` flow. Avoid duplicate router
   handlers on procedure rows.
7. Verify card boundaries, translated titles, every spoken cue, audio sync after
   seeking, quality/time retention, final frames, replay, route exit, Back,
   progress, My Learning and direct links. Check desktop and mobile layouts,
   selected offline language/quality and English fallback. Run focused tests,
   accessibility and a build; inspect exported frames and confirm both MP4s and
   all delivery tracks appear in the offline manifest. Bump the source service
   worker cache for changed cached behavior; builds refresh media revisions.

For Pupils PEC, run `node scripts/build-pupils-pec-video.cjs`; it generates the
video and retimed narration/captions together. Set `CHROME_CHANNEL=chrome` to use
installed Chrome and `FFMPEG_PATH` if needed. The tests are
`tests/pupils-pec-video-assets.test.js`, `tests-e2e/pupils-pec-video.spec.js` and
the Core Pupils cases in `tests/languageinstall-offline-narration.test.cjs`.
See the [Pupils PEC delivery notes](./public/narration/pupils-pec/full-animation/README.md)
and [persistent workflow record](./memory-bank/narration-and-subtitles.md#scrolly-to-full-animation-workflow--24-october-2026).

## Primary eye and ear care workshops

The Primary Eye Care route (`#/pecWorkshop`) is owned by
`public/html/pecWorkshop.html` and `public/js/pecWorkshop.js`. Primary Ear
Care (`#/primaryEarCareWorkshop`) uses the matching HTML and JS modules.
Both combine foldered lessons, reused Videos pages, local teaching content and
Previous/Next navigation. PEC also reuses Medical Students lessons; preserve
the originating workshop and folder when returning from shared pages.
[The PEEC content audit](./docs/peec-workshop-content-audit.md) records the
slide-source mapping and content gaps.

`public/js/primaryWorkshopProgress.js` stores monotonic progress under
`primaryWorkshop:progress:<workshop>:<lesson>` and the active launch context in
session storage under `primaryWorkshop:activeLesson`. It combines workshop
progress with shared lesson progress and renders folder completion ticks.
`public/js/workshopLessonMedia.js` provides shared workshop media handling.

PEC section 3 procedure video players use a 16:9 frame matching Irrigate an eye
at both quality levels, including when opened from the Eyes procedure cards.
Visual Acuity, Assess Near Vision and Sight Loss Guidance exports retain their
anamorphic pixel aspect metadata so their footage displays at its original 16:9
proportion. Preserve display aspect ratio when converting the source masters.

PEC's illustrated fundal reflex guide uses `public/js/pecFundalReflexGuide.js`
and layered WebP artwork in `public/images/workshop/PEC/FundalReflexes/`.
Normal, Cataract and Retinoblastoma panels use stationary layers with timed
reveals and wipes over 4.2 seconds. Four controls provide pause, play and replay,
including a Lottie normal-reflex variations example. Layered-panel playback waits for decoded
images and pauses outside the viewport; reduced motion initially shows the
completed scene. Route cleanup cancels animations and observers.
`public/js/pecFundalInterpretation.js` owns the interpretation worksheet;
the separate `#/fundalReflexQuiz` route uses `public/js/fundalReflexQuiz.js`.
Regression coverage lives in `tests-e2e/peec-workshop-content.spec.js`,
`tests-e2e/pec-fundal-reflex-guide.spec.js` and
`tests-e2e/fundal-reflex-quiz.spec.js`.

## Local mini-app fleet

The 30 September mini-app snapshot was integrated on 2 October: 14 existing
apps were updated, Discs was added, and the 15-app Gallery is available at
`/subapp/gallery/index.html`. Discs also has an Interactive Learning launcher.
Fundal Reflex, Trauma and Amsler now use local iframe content.
Run `npm run check:miniapps` for Gallery and runtime inventory checks.
[The integration report](./docs/miniapps/20260930/INTEGRATION_REPORT.md)
records host repairs, verification and limits; supplied `AGENTS.source.md`
files are archived reference material.

Mini-app workers preserve host and sibling caches. Encoded paths and iframe
styles must remain compatible with nonce-based CSP. Developer fixtures and
research outputs are excluded from deployment and offline manifests. The
production CSS minifier preserves relative imports used by split stylesheets.
Clinical sign-off, physical-device acceptance and native Share remain
unverified in the integration record; new copy may use English fallback.

Amsler, Cataract, Discs, Fields, Glaucoma and Trauma offer a compact referral
note with a preview and **Copy note** action. Hosted walkthroughs use the launch
context for their level and Back destination. Use the [host integration
spec](./tests-e2e/interactive-miniapps-host.spec.js) when changing those paths.

## Lesson progress accessibility

Lesson progress bars in the Videos, Childhood Eye Screening, Diabetic Retinopathy,
Glaucoma and case-study pages use `aria-labelledby` to reference the visible
`.lesson-type` title in the same row. Give each title a unique ID when adding a
row, including repeated launchers. This lets the translated title name the
progress bar without a separate English-only label. Run `npm run test:a11y` to
check progress-bar names alongside button and media names.

## Eyes catalogue hover illustrations

Illustrated Eyes cards animate only while hovered with a fine mouse pointer.
Tools sway with their white bodies extended below the crop. History Taking's
existing three lines reveal in sequence under the pencil. Interactive Learning's
red marks spread as ripples after a finger tap. Cataract progressively blurs,
while Glaucoma grows only the central optic nerve tissue, keeping the vessels
fixed. Conditions Childhood moves the glass; Workshops Childhood moves the
people. The paediatric heart extends its hands into the existing embrace.

History, Glaucoma, both Childhood illustrations and the paediatric heart use the
same opaque SVG drawing at rest and during hover. Their bitmap layers remain
hidden, so switching states cannot leave erased edges, faint source lines or
changes in stroke width. Heart and people contours are traced from the existing
artwork in `public/js/eyesCardArtwork.js`. Other cards retain their image layers.

`public/js/eyesCardMotion.js` owns the decorative layers and
`public/style/components.css` owns motion. Paediatric image and SVG placement
share `public/style/paediatricWorkshop.css`. Labels, hearts and navigation stay
still. Touch, reduced motion and carousel dragging disable animation. Leaving a
card restores its static drawing.

## Eyes lesson row spacing

In `arclightPage`, the Primary and Intermediate lesson cards are direct children
of their `.pupil-level` sections. Keep this structure when adding lessons: the
adjacent-card rules in `public/style/components.css` under “PDF rows added as
separate buttons” remove the extra card margin and padding and reset the next
`.lesson-row` top margin. An extra wrapper around Intermediate cards prevents
those rules from matching and creates much larger vertical gaps. The Holo
lessons copied into Arclight by `initializeVideos()` in `public/js/videos.js`
must therefore be appended directly to the Intermediate `.pupil-level`.

## Eyes expanded folder layout

Use the expanded `Eye Movements/Squint` folder on `extendedExaminationPage` as
the reference when adding or changing an Eyes lesson folder. It matches the
expanded Childhood Eye Screening folder: a single-line title and `Close ^`
control across the black panel, followed by centred white lesson rows at a
consistent inset. The markup is `#extendedSquintLessons` in
`public/html/videos.html`; it is a `.pupil-card.module-card.extended-section-card`
inside the 420px `.pupil-level`. The folder launcher is a separate
`.lesson-row--folder` with `aria-expanded` and `aria-controls`.

The page-specific rules at the end of `public/style/responsive.css` set the
expanded lesson rows to `width: calc(100% - 52px)` with `max-width: 348px` and
auto inline margins. The heading is a flex row with `width: calc(100% - 12px)`,
`margin: 8px 6px 2px`, `white-space: nowrap`, a 14px bold title and a 12px
`Close ^` control. Keep the close button's width and height `auto`, its minimum
sizes and padding at zero, and `margin-left: auto`; shared button rules otherwise
stretch it across the heading and wrap the title. Preserve the narrower row
width and heading inset when adding another expanded folder.

`initializeVideos()` in `public/js/videos.js` clones the four lesson rows from
`#squintPalsyPage` into this panel, opens them in place after the folder row,
then restores the launcher and focus on close. Add future folder content inside
its expanded panel using the same open/close pattern, rather than navigating to
the source page. `tests-e2e/eyes-examination-layout.spec.js` checks the row
count, single-line heading, close-button bounds and lesson-row proportion on
desktop Chromium and iPhone WebKit.

## Interactive Learning tests

The **For Test** section of Interactive Learning includes Cataract and Pupils
folders alongside direct links to other tests and simulators. Cataract opens the
shared simulator and the Primary, Intermediate and Advanced case quizzes. Pupils
offers separate Practice and Test launches of the RAPD simulator. The active test
folder is restored on return. The shared fundus case quiz guides learners through
the history and scope exam, then presents **Sign**, **Diagnosis** and **Action**
together. Workshop launches retain their own return path.

## Medical Students workshop

The Medical Students route (`#/medicalStudentsWorkshop`) contains a foldered
Introduction curriculum sourced from the workshop slide deck. Its HTML lives in
`public/html/medicalStudentsWorkshop.html`; `public/js/medicalStudentsWorkshop.js`
owns nested-folder restore and Previous/Next flow, including hand-offs to the
shared `mumVisionPage`, `howToUseArclightVideoPage`, and `vaWhoPage` pages. The
Getting Started folder keeps Overview and Objectives as its two rows, with the
former Timetable and Content panels appended to Overview. Introduction images are
under `public/images/learning/MedicalStudents/Introduction/`, while the
orange scrolly layouts and CSS-rendered teaching diagrams are in
`public/style/pages.css`. The Training section reuses the Pupil App in Practice
and Test modes with Medical Students-specific Previous/Next return paths. Its
Pupil App hides the global menu control, keeps the pickup hint above the page
controls, places the active Arclight at the pickup pointer immediately, and uses
a weaker direct response with quieter hippus for severe left/right RAPD.
Fundal Reflex App opens `fundalReflexSimulatorPage`, while Disc App opens
`morphSimulatorPage` for Back of the Eye and `swollenDiscsInteractivePage` for
Swollen Discs. Nested folders dim their sibling rows and preserve the narrower,
indented mobile child hierarchy while wrapping long labels inside their text
area. The section also presents the Anterior Segment image from
the workshop source deck. The clickable `4. Test` folder contains text-only
Visual Acuity, Pupils, and Fundal Reflex quizzes in the Glaucoma case-study quiz
format; `public/js/medicalStudentsTestQuiz.js` owns their shared scoring, review,
restart, speaker-note answer explanations, and progress behavior. Result review
is labelled `Review` for a perfect score and `See why` when any answer is wrong.
`Submit Answers` opens the result modal immediately, then becomes `See Results`
so the submitted result can be reopened.
The Blindness inverse-care panel splits its combined source image into stacked
graph/map crops on mobile and confirms before opening either external source.
The Visual System lesson finishes with a numbered visual-field-loss video panel.
The Anterior Segment source image lives under
`public/images/learning/MedicalStudents/Training/` in the shared PDF-page shell.

## Paediatric Surgical Eye & Ear workshop

Eyes → Workshops starts with **Paediatric Surgical Eye & Ear**, sourced from the
17-slide Kids OR deck. `#/paediatricSurgicalEyeEarWorkshop` contains Introduction,
Front of Eye, Fundal Red Reflex, Direct Ophthalmoscopy and Otoscopy folders, with
nested How to perform / Train and Test rows. The workshop uses Intermediate
orange accents and a white/grey heart illustration. Six local lessons use the
shared article scrolly format and one is a five-question ear-image MCQ quiz;
23 rows reuse existing pages. Media follows scrolly → Full Animation → PDF →
examination video, with skill names as row titles and Animation / PDF / (videos) suffixes.
The carousel title spans two lines: Paediatric Surgical / Eye & Ear. Workshop
structure uses unboxed bullets. Front objectives stay text-only; other objectives
use compact cards and pair naturally sized clinical images with the Medical Students
practice caption style. The tympanic membrane gallery places each name below its
number as body text, with the photograph on the right. Ear MCQs mix image and
option order, preserve the order on reload and reshuffle on restart. Case Study
uses the same unlimited Intermediate case settings as PEC. Shared lessons inherit
orange accents when entered through this workshop. Single-item Train and Test
sections are direct rows. The unavailable otoscopy animation is a grey disabled
row with black “Otoscopy Animation” and white “Coming Soon” as inline text,
without a status badge, and the same height as other lessons.

`public/js/paediatricWorkshopData.js` supplies the curriculum and English source
copy; `public/js/paediatricSurgicalEyeEarWorkshop.js` owns navigation and restore,
and `public/js/paediatricEarQuiz.js` owns answer persistence, scoring and review.
Progress, saved cards and selective downloads use the existing shared systems.
The [source and reuse audit](./docs/paediatric-workshop-content-audit.md) records
slide mappings, image provenance, regeneration and current language coverage.

## Lao localization

Lao (`lo`) is now a supported application language. The rollout includes the
main locale dictionary in `public/translation/lao.json`, shared mini-app copy in
`public/subapp/i18n-lo.js`, Fundal Reflex-specific copy in
`public/subapp/Fundal Reflex/i18n-lo.js`, and Lao VTT/HLS subtitle assets for
supported app and Childhood Eye Screening videos. Language selection, install
copy, dynamic notices, quiz feedback, My Learning cards, settings confirmation
dialogs, case studies, and accessible labels all participate in the same i18n
flow. `public/js/i18n.js` also applies a small Lao clinical-term cleanup layer to
legacy literal translations where embedded English terminology would otherwise
remain.

When changing localized content, keep the locale JSON, mini-app dictionaries,
subtitle catalogs, source VTT files, and generated Childhood HLS subtitle files
aligned. Run `npm run check-translations`; the translation completeness tests
also enforce Lao coverage for the current key set.

## Security Updates (2026-06-29 to 2026-07-15)

Source of truth: `security01`, `security02`, and `security03` on `main`. These security changes landed on `2026-07-07`.

| Item                    | Before                                                                     | After                                                                               | How                                                                                                                      |
| ----------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Report data in the repo | Telemetry/user files were tracked in Git.                                  | Report data files are no longer tracked.                                            | Removed `reports/data/telemetry.ndjson`, `telemetry.sql`, and `users.json` from Git, then ignored generated report data. |
| Production file storage | Production could fall back to local NDJSON files when no database was set. | Production uses no-op storage unless file storage is explicitly enabled.            | Updated storage selection so Postgres is preferred, and NDJSON needs `ENABLE_NDJSON_STORAGE=true`.                       |
| Telemetry encryption    | Missing encryption secret could allow unsafe local telemetry writes.       | NDJSON telemetry writes require `ENCRYPTION_SECRET`.                                | Changed encryption helper to throw instead of writing plaintext.                                                         |
| Telemetry access        | Client identifiers could select another profile.                           | A signed HttpOnly cookie supplies the server-owned profile ID.                      | Exact-origin checks and field allowlisting ignore client identity and location fields.                                   |
| Unsafe runtime config   | Weak, reused secrets and implicit proxy trust could be missed.             | Startup rejects them in every environment.                                          | Requires independent 24+ character dashboard and 32+ character telemetry secrets; validates `TRUST_PROXY`.               |
| Location telemetry      | Detailed geo fields could reach storage.                                   | Postgres stores only raw `ip`, resolved `country_name`, and `ts`; NDJSON masks IPs. | GPS remains local and is disclosed before direct BigDataCloud reverse geocoding. IP-country lookup is explicitly opt-in. |
| Data retention          | Telemetry could remain indefinitely.                                       | Telemetry defaults to 90 days, audit logs to 365 days.                              | Added retention pruning for Postgres and NDJSON storage.                                                                 |
| Admin password check    | Dashboard password used a normal string comparison.                        | Dashboard password uses safer timing-resistant comparison.                          | Switched Basic Auth password matching to `crypto.timingSafeEqual`.                                                       |
| Dependency risk         | Unused or vulnerable packages remained installed.                          | Full `npm audit` reports 0 vulnerabilities.                                         | Removed unused vulnerable packages and outdated dev tools; updated runtime dependencies.                                 |
| CI security check       | Runtime audits and container privilege were not fully enforced.            | CI blocks moderate runtime vulnerabilities and rejects a root container user.       | Runs `npm audit --omit=dev --audit-level=moderate` and validates the image UID.                                          |
| Browser supply chain    | Several runtime assets loaded from public CDNs.                            | Pinned Lottie, Leaflet, html2canvas, and Font Awesome files are self-hosted.        | A deterministic vendor sync runs before builds and CSP no longer permits those CDNs.                                     |
| Test coverage           | New security rules were not all covered.                                   | Security behavior is covered by focused tests.                                      | Added tests for encryption, storage selection, runtime config, privacy, and telemetry policy.                            |

## Quick start

Use Node.js 24.22.3 to match CI and the production image. Fetch the Git LFS
assets before running the app or building offline packs.

```bash
npm ci
npm run dev
# open http://localhost:3000
```

If you do not need watch/live-reload:

```bash
npm start
# open http://localhost:3000
```

## VS Code status bar shortcut

Open this repo root in VS Code and install the packaged launcher:

```bash
code --install-extension vscode-alanui-launcher/vscode-alanui-launcher-0.0.8.vsix
```

Run **Developer: Reload Window** if VS Code is already open. Click
**localhost:3000** in the bottom-right status bar to open the app in external
**Google Chrome**. The extension starts `server.cjs` if needed and waits for
port 3000 before opening Chrome. **Start Arclight (3000)** does the same thing.
Chrome must be installed; the launcher does not use the default browser or
VS Code's embedded preview. See the [launcher guide](./vscode-alanui-launcher/README.md).

## Scripts

Common commands (see `package.json` for the full list):

### Run

- Dev server (nodemon): `npm run dev`
- Start server (no watch): `npm start`
- Start server in production mode: `npm run start:prod`

### Run (special)

- Start a second server for tracking (port 3001): `npm run start:track`

### Build / serve built output

- Build static assets to `dist/`: `npm run build`
- Re-sync pinned browser dependencies: `npm run sync:vendor`
- Build then serve `dist/`: `npm run serve:dist`
- Build then serve in production mode: `npm run serve:prod`
- Generate childhood HLS outputs: `npm run build:childhood-hls`

Build output notes:

- `BUILD_OUTPUT_DIR` can override the output folder. This is used by the Fundal regression suite to build into `tmp-fundal-dist`.
- The build writes `version.json` with a `versionDate` and same-day `versionSequence`, using explicit env vars, git history, or GitHub API fallback when available.
- The build writes `offline-assets.json` once; production serves its pre-serialized contents with ETag/cache headers instead of walking the static tree per request.
- On Windows, the cleaner first renames the old output directory to `.build-cleanup-*`, recreates the target directory, and falls back to retrying recursive removal if rename is blocked. Leftover `.build-cleanup-*` folders are ignored by git and can be deleted after confirming no build is running.

### Tests / quality

- Run Jest tests: `npm test`
- CI-style tests: `npm run test:ci`
- Accessibility checks: `npm run test:a11y`
  - Audits HTML for unnamed media, links, native and custom controls, dialogs, and progress bars. It also checks `aria-labelledby` targets.
  - Use the visible text of a control or a native form label when available. Use `aria-labelledby` for an existing heading and a localized `aria-label` for an icon-only action.
  - Give an unnamed video or frame a meaningful nearby heading for `public/js/mediaA11y.js` to reference. Check JS-created dialogs, labels, and keyboard interactions in a browser.
- E2E tests (Playwright): `npm run test:e2e`
- Fundal route E2E regression suite: `npm run test:fundal`
- Performance E2E (Playwright): `npm run perf:e2e`
- Lint: `npm run lint`
- Format: `npm run format` / `npm run format:check`
- Type check: `npm run type-check`
- Runtime dependency audit: `npm run audit:security`
- Rotate local dashboard/telemetry secrets: `npm run security:rotate-local-secrets`
- Scrub legacy telemetry and migrate Postgres: `npm run security:migrate-data`

### Content / i18n

- Check translations: `npm run check-translations`
  - Checks explicit HTML and JS `data-i18n` bindings plus the English literal dictionary against the 26 app locale dictionaries.
  - Flags missing or blank entries, damaged strings, and configured clinical homonym errors. Use `npm run check-translations -- --strict-english` to also fail on flagged English carry-overs.
  - Add `--coverage` to require complete English dictionary and subtitle catalog coverage. The report also checks scanned runtime lookups, template variables and catalog files, and lists static ARIA text for review.
- Translation QA rules:
  - Correct medical mistranslations caused by homonyms and keep terminology clinically accurate.
  - Keep tone consistent and formal where the content is instructional or clinical.
  - Prefer natural UI actions in each language instead of literal `OK` / `Cancel` carry-overs when `Yes` / `No` or an equivalent is clearer.
  - Keep language-picker labels in their native script where applicable.
  - Avoid hardcoded English in JS-rendered captions, menus, search labels, and aria labels; use explicit i18n keys or the shared legacy fallback path.
  - For `aria-label`, `title`, `placeholder`, and non-decorative `alt` text, bind the attribute with a `data-i18n` target when a scoped key exists, or ensure the literal is covered by `i18nLiteral`.
  - After injecting dynamic DOM that includes accessible labels or translated attributes, call `window.I18N?.applyTranslations?.(node)` so labels are localized immediately rather than waiting for a later global pass.
  - When legacy root alias keys exist alongside scoped keys (for example Eyes page headers), keep both aligned to avoid route/test regressions.
- Rule source: `scripts/i18n-qa-rules.cjs` stores the standing homonym guidance and the small allowlist of acceptable English-only brand/acronym values.
- Symbol preservation rule: button/icon symbols such as `☰`, `<`, `×` must not be translated in locale JSON files. Keep these values identical across all languages.

### Coverage audit on 4 December 2026

- The static accessibility check covers 177 tracked HTML files. All 26 dictionaries cover the mobile PDF reader labels, the updated narration controls, the Cataract quiz templates, the Ears reader’s page and download labels, and the PEC guide to Arclight controls.
- The broader audit now finds zero missing entries across the English dictionary, zero missing scanned runtime keys and zero template variable mismatches. The 352 former gaps across locales required 6,889 dictionary values. Machine-assisted translations received automated checks and targeted terminology corrections. Native-language clinical review is pending.
- The audit still flags 30 distinct main app labels and 284 mini-app labels for review against their runtime translation sources. Some lesson copy lives in JS data or media assets and requires its own coverage check.
- The shared mini-app literal translation script reads French, Hausa, Igbo, Lao, Luganda, Nepali, Spanish, Urdu, and Yoruba. Individual mini-apps can have their own language support.
- All 120 entries in the general video subtitle catalog and all 41 entries in the Childhood catalog include 26 languages. The eight Full Animations gained 127 caption tracks, including their translated section titles. Existing audio variants remain available by lesson.
- Production Chrome checks opened all eight Full Animations with a newly added caption language and verified the loaded cues and English audio fallback. The production manifest contains all 127 additional tracks with cache revisions.

## CI and release validation

- [CI on pushes and pull requests to `main`](./.github/workflows/ci-cd.yml) runs formatting, type and clinical checks, npm audits, the production build, accessibility, Jest and a Front of Eye playback smoke test.
- [Nightly and manual full validation](./.github/workflows/full-validation.yml) also verifies the production container, scans its image, and runs the responsive Chromium and WebKit matrix, offline and examination journeys, and Lighthouse. The clinical release-readiness check gates upload of the app shell, media packs and source maps.
- [Cloud reporting CI](./.github/workflows/cloud-reporting.yml) validates the separate Python service. See the [cloud reporting setup](./cloud-reporting/README.md) for its database role and readiness checks.

## Environment variables

Arclight runs in multiple modes (dev/test/prod). A local `.env` is optional for basic app development because the default scripts already set the main runtime values. If you need reports auth, encryption, or Postgres storage, copy `.env.sample` to `.env` and uncomment only the variables you actually use.

> Note: do not commit real secrets. `.env.sample` exists for documentation.

### Core

- `NODE_ENV`: `development` | `test` | `production`
- `HOST`: bind address (defaults to `127.0.0.1` outside production and `0.0.0.0` in production)
- `PORT`: server port (default `3000`)
- `TRUST_PROXY`: disabled by default; use a validated hop count such as `1` only when the deployment topology has exactly one trusted proxy.
- `SERVE_DIST`: when `true` / `1`, serve `dist/` even if `NODE_ENV != production`
- `DISABLE_DB_STORAGE`: when `true` / `1`, forces no-op runtime storage. Playwright uses this so local E2E runs do not write telemetry.
- `ENABLE_NDJSON_STORAGE`: allows file-backed telemetry in production when explicitly set. Keep this off unless you have a deliberate encrypted fallback plan.

### Reports / admin access

- `APP_ALLOWED_HOSTS`: comma-separated approved public hostnames. Include each production hostname that should serve the app.
- `TRUST_PROXY_CIDRS`: optional exact ingress proxy IPs or CIDRs verified for your deployment. This takes precedence over the proxy hop count.
- `REPORTS_ADMIN_HOSTS`: comma-separated dedicated hostnames for administrator routes.
- `REPORTS_OIDC_ISSUER`, `REPORTS_OIDC_AUDIENCE`, `REPORTS_OIDC_JWKS_URL`: configure an identity gateway that injects the signed assertion in `X-Arclight-Admin-Assertion`. The application requires an `amr` claim containing `mfa`, or `REPORTS_OIDC_MFA_ACR` matching the gateway's documented MFA policy. Map verified subject IDs to roles.
- `REPORTS_ADMIN_ROLES`: JSON mapping of admin identities to `["read"]` or `["read","delete"]`. Production deletion also requires `REPORTS_ALLOW_DELETE` and the designated database login.
- `/readyz` checks access to the app's PostgreSQL writer using a bounded probe. Configure external monitoring for this endpoint while continuing to use `/healthz` for process liveness.
- `REPORTS_ADMIN_PASSWORDS`: optional administrator passwords for non-production environments. Production reports require the MFA identity gateway.
- `DASHBOARD_PASSWORD`: optional loopback-only development password for reports.
- `ADMIN_ALLOWED_IPS`: comma-separated exact client IPs allowed to reach reports/admin routes from non-loopback clients in every environment.
- `REPORTS_ALLOW_LOCAL_DELETE`: enables report-row deletion only for local development.
- `REPORTS_ALLOW_DELETE`: enables report-row deletion in deployed environments. Use only with intentional admin access controls.
- `REPORTS_AUDIT_RETENTION_DAYS`: admin delete-audit retention period, default `365`.

### Emergency controls

- `EMERGENCY_MODE`: `off` | `readonly` | `emergency` | `lockdown` (`maintenance` is still accepted as a legacy alias)
- `EMERGENCY_MESSAGE`: optional custom maintenance message used in `emergency` and `lockdown`

### Telemetry encryption

Legacy NDJSON telemetry can be encrypted at rest when that storage module is used.

- `ENCRYPTION_SECRET`: required for NDJSON telemetry writes. Rows are encrypted at rest with AES-256-GCM via `reports/security/encrypt.cjs`.

### Telemetry / geo controls

- `TELEMETRY_ALLOWED_HOSTS`: comma-separated host allowlist for production telemetry writes. If empty in production, telemetry writes are disabled.
- `TELEMETRY_TOKEN_SECRET`: dedicated, independent server-side secret of at least 32 characters. It must not reuse any dashboard, encryption, session, or app secret.
- `TELEMETRY_RETENTION_DAYS`: profile/IP telemetry retention period, default `90`.
- `IPINFO_TOKEN`: optional server-side token used by IP geolocation enrichment.
- `ENABLE_IP_LOCATION_LOOKUP`: set exactly to `true` to enable server-side IP-country lookup. The bounded cache lasts 24 hours and all providers share a three-second timeout.

### Production DB

- `DATABASE_URL`: enables Postgres storage in production.
- `REPORTS_READ_DATABASE_URL`: dedicated read-only PostgreSQL URL for production dashboard reads.
- `REPORTS_ADMIN_DATABASE_URL`: dedicated PostgreSQL URL for report deletes and audit logging when production deletion is enabled.
- `DB_SSL`: `disable` is a development setting. Production PostgreSQL connections verify TLS certificates and hostnames.
- `DB_CA_CERT`: trusted CA certificate in PEM format for PostgreSQL endpoints using a private CA. Use a database hostname listed on the server certificate.
- `DB_SSL_ALLOW_SELF_SIGNED`: development-only certificate verification override. Configure a trusted CA for private PostgreSQL endpoints in production.

## Telemetry + reports (high level)

The server exposes simple app endpoints used by the client:

- `POST /api/app/profile`
- `POST /api/app/refresh`
- `GET /api/app/offline-assets`
- `POST /track`

Storage selection:

- Current runtime storage is selected by `storage/index.cjs`.
- If any Postgres URL is configured and `DISABLE_DB_STORAGE` is not enabled, Postgres is used via `storage/pg-storage.cjs`.
- In non-production, if no Postgres URL is configured and `DISABLE_DB_STORAGE` is not enabled, file-backed NDJSON storage is used via `storage/ndjson-storage.cjs`.
- In production, if no Postgres URL is configured, storage is no-op unless `ENABLE_NDJSON_STORAGE=true`; NDJSON writes still require `ENCRYPTION_SECRET`.
- If `DISABLE_DB_STORAGE=1`, storage is no-op via `storage/disabled-storage.cjs`.
- Stored telemetry is pruned by retention policy on storage startup. Postgres stores the request IP and resolved country name in `ip_logs.ip` and `ip_logs.country_name`; encrypted NDJSON fallback storage continues to mask IP addresses.
- Client-supplied identity and location fields are ignored. Profile identity comes from a signed HttpOnly telemetry cookie.
- When a user explicitly grants precise browser location, coordinates stay in the browser and are sent directly to BigDataCloud for reverse geocoding after disclosure; they are never sent to Arclight or stored by its backend.
- PostgreSQL provides `ip_logs_latest_first` (`ts DESC`) and `app_users_latest_first` (`last_seen DESC`) views for newest-first browsing; the reports dashboard uses the same newest-first user ordering.

The password-protected reports pages are served at:

- `GET /reports.html`
- `GET /html/reports.html`

...and read data via:

- `GET /api/dev/users`
- `DELETE /api/dev/users/:anonId`

See [`reports/README.md`](./reports/README.md) for details.

## Offline install/downloads

The Language/Install route and menu download actions now use the same offline-download pipeline:

- `GET /api/app/offline-assets` serves a build-generated manifest in production and one asynchronously cached manifest in development.
- `public/js/languageinstall.js` turns that manifest into download choices: full content, one or more selected sections, or app-only/no-video content, with low/high video quality filtering where both MP4 tiers exist.
- `public/js/menu.js` reuses the same helpers for the menu download action and the Downloaded Contents summary.
- `offlineDownloadState.js` shares a cache-key inventory between download options and `downloadedContents.js`. The latter warms a summary in the background, refreshes on download completion/pause, foreground return and once per minute while visible, and lazily renders expanded details. Opening a warmed summary does not fetch the manifest or rescan files.
- Downloaded Contents always starts with Eyes, Ears and Skin. Expanding a category renders its topics, then expanding a topic renders individual download states. `downloadedContentsCatalog.js` reuses the download section labels for Eyes and the shipped topic/lesson data plus asset map for Ears; the Allan dermatology mini-app appears under Skin. Empty categories remain visible, and background refresh preserves expanded branches.
- Download ratios count content bundles (video variants, image folders, animation scenes and mini-apps), not application pages or raw files. Green means complete, orange means partial and red means absent. Options check the selected video quality; the downloaded-content summary accepts either saved MP4 quality. Manifest metadata is retained for offline inspection.
- After first dashboard entry, browser users receive one optional download invitation after 15 cumulative clicks. Dismissal, a previous download attempt, existing packs or standalone installation suppress it; preferences persist locally.
- `public/sw.js` receives selected URL lists through `CACHE_URLS` / `CACHE_ASSETS`, reports progress, caches full MP4 files for offline playback, and serves cached MP4 range requests when the browser asks for partial content.
- The service worker rejects sensitive cache-message URLs and bypasses API, tracking, reports, and health responses; it also honors `no-store` and caches only successful static responses.
- Childhood Eye Screening HLS assets and subtitle catalogs are included in the cacheable asset model so iOS HLS playback can keep working offline after a successful download.

When adding new media, keep the file path discoverable under the static root, add it to the relevant Videos/catalog mapping, include matching subtitles where applicable, and bump the service worker cache name when cached behavior or required cached assets change.

Grouped section controls show cache status, unavailable sections and byte-size
estimates.

The progress dialog shows the chosen content and supports confirmed pause and
resume. Already downloaded files are retained; service-worker cancellation uses
`CACHE_CANCEL` and acknowledges `CACHE_PAUSED`. An interrupted file can restart
on resume. `tests/download-options.test.cjs` and
`tests-e2e/download-options.spec.js` cover selection and dialog behavior; the
browser spec uses a mocked worker and does not establish real-network recovery.

## Video subtitles and progress

Playback settings let learners choose narration and subtitles independently on
supported videos. Auto subtitles follow the selected narration when that caption
track exists. An explicit subtitle choice stays active when narration changes.
Caption-only languages appear in the subtitle selector. Mobile Phone Attachment
offers the original English audio, Urdu and Chichewa dubs, and 26 subtitle
languages. Direct Ophthalmoscopy Full Animation offers 11 narration languages
and 26 subtitle languages.

Where **Download video** is available, the MP4 export offers quality, audio, and
optional subtitles. The server uses FFmpeg to prepare the file. The production
image includes FFmpeg. The PWA download packs use the offline controls described
above.

- `public/js/videoSubtitles.js` applies localized caption tracks to app videos using `public/video-localization/app-video-subtitles.json`.
- `public/js/videos.js` also owns the Childhood Eye Screening subtitle/HLS pilot through `public/video-localization/childhood-eye-screening.json` and VTT files under `public/video-subtitles/`.
- Local video pages use `VIDEO_PAGE_SOURCES` for low/high/online or two-state video modes; many glaucoma workshop video pages now use the same tri-toggle source pattern.
- Full-animation MP4 lessons use the same Videos-route local video pattern: hidden pages in `public/html/videos.html`, low/high sources in `VIDEO_PAGE_SOURCES`, and files under `public/videos/FullAnim/`. Current pages are `fundalReflexFullAnimationVideoPage`, `directOphthalmoscopyFullAnimationVideoPage`, `binocularIndirectOphthalmoscopyFullAnimationVideoPage`, and `frontOfEyeFullAnimationVideoPage`; all four expose synchronized captions and separate narration audio through the shared dedicated player controls. Low uses the matching `_220p.mp4` file and high uses `_720p.mp4` directly under `public/videos/FullAnim/`.

Visual Acuity also has `visualAcuityFullAnimationVideoPage`, opened by the Full Animation row below the Visual Acuity scroll lesson. Low and high use `VisualAcuityFullAnim_220p.mp4` and `VisualAcuityFullAnim_720p.mp4`. Its 222.93-second video, narration and captions include encoded teaching holds. Original scene anchors are retained in the cue script. Narration assets are under `public/narration/visual-acuity/full-animation/`. The practice graphic holds on the supplied reference scene from 13.0 to 18.6 seconds; later cue times are unchanged.

Visual Acuity scrollytelling (`visualAcuityExaminationScrollPage`) is launched above Full Animation. It reuses the Fundal layout and stage engine for 15 Lottie animations across Preparation, Distance Vision, Test with Pinhole or glasses, Low Vision CF-HM-LP and Near Vision. `visualAcuityExaminationScroll.js` keeps numeric asset order, English narration clip bounds and scene timing. Text reuses the existing Full Animation script, and unsupported narration languages fall back to English. Lesson progress, completed revisit, replay, navigation and core offline downloads are wired to the new page.

- Shared progress helpers live in `public/js/lessonProgress.js` and `public/js/lessonCompletionTick.js`. They read/write compatible progress records from `lessonProgress:`, `videoProgress:`, `childhoodWorkshop:progress:`, `diabeticWorkshop:progress:`, and `glaucomaWorkshop:progress:` keys, dispatch `arclight:lesson-progress-changed`, and add completion ticks when rows reach completion.

Visual Acuity captions use balanced sentence paragraphs and keep the last two words together. The test-distance explanation and "Here, it is three metres." share one paragraph. Desktop captions may extend 48px past either side of the animation. Playback alignment reserves the full accumulated caption height and lifts only scenes whose text would extend below the viewport.

## Narration and captions for examination lessons

Documentation refreshed against the source code on 18 September 2026.
These lessons use prepared speech files and timed captions. Speech generation
and translation happen during content production. The browser plays local
media and selects an existing language track.

### Pages and languages

`frontOfEyePage` now opens **Front of Eye Examination** above Full Animation.
The Front of Eye, Direct Ophthalmoscopy and BIO scroll guides use the narration
media clock for Lottie scenes and the Full Animation script's caption cues.
Teaching holds and final frames remain visible until speech finishes; Replay
and Next appear only after the complete stage. Muting uses the same timeline
without audio. Launcher activation primes the narration element before async
loading so sound is enabled by default while respecting a saved mute choice.
Section headings follow the selected narration language using the existing Full
Animation title translations. Section spacing keeps the next heading below the
completed stage's down arrow on desktop and mobile.
The `frontOfEyeExaminationScrollPage` lesson uses the shared Fundal scroll layout
for eleven animations in four numbered sections under `scrolly/coreexam/frontofeye/`.
It reuses all nine Front of Eye audio tracks and their translated script cues as
stage guidance. Stage playback, replay, scroll locks and WebKit recovery use
`childhoodFundalPreparation.js`; the page-specific order, frame holds and audio
intervals are in `frontOfEyeExaminationScroll.js`. Shared narration-to-frame
mapping lives in `examinationScrollTiming.js`; Fundal retains its existing
playback path.

The four examination guides' launcher progress bars are named by their visible
lesson titles through unique `aria-labelledby` references. This keeps their
accessible names aligned with translated titles. Narration controls retain
their language label and on/off pressed state. Static cache v70 delivers the
updated launcher markup to installed clients.

The eleven-voice set is English (`en`), Latin American Spanish (`es-419`),
Korean (`ko`), Nepali (`ne`), French (`fr`), Luganda (`lg`), Hausa (`ha`),
Yoruba (`yo`), Igbo (`ig`), Urdu (`ur`) and Chichewa (`ny`). The standard Urdu
voice is `ur-PK-UzmaNeural`.

| Full Animation                    | Narration                          | WebVTT       | Media folder under `public/narration/`              |
| --------------------------------- | ---------------------------------- | ------------ | --------------------------------------------------- |
| Front of Eye                      | 11 voices                          | 26 languages | `front-of-eye/full-animation/`                      |
| Direct Ophthalmoscopy             | 11 voices                          | 26 languages | `direct-ophthalmoscopy/full-animation/`             |
| Binocular Indirect Ophthalmoscopy | 11 voices                          | 26 languages | `binocular-indirect-ophthalmoscopy/full-animation/` |
| Fundal Reflex                     | 11 voices                          | 26 languages | `fundal-reflex/full-animation/`                     |
| Visual Acuity                     | 11 voices                          | 26 languages | `visual-acuity/full-animation/`                     |
| Make Eye Pad / Shield             | 11 voices                          | 26 languages | `make-eye-pad-shield/full-animation/video/`         |
| Pupils PEC                        | 11 voices                          | 26 languages | `pupils-pec/full-animation/video/`                  |
| Pupils Advanced                   | English, Korean, Urdu and Chichewa | 26 languages | `pupils-advanced/full-animation/video/`             |

The Fundal Reflex examination scroll page plays 22 selected intervals from the Fundal Reflex tracks.
Its on-screen guidance remains separate from the full spoken transcript and
follows the resolved narration language through the app dictionary. Changing its
narration selector changes the voice and guidance without changing app language.

The Urdu Front of Eye cue at 01:21.500–01:25.700 says **پتلی** for the pupil,
matching the subtitle. The corrected sentence uses Microsoft's original Uzma
voice. Its timing and the other 21 cues were verified against the original audio
master. Refresh an existing offline Front of Eye download to pick up the updated
track.

### How the work was produced

1. Match the demonstrated steps to the animation. Fundal Reflex uses the
   animation's scene boundaries. Direct Ophthalmoscopy also draws on its
   scrolly lessons and the supplied reference document. BIO draws on the
   existing Diabetic Retinopathy scrolly lessons. Front of Eye uses a revised
   video with the required frame holds built into it.
2. Keep the script in each media folder's `script.json`. Cue IDs identify
   sentences or groups of sentences. Start and end times are in seconds.
   English sets the timing and tone. Adapt translated wording to fit each
   scene while retaining the demonstrated meaning.
3. Generate individual speech cues with `scripts/generate-fundal-narration.py`.
   English uses `en-GB-SoniaNeural` through `edge-tts`. Spanish, Korean,
   Nepali and French also use Edge voices. Luganda, Hausa, Yoruba and Igbo
   use local speech models. The production record lists every voice and model.
4. Measure each cue. Shorten wording if it would need more than 1.08 times
   normal playback speed. FFmpeg places each cue on a silent timeline and
   produces mono AAC audio in an M4A file at 48 kHz and 48 kbps. The generator
   writes UTF-8 WebVTT captions and a manifest with audio sizes and SHA-256 hashes.
5. Register completed tracks in
   `public/video-localization/childhood-eye-screening.json`. All eight Full Animations
   use `public/js/videos.js` for language selection, audio synchronisation and
   the caption panel. The Fundal Reflex scroll page uses
   `public/js/childhoodFundalPreparation.js` for its stage clips.
6. Check cue order, timing, file integrity, playback and offline selection.
   Keep WAV masters, review MP4s and `qa-report.json` in `.codex-artifacts/`.
   Temporary tools, model weights and individual speech cues stay in `tmp/`.

Fundal Reflex keeps separate `timedCues` for captions and `timedAudioCues`
for speech. It has 29 English captions and 36 captions in each other language,
including seven translated section titles. Those title cards remain silent.
Direct Ophthalmoscopy has 20 spoken cues per language, BIO has 18 and Front of Eye
has 22. Non-English subtitles also translate their silent title cards: four
for Direct Ophthalmoscopy, three for BIO and four for Front of Eye. Title captions
follow the video clock and take priority while the title is on screen; narration
and English captions are unchanged. BIO and Front of Eye translations are maintained in
`scripts/full-animation-translations.json`; apply them with
`node scripts/localize-full-animation-narration.cjs`, generate the selected
audio tracks, then rerun the helper with `--connect` to register delivery files.

### Playback and timing rules

The eight Full Animations are local MP4 pages in `public/html/videos.html`.
Their low and high modes have separate resolutions.
The shared player provides play/pause, seeking, mute and full screen with a
caption panel. The narration menu provides Auto, Off and available languages.
Auto keeps subtitles in the app language and uses English audio when the app
language has no recorded narration. A manual voice choice changes both speech
and captions. Off stops narration while captions
continue in the app language.

| Lesson                | Current video and timing rule                                                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Front of Eye          | `New_FrontofEyeFullAnim_timed.mp4`; ten frame holds are encoded in the video. Video, captions and narration share a 171.46-second timeline.                               |
| Direct Ophthalmoscopy | `New_DOFullAnim.mp4`; runtime holds at 46, 52.2 and 141 seconds last 3, 5 and 4 seconds. Audio lead and catch-up rules preserve the existing cue timeline.                |
| BIO                   | `New_BIOFullAnim.mp4`; runtime holds at 43.7 and 103.6 seconds last 4 and 7 seconds. Narration and captions continue through the holds on a 130.68-second audio timeline. |
| Fundal Reflex         | `New_FundalReflexFullAnim.mp4`; a 274.273333-second scene timeline with silent title cards.                                                                               |

Front of Eye's original `New_FrontofEyeFullAnim.mp4` is the editing source.
Rebuild its timed video with `node scripts/build-front-of-eye-timed-video.cjs`
before regenerating narration. Its former runtime hold description is obsolete.
The [production record](./memory-bank/narration-and-subtitles.md) gives all ten
holds, the Direct Ophthalmoscopy catch-up settings and the scroll clip map.

`videoNarration:<pageId>` and `videoNarrationLanguage:<pageId>` store narration
preferences separately for each page. Spanish uses the `es` subtitle catalogue
key but the audio tag and delivery filenames use `es-419`.
Offline downloads use the chosen download language or the app language.
They include the selected captions independently of audio. A lesson with
subtitle-only support downloads the requested captions along with its English
narration and fallback captions. Selecting another voice in the player changes playback only.

### Rebuild and review references

- [Production record and commands](./memory-bank/narration-and-subtitles.md)
- [Agent maintenance rules](./agent.md#narration-and-caption-maintenance)
- [Fundal Reflex asset notes](./public/narration/fundal-reflex/full-animation/README.md)
- [Direct Ophthalmoscopy asset notes](./public/narration/direct-ophthalmoscopy/full-animation/README.md)
- [BIO asset notes](./public/narration/binocular-indirect-ophthalmoscopy/full-animation/README.md)
- [Front of Eye asset notes](./public/narration/front-of-eye/full-animation/README.md)

The generator checks a 2,000,000-byte audio limit and a 0.25-second tolerance
against the script's target duration. These checks establish file and timing
consistency. The existing asset notes still record native clinical review as
outstanding for the translated synthetic tracks, particularly Igbo. They also
record CC-BY-NC-4.0 licences for the four local models.

## Docker / Railway

A multi-stage `Dockerfile` is included for reliable Railway builds:

- Build stage: installs full deps and runs `npm run build` to produce `dist/`
- Runtime stage: installs production deps only and runs `node server.cjs`
- Runtime processes run as the unprivileged existing `node` user; only the optional telemetry-data directory is writable.

Runtime expectations:

- Railway sets `PORT` at runtime (Dockerfile defaults to `8080`)
- set a dedicated strong `TELEMETRY_TOKEN_SECRET` and individual `REPORTS_ADMIN_PASSWORDS` for production reports
- set `ADMIN_ALLOWED_IPS` if you intend to access reports/admin routes in production
- set `DATABASE_URL` to use Postgres storage; production does not use NDJSON fallback unless `ENABLE_NDJSON_STORAGE=true`
- set `TRUST_PROXY=1` for the current one-proxy Railway topology
- set `ENABLE_IP_LOCATION_LOOKUP=true` if country collection is required

## Emergency controls

- `readonly`: blocks writes, pauses the reminder API, and keeps ordinary public GET routes and authenticated reports reads available.
- `emergency`: returns a server-side `503` maintenance page for public HTML requests and `503` JSON for app APIs.
- `lockdown`: blocks all public traffic except `/healthz`, while reports/admin routes remain available only from allowlisted IPs plus valid Basic Auth.
- `GET /healthz` always returns `{ ok: true, emergencyMode }` and can be used by uptime checks during an incident.

See [`security/EMERGENCY_PLAN.md`](./security/EMERGENCY_PLAN.md) for the operator runbook and mode-selection criteria.

## Project structure (high level)

- `public/` - the client web app (HTML/CSS/JS, images, videos, service worker)
- `public/subapp/` - local mini-apps embedded inside the Videos route Interactive Learning pages
- `public/html/childhoodFundal*.html` - Childhood Fundal Reflex scrollytelling route shells
- `public/js/childhoodFundalPreparation.js` - shared Lottie stage-autoplay engine/config for the Childhood Fundal Reflex scrollytelling sequence
- `public/html/casestudy.html` - case-study launcher plus primary/intermediate/advanced chat and flashcard pages
- `public/html/glaucomaHistoryCaseStudy.html` - glaucoma workshop history-taking case-study route
- `public/js/casestudy.js`, `public/js/casestudy_primary.js`, `public/js/glaucomaHistoryCaseStudy.js` - case-study chat/flashcard engines and progress wiring
- `public/html/diabeticRetinopathyWorkshop.html` - diabetic retinopathy workshop launcher, lesson folders, progress rows, scroll lessons, and protocol pages
- `public/html/videos.html` - Videos route, including Interactive Learning, diabetic workshop video pages, and diabetic/glaucoma demo quiz pages
- `public/videos/FullAnim/` - local full-animation MP4 lessons for Fundal Reflex, Direct Ophthalmoscopy, Binocular Indirect Ophthalmoscopy, and Front of Eye examination
- `public/js/lessonProgress.js`, `public/js/lessonCompletionTick.js` - shared lesson progress storage, row updates, and completion tick rendering
- `public/js/languageinstall.js` - language selection, PWA install prompts, offline download selection, and service-worker cache requests
- `public/js/videoSubtitles.js`, `public/video-localization/`, `public/video-subtitles/` - localized caption catalog/runtime and VTT subtitle assets
- `server.cjs` - Express server for dev/prod hosting + APIs
- `scripts/` - build + tooling scripts (esbuild, HTML minify, CSS minify)
- `storage/` - runtime storage selection, no-op storage, legacy NDJSON storage, and Postgres storage
- `reports/` - telemetry data files and helpers
- `security/` - security middleware/config modules (some are placeholders; see `security/README.md`)
- `tests/` - Jest tests
- `.github/` - GitHub Actions workflows

## Notes

- The repo root is configured as an ESM package (`"type": "module"`), but the server and many tests are CommonJS (`*.cjs`). See `jest.config.cjs` and `tests/README.md` for ESM/CJS testing notes.
- If changes do not show up in the browser, the service worker may be serving cached assets. Use DevTools -> Application -> Service Workers and/or "Clear site data" when troubleshooting.
- The Interactive Learning section inside [`public/html/videos.html`](./public/html/videos.html) uses a shared Videos-route subpage pattern:
  - local modules such as `Morph` and `Mires` load from `public/subapp/*`
  - `Fundal Reflex`, `Trauma`, and `Amsler` now lazy-load local `public/subapp/*` iframes; earlier external-embed entries below are historical
  - the Primary `Connect` row opens the local `eyeExaminationConnectPage`, a 7x7 eye-examination sequence game implemented by `public/js/eyeExaminationConnect.js` with assets from `public/images/quiz/connect/`, first-play instructions, keyboard/pointer input, and shared lesson-progress completion
- The Diabetic Retinopathy workshop is launched from the Eyes route and combines workshop folders, scroll lessons, Videos-route lessons, progress bars, folder restore behavior, structural previous/next buttons, protocol pages, and demo quizzes.
  - `public/html/diabeticRetinopathyWorkshop.html` owns the workshop shell and protocol/scroll pages.
  - `public/html/videos.html` owns the diabetic video pages and the Interactive Learning `Demo Quizzes` folder.
  - `public/js/diabeticRetinopathyWorkshop.js` initializes both the workshop route and the diabetic demo quiz pages when those pages are present.
  - `public/js/diabeticWorkshopNextFlow.js` and `public/js/diabeticWorkshopProgress.js` keep cross-route sequencing and progress state aligned.
- Full-animation lessons are standard local Videos-route pages, not separate scrollytelling routes. Keep launcher rows, hidden page IDs, `VIDEO_PAGE_SOURCES`, `public/videos/FullAnim/` file names, progress targets, and related Interactive Learning tests aligned when adding or renaming them.
- Case-study chat pages use a shared `casechat-*` UI vocabulary and stable page/progress IDs:
  - `caseStudyChatPagePrimary` and `caseStudyFlashcardPagePrimary` are owned by `public/js/casestudy_primary.js`.
  - `caseStudyChatPage` is owned by `public/js/casestudy.js`.
  - `glaucomaHistoryCaseStudy` is owned by `public/js/glaucomaHistoryCaseStudy.js` and writes Glaucoma workshop progress.
  - Keep `data-target` values, page IDs, progress targets, and My Learning mappings aligned when moving or adding case-study entries.
- Childhood Fundal Reflex scrollytelling pages use a shared Lottie stage-autoplay pattern:
  - page shells live in `public/html/childhoodFundal*.html` with `.childhood-fundal-scroll-page` and an empty `.childhood-fundal-prep-list`
  - `public/js/config.js` maps the route, `public/js/main.js` lazy-loads `public/js/childhoodFundalPreparation.js`, and that module owns `ROUTE_CONFIG`, `FUNDAL_PAGE_ROUTE_SEQUENCE`, stage creation, replay/down-arrow behavior, scroll locks, settle frames, and cross-page navigation
  - the combined `fundalReflexExaminationScrollPage` reuses all ten Fundal Reflex narration tracks as 22 stage clips; its Eyes topbar provides a language selector and narration on/off control while the short stage guidance follows the app dictionary. See [the production record](./memory-bank/narration-and-subtitles.md).
  - styling lives in `public/style/pages.css` under `.childhood-fundal-scroll-page`
  - the Diabetic Retinopathy workshop can also launch Fundal-style scrollytelling routes, including Direct Ophthalmoscopy routes (`diabeticObservationFundalReflex`, `diabeticPositioningFlightPath`, `diabeticHowToExamine`) and Binocular Indirect Ophthalmoscopy routes (`diabeticBioPreparation`, `diabeticBioFundoscopySitting`, `diabeticBioFundoscopyIndentation`), while reusing the same engine and layout contract
  - pause-before-frame behavior must use explicit `segmentRanges`, `segmentPauseAfterMsByFile`, and stable `settleFrameOverrides`; verify that pause holds the intended frame, does not flash white/final frames, and keeps accumulated text visible after completion
  - for iOS/WebKit white-frame glitches at a pause or hold, follow the snapshot recovery pattern in [`agent.md`](./agent.md): generate an exact PNG from the running local app, map it with `settleSnapshotImageByFile` or `completionSnapshotImageByFile`, prewarm it, and show that exact-frame image immediately instead of falling back to a previous rendered frame
  - Diabetic scrollytelling sequences should continue page-to-page by scroll/down-arrow inside the sequence, then place ordinary `< Previous` / `Next >` buttons at the end of the final scrollytelling page to return to the surrounding workshop flow
  - iOS checks matter: WebKit may need per-file renderer overrides, reduced warmup, and cache-version bumps when Lottie assets or service-worker-cached fragments change
  - when touching shared Fundal playback, run `npm run test:fundal` or manually recheck the Childhood Fundal sequence on desktop and mobile; preserve the FR06 baseline/settle guardrails recorded in `agent.md`
- Cross-origin iframe rule: Arclight can style the surrounding card/page shell, but it cannot directly restyle or reposition icons or UI inside an embedded external site. Those changes must be made in the remote app itself.
- External embeds require network access and continued iframe permission from the remote host. They are not cached/offline-capable in the same way as local `public/subapp/*` content. If the remote site later sends `X-Frame-Options` or a restrictive `frame-ancestors` policy, the embed will stop working.

## Changelog (high level)

- 2026-10-02: Refreshed documentation for primary eye/ear workshop routes and progress, PEC fundal reflex teaching panels and quizzes, grouped multi-section downloads with pause/resume, and the integrated local mini-app fleet. This entry records documentation work; verification of the underlying changes is recorded separately.
- 2026-09-15: Documented the five examination pages' narration and caption workflow, nine-language coverage, speech tools, timing rules, scroll reuse and regeneration checks. Corrected the current Front of Eye source to the video with ten encoded holds. This entry records documentation work only.
- 2026-09-04: Replaced the BIO full-animation source with `New_BIOFullAnim.mp4`; added the Front of Eye `Full Animation` lesson and `New_FrontofEyeFullAnim.mp4` page; added timed English captions, narration, and dedicated accessible player controls for both; refined both scripts; added narration-continuing BIO holds of four and seven seconds plus Front of Eye holds of four, four and three seconds; tightened cue endings and resynchronized post-hold narration; and bumped the static cache to `arclight-static-v52`.
- 2026-09-02: Added stage-matched multilingual narration controls to the combined Fundal Reflex examination scroll page and standardized its launcher thumbnail on `primary_scrollytell.webp`.
- 2026-08-28: Added Lao application localization across the main UI, Medical Students workshop, local mini-apps, accessible/dynamic copy, and supported video subtitle catalogs/VTT/HLS outputs; expanded translation completeness and terminology QA accordingly.
- 2026-08-28: Refined localized settings, My Learning, case-study, and Fundal Reflex behavior; added intermediate case Previous/Next history, desktop pointer swipes for primary flashcards, launch-context-aware Back navigation for shared Visual Acuity videos, and bumped the static cache to `arclight-static-v31`.
- 2026-07-13: Added the Interactive Learning eye-examination `Connect` game: History -> VA -> Front of eye -> Pupils -> Fundal reflex -> DO, with ordered checkpoints, full-grid completion, a three-step first-play tutorial, responsive pointer/keyboard controls, and automated path/completion tests.
- 2026-06-19: Added docs for the new local full-animation MP4 lesson pages: Childhood Fundal Reflex full animation plus Diabetic Direct Ophthalmoscopy and Binocular Indirect Ophthalmoscopy full animations, all wired through Videos-route hidden pages and `VIDEO_PAGE_SOURCES`.
- 2026-06-12: Refreshed docs for the June app changes: offline asset-manifest downloads, menu Downloaded Contents summaries, cached MP4/HLS playback behavior, localized app-video subtitles, shared lesson-completion ticks, case-study chat progress, clean translation QA, and iPad/responsive layout maintenance.
- 2026-06-11: Added broad localized subtitle coverage for app videos via `public/video-localization/app-video-subtitles.json`, VTT subtitle folders, and runtime subtitle synchronization.
- 2026-06-02: Added shared lesson progress/completion tick infrastructure and expanded case-study chat/flashcard progress wiring.
- 2026-05-26: Added server-backed offline asset manifest support, selectable offline download modes, service-worker cache progress reporting, cached MP4 range responses, and menu download-management actions.
- 2026-05-25: Documented the iOS/WebKit Fundal scrollytelling white-frame recovery pattern: exact static pause/final snapshots, route-level snapshot maps, prewarming, and WebKit iPhone regression coverage.
- 2026-05-20: Added Diabetic Retinopathy workshop Direct Ophthalmoscopy scrollytelling routes for `Observation and Fundal Reflex`, `Positioning and Flight Path`, and `How to Examine` using the shared Fundal Lottie stage-autoplay engine.
- 2026-05-20: Added Diabetic Retinopathy workshop Binocular Indirect Ophthalmoscopy scrollytelling routes for `Preparation`, `Fundoscopy Sitting`, and `Fundoscopy with Indentation`.
- 2026-05-20: Hardened Diabetic scrollytelling pause-frame behavior, iOS renderer/cache handling, final-page previous/next controls, and notes for future Fundal-style route work.
- 2026-05-15: Documented the Childhood Fundal Reflex scrollytelling route contract, shared Lottie stage-autoplay engine, route sequence ownership, verification path, and FR06 settle guardrails.
- 2026-05-08: Refreshed docs for `Diabetic14`, including the split between the diabetic workshop route and Videos-route demo/video pages, additional diabetic protocol video assets, and the Windows-safe build output cleanup.
- 2026-04-30: Refreshed docs for the Diabetic Retinopathy workshop flow, no-op/default storage behavior, Playwright `DISABLE_DB_STORAGE=1`, split reports DB URLs, and additional runtime env vars.
- 2026-03-11: Added external Interactive Learning embeds for `Fundal Reflex`, `Trauma`, and `Amsler`, and documented the cross-origin iframe constraints.
- 2025-12-15: Docs refresh + CI/Jest ESM interop notes (map browser ESM imports to CJS mocks).
- 2025-10-04: Added security hardening modules (rate limit helpers, auth helpers).
- 2025-09-29: Added GitHub Actions CI pipeline.

## Product quality gates (18 September 2026)

The production build now emits `dist/` (app shell), `dist-media/` (optional
content at the same URL paths), `dist-sourcemaps/` and `dist-size-report.json`.
Deploy both the shell and media trees; the Express host and Dockerfile serve
both without changing lesson URLs. Source maps are a separate CI artifact.
The shell budgets are 20 MB raw and 12 MB summed gzip; content has a 2 GB budget.
The build compacts translation and video catalogue JSON in the output trees,
preserving source formatting and data while reducing download sizes.
`offline-assets.json` and `shell-assets.json` are generated from final output.
Media pack retries reuse completed files; an interrupted file restarts. SHA-256
revisions prevent reusing changed pack files. Media stays opt-in and is retained
across shell cache upgrades. A media host/CDN can be introduced later; the
current deployment continues to serve both trees from Express.

`npm run type-check` strictly checks the distribution/manifest modules and
locale-direction module with `checkJs`; it is an incremental baseline, not a
claim that every legacy browser module is typed. `npm run test:quality` checks
seven viewports in Chromium and WebKit, rendered WCAG issues, RTL round trips,
screenshot dimensions/content and a Chromium service-worker offline project.
`npm run test:animations` runs the existing examination animation regression
journeys. `npm run test:lighthouse` requires Node >=22.19 and produces three
mobile runs each for dashboard and Eyes, with median gates of 80 performance,
95 accessibility, 95 best practices and 90 SEO. Reports remain local/CI artifacts.
Lighthouse disconnects Playwright after preparing onboarding storage and retains
the prepared profile between valid samples. Missing navigation traces (`NO_NAVSTART`)
are retried up to three attempts with a fresh browser and failure reports retained. Valid low scores
and other runtime errors are not retried. `CHROME_PATH` can select a local Chrome
executable; CI uses the pinned Playwright Chromium by default.

Fundal Spanish and Korean timed captions/speech already contained the reported
safety instructions. The stale broad cue outline is now synchronized and the
audio was regenerated from those existing corrected cues. `npm run check:clinical`
asserts PPE, examiner-eye/sideways warnings and referral after three months in
both source representations and VTT, and verifies audio hashes. A bilingual
clinical reviewer must fill `clinical-review/fundal-es-ko.json` after listening
and comparing the material. `npm run check:clinical-approval` blocks release
artifacts while approval is pending or its content revision is stale. This
workflow check must also be required by the repository's branch protection.

Recorded results and coverage limits are in
[the 18 September implementation report](docs/product-quality-2026-09-18.md).

Visual Acuity Full Animation and its scroll lesson share the restored English conditional introductions for hand movements and light perception. Cue times remain unchanged.

### Offline controls and PDF export — 29 October 2026

Offline video guidance sits below the quality controls and uses a short download requirement. The offline notice uses the app red (`#e41e26`). PDF download links open a closable Save PDF dialog, load the cached or online file and export through file sharing where supported, with a separate download context as fallback. The app keeps its lesson window and restores focus when the dialog closes, including failed or cancelled exports.

### Published Pupils Advanced lesson

videos/pupilsAdvancedScrollPage is published. Track its dedicated configuration, artwork, narration, authoring scripts and tests. Production builds and offline manifests include its runtime assets. See docs/local-only-lessons.md.

### Cataract examination scroll lesson

The Primary **Cataract** lesson sits above **Simulator** and opens at
`#/videos/cataractScrollPage`. The lesson follows `Cataract_Edit5.pdf` across 19
replayable scenes and six examination sections, each with a shortcut to the
detailed guide. The 304-second narration tracks and captions are available in
English, Korean, Urdu and Chichewa. Unsupported narration languages fall back to
English. The Cataract offline pack includes the lesson assets. See [scene and
language timing](./public/js/cataractScroll.js) and the [November authoring
record](./docs/cataract-scroll.md).

### Apply an Eye Pad and Eye Shield

The scroll lesson at `#/eyePadShield/applyEyePadShieldScrollPage` follows the PEC
video in six scenes and eleven cues, including the eyelid tape and the far-side
shield strip. English, Korean, Urdu and Chichewa playback use a shared media
timeline. See the [Apply authoring guide](./docs/apply-eye-pad-shield-scroll.md).

## Mobile learning layout

On phones, Visual Acuity places lesson tabs above its content and the app
navigation dock below it. The chapters panel gives access to scrolly sections
and narration controls. Full Pupil App keeps its case tabs above the proportional
room. Workshop folder controls stay usable after translation.
[Mobile learning browser coverage](./tests-e2e/mobile-learning.spec.js).

## Desktop dashboard workspace

The Dashboard workspace uses a dark branded sidebar and a shared topbar for
search, language, the profile avatar and notifications. It starts at 600px
wide, with a 600px minimum height on touch-first screens.
Overview contains Eyes/Ears/Skin specialty tiles, quick tools, four recommended
lessons and an offline-learning panel. Smaller screens show the original
category carousel and two recommendations. The same search control moves
between layouts.

Profile, Settings, My Learning, Notes, specialty and lesson links use existing
routes. Download opens the existing offline selection dialog; Alan stays
disabled until an app route is available. New dashboard copy is included in all
26 locale dictionaries. Desktop styles are scoped in
`public/style/dashboard-workspace.css`; browser regressions are in
`tests-e2e/dashboard-workspace.spec.js`.

The desktop specialty tiles reuse the original full-resolution `eyes.webp`,
`ears.webp` and `skin.webp` pixels inside SVG wrappers. Eyes' title and subtitle
sit below the specialty label; its slightly larger graphic meets the right edge.
Ears' source frame is cropped away at the bottom. Its red dotted hover ripples
reuse the Interactive Learning (`car_miniapp.webp`) pixels, masks and filter,
rotated toward the ear and timed from the small ring to the large one.
Three source ripples form open `(((` arcs with wider spacing, sequenced from
small to large. The source mask expands its dashes into three equal 10-unit strokes with rounded dash ends.
Skin's lower plate fills the card corner and uses screen
blending to match the surface; only its original hair layer grows on hover.
Eyes moves the source iris, pupil and highlight together inside the eye opening
before the whole eye blinks. The source iris keeps its original width and size
throughout the gaze; the original outline retains its full thickness.
Touch/reduced-motion artwork stays static, Skin remains unavailable, and the
mobile carousel keeps its original assets.

Desktop Eyes, Ears, My Learning, Atoms Card, My Profile/Edit Profile and Settings
load their existing route fragments and controls inside `.dw-main`, retaining
the same sidebar, search and language bar. The sidebar combines the first splash
screen's original `images/logo/1.webp` mark and `2.webp` lettering at 67px high,
aligned with the navigation icons, without a badge or image filter. The desktop topbar uses
`var(--dw-red)` and 16px breadcrumbs. `desktopWorkspaceHeader.js` moves each real
page titlebar into it, preserving live Atoms topic titles and translations, and restores the same
nodes inside the original page when returning to mobile.
The compact search starts collapsed and toggles by click/keyboard; `/` opens it,
Escape closes it with focus restored, and the query survives layout changes.
A compact filled white bell sits after the account avatar on every desktop route
and opens the existing notification inbox, including unread state. Search,
language, avatar and notification controls share a 36px hit area height and centerline.
The search glyph is 24px, the avatar and bell are 30px, and a white translation
icon and centered chevron flank the language name. Navigation follows the sidebar
logo directly. Atoms zoom uses three aligned SVG icons with matching strokes.
Desktop catalog headings place the dot controls in the text flow. My Learning tabs and the Atoms topic list use the workspace red for selection. Profile, Edit Profile and Settings share centered white surfaces.
The sidebar selection, route title, browser history and direct route reloads
stay aligned. All workspace backgrounds use the cool `#f2f2f7` surface. Settings
retains its centered 680px white sections, and My Profile stacks its white panels
in the same centered 680px column.
My Learning's existing tabs, filters and collapsible progress
rows remain, with its content capped at 1384px and the original compact card
sizes. Tiny lesson-type icons are not enlarged into procedure card covers.
Eyes/Ears retain 224×148px cards with 96px spacing inside a bounded catalog.
Atoms' zoom controls, contents and card navigation stay within the main area.
Its contents list occupies a persistent white tools panel on the right
(280px, or 240px on smaller desktops), keeping the card unobstructed. It stays
open during topic/tab selection and fills the right edge from directly below the
topbar to the bottom of the workspace. There is no duplicate heading, close X or
desktop previous/next arrow. The desktop TOC toggle is hidden, and Escape keeps
the contents open. Returning from a closed mobile TOC restores the desktop rail.
The first actual card opens on desktop entry/tab changes; mobile retains its
original overlay, close button, arrows and selection behavior.
Exterior white mattes are clipped using contours derived from the 33 original
images; internal white clinical panels and source pixels remain unchanged.
Regenerate `public/js/atomsCardOutlines.js` with
`node scripts/build-atoms-card-outlines.cjs` after changing the source images.
Reopening cancels a
pending close timer; topic/tab selection, previous/next, close and Escape retain
consistent state. Crossing the workspace breakpoint moves live route nodes
between the workspace and the phone layout, preserving their current
tab, search and zoom controls. `public/js/desktopWorkspaceRoutes.js` owns this
mounting behavior. Read `public/sw.js` for the current source cache version.
