# Active Context

## Working tree reviewed on 24 December 2026

- Cataract uses 19 scenes, six guide shortcuts, and 34 cues over 304 seconds in English, Korean, Urdu and Chichewa. Keep the board IDs from `CATARACT_BOARDS`, the language-specific frame timing and `lessonProgress:cataractScrollPage` aligned. The restored fundoscopy examination reuses an excerpt from Direct Ophthalmoscopy. [Lesson configuration](../public/js/cataractScroll.js) · [Narration source](../public/narration/cataract/full-animation/script.json).
- Video playback settings keep narration and subtitles independent. Check original audio, automatic captions and caption-only languages on both phone and desktop when changing the shared controls. [Video language browser spec](../tests-e2e/video-language-controls.spec.js).
- Full Pupil App opens from Interactive Learning and returns to the Pupils folder that launched it. Use its six-step intro as the visual reference for page and app explainers, and use the target’s own controls and copy. [Explainer popup skill](../docs/skills/arclight-explainer-popup/SKILL.md) · [Hosted app browser spec](../tests-e2e/interactive-miniapps-host.spec.js).
- Amsler, Cataract, Discs, Fields, Glaucoma and Trauma load app-local compact referral controls. Keep displayed findings, copied notes and local cache revisions aligned when editing the app’s output.
- On phones, Visual Acuity uses lesson tabs and the app navigation dock. Workshop folders should still close after title translation. [Mobile learning browser spec](../tests-e2e/mobile-learning.spec.js).
- The working tree includes production reports and database configuration changes plus a private cloud reporting service that reads aggregate views. See [technical context](techContext.md#key-environment-variables) for the relevant settings and CI workflows.

## Accessible names and locale coverage — 4 December 2026

- Name controls with visible text or native labels where available. Link dialogs and named regions to their rendered headings, and bind icon-only action labels to locale keys. Route menu buttons also support Enter and Space.
- Mobile PDF reader and narration control labels, Cataract quiz templates, Ears reader page and download labels, and the PEC guide to Arclight controls have entries in all 26 app locales.
- The 26 locale dictionaries now cover every nonblank English key. Both video catalogues list subtitles in all 26 languages. The eight Full Animations gained 127 caption tracks and retain their existing narration choices.
- Use `npm run check-translations -- --strict-english --coverage` before claiming dictionary or video catalogue parity. The coverage check fails on missing keys, scanned runtime lookups, template variables or media references. Static ARIA findings and untranslated strings outside these sources require separate review.
- Urdu Front of Eye uses **پتلی** in the script, soundtrack and subtitle for cue `structures-06`. The corrected cue uses the original `ur-PK-UzmaNeural` voice. Keep its 81.5–85.7 s window and retain the other cue recordings.

## Working tree on 27 November 2026

- Interactive Learning's For Test section exposes the Cataract simulator and
  three quiz levels, plus separate RAPD Practice and Test launches. Follow the
  return handling in `videos.js` and `cataractCaseQuiz.js` when adding shared quiz
  rows. The shared fundus case quiz uses three visible question cards. Its
  Paediatric caller still supplies its own colour and return context.
- The November Cataract edition had 19 replayable scenes across six sections,
  a 38-cue English/Korean timeline and `lessonProgress:cataractScrollPage`.
  [Cataract authoring record](../docs/cataract-scroll.md).
- Apply Eye Pad / Shield follows the PEC video in six scenes and eleven cues.
  Keep the shared caption/audio timeline across English, Korean, Urdu and
  Chichewa. [Apply authoring record](../docs/apply-eye-pad-shield-scroll.md).
- The Direct Ophthalmoscopy mobile reader has seven pages and 15 zoomable
  panels. It keeps a separate bookmark, furthest-page progress and a Back route
  to the Direct lesson list. [Mobile PDF viewer rulebook](../docs/mobile-pdf-viewer-rulebook.md).
- For current Ears curriculum coverage and the legacy Dashboard selector
  failures seen during browser verification, see the
  [Ears verification record](../docs/ears-verification-2026-11-23.md).

## Dashboard and lesson baseline — 20 November 2026

- The desktop workspace keeps the same shell across Overview and seven embedded
  routes. Search starts collapsed and the shared topbar bell uses the Profile
  inbox. **Take a quick tour** opens the introduction. Atoms keeps a persistent
  desktop contents rail and original mobile overlay. Responsive changes move
  live controls and titles. The
  [workspace architecture](./systemPatterns.md#desktop-workspace-routing)
  identifies the route and header owners.
- Front of Eye PDF(test) uses six pages and three sections, with a session
  bookmark and shared lesson progress. The latest assets preserve original
  panel order and square the gallery and eyelid eversion corners. The reader
  uses `public/js/frontOfEyePdfTest.js`; Back returns to the Front of Eye list.
  See [reader behavior and regeneration](../README.md#experimental-front-of-eye-pdf-reader).
- The 18-scene Cataract edition separated distance, pinhole and near vision.
  Each step had bilingual method and findings cues. The lesson had six guide
  shortcuts and used English for unsupported narration languages. See
  [the Cataract authoring record](../docs/cataract-scroll.md).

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
production Chromium/WebKit cases and all seven offline scenes with 69 texture
references. The lesson keeps the 62.45s bilingual track and 0.7s completion
pause. See [the Apply authoring record](../docs/apply-eye-pad-shield-scroll.md).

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

- Retain the actual full-resolution source WebPs and their original proportions;
  do not restore replacement drawings. Requested left/right gaze uses the source
  iris, pupil and highlight together inside the opening before the whole eye
  blinks. Keep the original outline at full thickness; its painted area is
  regression-checked alongside the moving white iris edges. The extraction mask
  encloses the complete original iris (radius 94 in source coordinates), so gaze
  changes neither its width nor size.
- Eyes' title/subtitle now sit below the specialty label; the slightly enlarged
  eye stays attached to the right edge. Ear source-frame/bottom padding is gone,
  and its red dotted waves reuse the actual Interactive Learning source pixels,
  masks/filter, rotated toward the ear with the small ripple first and separated
  from the ear. Three open `(((` source arcs use wider gaps and equal 10-unit strokes with rounded caps,
  retaining their curvature and sequencing from small to large.
  Skin's lower plate fills the remaining rounded-corner
  gap with a matching screen-blended surface; its original hair grows in place.
- Touch/reduced-motion artwork stays static, hover exit resets motion, Skin
  remains disabled and the original mobile carousel is unchanged.
- Desktop Eyes/Ears/My Learning/Atoms Card/My Profile/Edit Profile/Settings reuse
  existing fragments and initializers in
  `.dw-main` while retaining the same sidebar/topbar. Sidebar selection, titles,
  browser history and direct reloads work. Atoms' fixed controls are scoped into
  the main area. All workspace backgrounds now use the cool `#f2f2f7` surface;
  Settings keeps centered 680px white sections; My Profile now stacks its white
  panels in the same centered 680px column. The sidebar uses the original splash
  `1.webp` mark and `2.webp` lettering, both 67px high, aligned to the menu icons
  without a badge or image filter.
  The slimmer `var(--dw-red)` topbar has 16px breadcrumbs
  and owns the real page titlebars (including dynamic
  Atoms topics). `desktopWorkspaceHeader.js` restores them to their original
  position on mobile without cloning. Responsive transitions
  move live nodes to preserve control state. Atoms contents use a persistent
  white right panel (280px, 240px on smaller desktops), with the card
  alongside. It is flush to the topbar, right edge and workspace bottom, with
  no extra heading or X. Desktop entry/tab changes open the first actual card. Mobile keeps
  its original overlay/selection behavior; pending close timers cancel on reopen. Tab/topic selection,
  card navigation, close, focus return and Escape work on desktop/mobile. The
  original single-column TOC remains keyboard accessible. Desktop card arrows
  and TOC toggle are hidden; Escape keeps the contents open. Mobile retains
  its original close button and navigation. Exterior white
  mattes are clipped with source-derived contours, preserving internal white
  clinical panels and the original pixels. Rebuild the 33 outlines with
  `scripts/build-atoms-card-outlines.cjs` after changing the image sources.
  My Learning is capped at 1384px with compact
  cards and original collapsible progress rows; Eyes/Ears keep 224×148px cards
  and 96px gaps without viewport-based stretching.
- `desktopWorkspaceRoutes.js` mounts shared routes and coalesces transient resize
  events before removing the shell. Async profile refresh tolerates an embedded
  page without the Dashboard greeting. This revision bumped the source worker
  cache to v186; other work may advance the shared version.
- Search is collapsed initially; click/keyboard and `/` expand it, Escape/outside
  click collapse it and invalidate pending results. Query and responsive state
  are preserved. All top actions have 36px height and a common centerline; the
  30px filled white notification bell follows the account avatar on all
  desktop routes and uses the existing inbox/unread logic; the native mobile
  Profile bell is retained. Finishing initialization of the same route does not
  dismiss an inbox opened during the transition. `dw:mounted` restores the open
  Atoms rail when moving a closed mobile overlay into the desktop workspace.
- Verification: 24 workspace browser cases cover source/production output (including
  desktop/mobile TOC, seven workspace routes, unchanged outline thickness,
  small-first ripples, original catalog/Settings layouts, seeded progress routing
  Skin corner pixels, shared titlebar restoration, matte clipping,
  hidden desktop arrows, flush panel edges, shared notifications, search toggling
  and centered Profile panels), plus three profile editing/settings tests, four
  desktop/mobile inbox cases and 23 focused navigation/learning/i18n/reminder
  unit tests, the 181-file accessibility audit and the
  isolated production build pass. Graphics were inspected at four desktop
  widths and DPR 1/2; embedded Atoms controls were checked at the same widths.

## Actual artwork reuse clarification - 19 November 2026

- Reuse must retain actual source pixels, vector paths or component layers;
  generating a lookalike from style references does not satisfy the instruction.
- Inspect user-named pages first. Combine the existing Front of Eye man and Eye
  Pad/Shield scissors for the requested preview, using the original components.
- See [the concrete source map](./graphics-and-illustration-style.md#concrete-reuse-example-a-white-man-holding-scissors).
  Chat-only output stays outside the checkout; this correction updates docs only.

## Graphics reuse and illustration style - 19 November 2026

- Standing user instruction: inspect existing artwork first; reuse suitable
  graphics or adapt their angle/pose/composition; create missing artwork only
  when no suitable source exists, matching the existing scrolly/PDF style.
- Read [the graphics reference](./graphics-and-illustration-style.md) before
  artwork work. It covers source locations, people, palette, selective shading,
  teaching symbols, comparison layouts, source proportions and staged motion.
- README, agent notes, system patterns and the Lottie authoring guide link to
  this reference so the rule remains visible before future work.

## Desktop dashboard workspace — 18 November 2026

- Implemented the approved bento dashboard at 1024px and above, including the
  charcoal sidebar, saved profile at the top, search/language bar, specialty
  tiles, quick tools, four real lesson recommendations and red offline panel.
- Phone/tablet carousel and two recommendations are retained. One search input
  moves between layouts; profile changes refresh the desktop name and avatar.
- Reuses existing navigation, Notes tab, introduction tour, language picker and
  download dialog. Alan is disabled because no main-app route is registered.
- Added 16 workspace strings to all 26 locales and bumped the source worker to
  v167. Six browser regressions passed, including four desktop widths, mobile
  resizing, Korean/Arabic, routing, profile updates and download selection.
- Static HTML accessibility and targeted JS lint pass. Global translation QA
  still reports pre-existing missing keys; all new workspace keys are supplied.
- The isolated production build and its four-width browser check passed. All
  21 focused My Learning/download/i18n unit tests passed; the build's offline
  shell includes the dashboard stylesheet and HTML.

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

- Initial categories are always Eyes / Ears / Skin, including empty categories.
  Expanding a category lazily renders topics; expanding a topic renders individual
  download states. Expanded branches survive inventory refreshes and reopening.
- Eyes topics reuse offline download sections. Ears use the actual topic/lesson
  definitions and asset map; Allan belongs under Skin. Unmapped saved resources
  remain discoverable. Counts and colours still show completion at every level.
- Shared cache-key inventory, background snapshots, saved manifest metadata and
  refresh intervals remain in place. The worker cache revision advances with the
  current runtime changes.

## Optional two-step onboarding — 6 November 2026

- Account-only registration leads to optional display name, interest chips and
  role on the existing interest route, then the introduction before Home or the
  saved lesson. Saving and skipping both open the introduction. Guests enter
  learning directly; Home has no separate introduction link.
- Both signup pages use their earlier centred vertical offset. Guidance uses
  focused speech bubbles with live password checks; role choices use the chips'
  14px size. The English question is “What is your role?”.
- Unicode names and password Show/Hide are retained. Credential drafts survive Back and clear on
  successful authentication, logout or guest entry. Recovery Back stays in login.
- Account-scoped optional drafts survive Back; returning to an already completed
  registration cannot create the same account twice. Experience stays in Profile.
  Optional device-use and study/teaching answers live in the profile editor and
  sync as `arclightExperience`; cancelling the editor discards pending answers.
- Download invitations exclude onboarding/auth routes, including pending timers.
  All 20 new labels are present in 26 locales. Account work remains local only.

## Download discovery and inventory — 5 November 2026

- Browser users receive a one-time invitation after 15 clicks following dashboard
  entry. Standalone users and users with previous downloads are excluded.
- Options and Downloaded Contents share a cache-key inventory. Background warming,
  download/foreground updates and a visible-page minute timer replace per-file
  lookups on every open. Cached manifest metadata supports offline inspection.
- Ratios count content bundles, with green/orange/red status, progress bars and
  expandable details. Options respect chosen quality; summaries accept either
  video variant. These are bundle counts, not an exact internal-page index.
- Source SW fallback is v139. Chrome desktop/mobile checks pass; full release
  build verification was blocked by insufficient disk space.

## Cataract case quiz — 4 November 2026

- New history bubbles scroll into view on mobile screens up to 767px, matching
  Primary Case Study. Desktop/tablet and answer-dialog scrolling are unchanged.
- First entry and restart shuffle all eight cases, with session findings,
  attempts and scores preserved during previous/next navigation.
- Histories use a clinician's third-person presentation. Both examinations show
  labelled right/left eyes; unilateral cases retain a normal fellow eye.
- Reflex drawings reuse Fundal Reflex previews, with a generic white-pupil
  overlay. Retinal views reuse Diabetic/Disc teaching assets; poor views obscure
  the normal retinal reference. The simulator's clinical decisions are unchanged.
- Cataract folder titles and nested lesson content are vertically centred.
  The launcher reserves 62px for its thumbnail so the title cannot overlap it.
  Submit Answer is enabled immediately at a reserved final history position;
  the attempt hint is left aligned without a final period and navigation uses 14px.
- Three illustrated onboarding steps replace the introductory paragraph. Eye
  labels form top-rounded tabs above each image, and left retinal views are
  mirrored so optic disc/macula positions match the displayed eye.
- Onboarding uses green primary actions, left-aligned white history bubbles and
  an animated MCQ selection. Eye tabs use white 600-weight text; source top
  corners are cropped and white-pupil overlays now cover the full reflex.
- Per-eye retinal clarity distinguishes diffuse/central/mild haze from obscured
  views and retinal pathology. PDR teaching now includes urgent retinal referral;
  the detachment case uses an edited right-eye fundus photo. Evidence and
  the eight-case audit are in `docs/cataract-case-quiz-clinical-review.md`.
- The examination introduction gap is 56px. The examination/history gap is now
  larger and the final submit gap is approximately 80px, with a stable enabled control.
- Eye tab text is black with weight 600. Onboarding green accents use the bright
  Primary green and the selection cursor is slightly lower. Correct answers use
  a bright green border and radio mark on a pale green background, including
  answers revealed after two wrong attempts. Explanations and next steps use
  simpler British English without Oxford commas.
- The detachment asset now follows the user's tear/detachment reference, with
  a visible tear and pale folded retina. Answer feedback uses bold Correct
  answer and Next step rows with red urgency/referral terms only.
- The answer dialog's case navigation has a 48px top margin, three times the
  previous 16px gap below the explanation.

## Ears catalog — 4 November 2026

- Dashboard now opens `ears`, using the shared Eyes catalog styles at desktop
  and phone sizes. Four rows cover Exam: Extent Ear & Otoscopy, Hearing
  Assessment, Primary Ear Care Procedures, and Workshops.
- The supplied Ears archive now populates 15 topics and 51 learning entries,
  with 18 original PDFs / 228 page previews, three unique otoscopy recordings,
  source landmark diagrams and original teaching downloads. See
  `docs/ears-content-source-map.md` for assignments and complete WHO practicals.
- PEC workshop retains `primaryEarCareWorkshop`. New topic and lesson routes
  share `earsContent.html`; `earsRoutes.js` is a generated small route index.
  Reader page restore, image zoom, video quality/time, My Learning and Ears
  offline downloads are wired. Original documents are optional content assets.
- All 15 Ears topic lists match Eyes row geometry, title/icon/progress alignment
  and grey Start links. Shared two-dot separators leave 62px between levels;
  format subtitles are removed and video durations remain inline.
- Internal scroll/diagram guides now reuse the Eyes Medical Students card,
  hero, badge, typography and image styles. Videos follow the Eyes PEC player
  geometry and header quality toggle. White PDF readers retain page restore
  and zoom; two wide level-coloured Previous/Next buttons replace the three
  small lesson buttons. At either end, navigation returns to the owning topic.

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

## Lighthouse trace recovery — 19 October 2026

- Playwright prepares local storage then disconnects before Lighthouse records
  navigation. Valid samples retain the prepared profile. Only `NO_NAVSTART` is
  retried, with a fresh browser, at most three attempts and failure evidence.
  Dashboard/Eyes still require three valid runs and the original median scores.

## Production shell budget — 19 October 2026

- Build output compacts JSON under `translation/` and `video-localization/`
  before offline manifests and media revisions are generated. Source catalogues
  remain formatted. The 20 MB raw shell budget is unchanged.

## Eye Pad / Shield Full animation — 19 October 2026

- Added a Full animation video row below the scrolly. The procedure-owned page
  `makeEyePadShieldFullAnimationVideoPage` reuses the Front of Eye player and
  all nine Front of Eye narration/caption languages.
- Low is now 240p, high remains 720p and explicit limited-range BT.709 encoding
  matches scrolly colours. Three 3s section cards make the video 134s; scroll
  stays 125s. Video narration lives in `full-animation/video/`.
- Rebuild with `scripts/build-eye-pad-shield-video.cjs`; translations and both
  scripts are maintained by `scripts/localize-eye-pad-shield-narration.cjs`.
- Progress/My Learning and selective procedure downloads use the same target
  and media paths. Source service-worker cache is `arclight-static-v95`.

## VS Code localhost shortcut - 26 October 2026

- The launcher extension has a separate `localhost:3000` status bar button and
  Command Palette command. When port 3000 is not responding, it starts
  `server.cjs` with VS Code's bundled Node runtime, waits for loopback readiness,
  then opens Google Chrome directly in an external browser window.
- Extension package 0.0.8 contributes both commands and activates after startup.
  After installing a VSIX into an already-open VS Code window, run
  **Developer: Reload Window** to activate it.

## Paediatric Surgical Eye & Ear workshop - 9 October 2026

- Added the Eyes carousel workshop with a white/grey heart illustration and
  Intermediate orange accents. It is first in the workshop carousel, with the
  title split into Paediatric Surgical / Eye & Ear. Its 31 rows comprise six local scrolly lessons,
  one five-image MCQ quiz, 23 shared pages and one grey disabled animation row.
  Media order is scrolly → Full Animation → PDF → examination video, with exam
  skill names as row titles plus Animation / PDF / (videos) suffixes. Singleton Train and Test entries render directly.
- Shared Back and Previous/Next preserve the originating folder. Embedded
  mini-apps consume the existing interactive-learning return bridge. Ear reuse
  selects the existing Primary Ear Care lesson key without replacing the caller's
  progress context. My Learning lists local pages and supports the saved card.
- Front Train and Test contains Medical Students anterior cases and Intermediate
  Case Study (row title has no Intermediate; its entry uses PEC's unlimited mode);
  Fundal contains only Fundal Reflex Test, and Direct Ophthalmoscopy
  contains only `videos/diabeticCaseQuizPage`. Front objectives are text-only;
  other objectives use clinical image placement and orange practice-style captions.
  Cards fit their content; images retain natural aspect ratios without fixed-height
  white space. Gallery names sit below the step number as body text, images on the right.
  Workshop structure uses bullets. Source ear MCQs preserve the slide labels and support
  saved answers, scoring, review and restart. Reused Ear lessons show one orange
  Previous/Next pair and orange content accents; disabled rows show white
  “Coming Soon” inline beside the black title, without a badge, at normal row height.
  Quiz image/option order is mixed, persisted with answers and reshuffled on restart.
  The quiz asks which
  option best describes the image, with a Fundal Reflex Quiz-style heading.
- New copy is English with i18n metadata/fallbacks; shared pages retain their
  languages. Selective download dependencies are registered; SW fallback is v93.
  See [the content audit](../docs/paediatric-workshop-content-audit.md).

## Eye pad and shield scroll lesson - 7 October 2026

- Added `#/eyePadShield/makeEyePadShieldScrollPage` below the matching video row.
  Nine Lottie stages start with the existing DO hand-washing animation,
  then use the supplied 01–12 illustrations and motion
  from the PEC reference video. Scenes 10–12 form one continuous paper roll,
  tape attachment and projected camera move, with no final-image slide swap.
- `eyePadShieldScroll.js` owns captions, English narration intervals and the
  shared engine config. `build-eye-pad-shield-scroll.cjs` regenerates reduced-size
  WebP textures, scene JSON and the script. The English AAC/VTT delivery is 125s.
  Folding/taping share stage 04; circle/slit share stage 08. Cotton
  pulls alternate directions while original hand proportions stay fixed.
  The split holdinghand crops support stages 04/05/08, top above and bottom below
  the object. Folded gauze stops at its crease; the extended right hand fades as
  one baked image, so WebKit canvas cannot expose its internal layers. Narrow
  scissors progressively trim their visited short arcs,
  then dissolve the remaining outlines. The single slit appears as the upper
  blade starts returning. Pencil circles front-left to front-right, then behind
  the cup from right to left. The introduction and equipment-preparation cue are
  removed. The shield completion cue starts during the final camera move.
- Procedure routing, lazy initialisation, replay, progress, completed restore,
  My Learning and the existing eye-pad selective download category are aligned.
  Source cache fallback is now v89. See
  [the authoring record](../docs/make-eye-pad-shield-scroll.md).

## Lottie examination page reference - 7 October 2026

- Studied `videos/directOphthalmoscopyScrollPage` and
  `videos/fundalReflexExaminationScrollPage` and recorded the reusable contract in
  [the implementation guide](../docs/lottie-examination-scroll-pages.md).
- Future sibling lessons should reuse the Fundal stage engine, extend combined
  CSS selector groups and wire Videos initialisation, narration, progress, Back,
  My Learning and offline dependencies together. The guide includes shell/config
  examples, exact visual values, WebKit guardrails and a focused check matrix.
- Corrected stale narration notes: stage guidance follows the resolved narration
  preference, with dictionary text for Fundal and script cues for DO. A manual
  selection leaves app language unchanged; an app-language change resets Auto.
- This task updates documentation only. No new lesson or runtime change was
  requested or implemented; future implementation checks are listed in the guide.

- Lesson progress bars across Videos, Childhood Eye Screening, Diabetic
  Retinopathy, Glaucoma and case-study HTML now reference unique visible title
  IDs with `aria-labelledby`. The static accessibility audit checks that each
  progress bar has a resolvable, non-empty name. Static cache v82 ships the
  markup change.

- Visual Acuity scroll captions separate sentences (except the paired test-distance explanation), balance each paragraph,
  and keep its final two words together. Desktop text has up to 48px extra width
  on either side of the animation. Its caption-aware alignment lifts overflowing scenes only,
  reserving accumulated text height before playback starts.

## Current baseline - 2 October 2026

- PEC section 3 procedure video players use a shared 16:9 frame matching
  Irrigate an eye at both qualities and from Eyes procedure-card launchers.
  Visual Acuity, Assess Near Vision and Sight Loss Guidance exports have their
  original 16:9 display aspect metadata restored without re-encoding.
- Primary Eye Care and Primary Ear Care have dedicated `pecWorkshop` and
  `primaryEarCareWorkshop` routes, folder restore, cross-route lesson reuse,
  Previous/Next flow and shared `primaryWorkshopProgress.js`. PEC includes
  additional PEEC slide content, fundal interpretation and a separate Fundal
  Reflex quiz. Source mapping: [PEEC audit](../docs/peec-workshop-content-audit.md).
- PEC's illustrated fundal guide uses layered WebP images and Web Animations
  in `pecFundalReflexGuide.js`: Normal, Cataract and Retinoblastoma, plus normal
  variations; decoded-image startup, visibility pause, pause/play/replay,
  reduced-motion final scenes and cleanup on route changes.
- Downloads support multiple selected sections, grouped cache status and size
  estimates, plus pause/resume retaining completed files. Keep worker messages
  `CACHE_CANCEL` and `CACHE_PAUSED` aligned with the host dialog.
- The supplied mini-app snapshot updates 14 apps and adds Discs and a 15-app
  Gallery. Fundal Reflex, Trauma and Amsler are local. Host integration preserves
  progress, locale hooks and sibling caches, handles CSP nonces/encoded paths,
  retains relative CSS imports and excludes developer fixtures from deployment.
  [Integration evidence](../docs/miniapps/20260930/INTEGRATION_REPORT.md)
  records browser/build checks and remaining clinical/device/Share limits.
- Source service-worker fallback is `arclight-static-v87`; builds can inject a
  different cache name. Older version numbers below are historical checkpoints.

The following dated work notes are retained as history. Read current source
and the integration report before relying on earlier media or embed paths.

## Current Work Focus

Full Animation quality update (23 September 2026): all four existing pages
use `_220p.mp4` for low and `_720p.mp4` for high. Both the player configuration
and localisation catalogue point directly into `public/videos/FullAnim/`.
Moved all ten supplied files out of `out_dual` and removed the old videos.
Narration timing is unchanged. Static cache v72 ships the updated paths.

Documentation and accessibility refresh (18 September 2026): README and
`agent.md` now describe the combined examination guides and shared timing
ownership. All seven launcher instances for Front of Eye, Fundal Reflex, DO
and BIO in `videos.html` name their progress bars through unique
`aria-labelledby` references to visible lesson titles, preserving translated
names. Static cache v70 includes this markup update.

Front of Eye, DO and BIO combined scroll guides now synchronize scenes and
captions to the full-animation narration clock. `examinationScrollTiming.js`
maps absolute cue times to Lottie frames, including teaching holds. Completion
controls and forward scrolling wait for the narration interval to end. Muted
stages use a monotonic virtual clock and unmute resumes at its current position.
Launcher clicks prime/reuse the audio element before asynchronous initialization.
DO Positioning stage four now includes frames 583–645, the branch-back-to-disc
scene previously cut at frame 525. Other workshops and Fundal keep their engine
playback path. Static cache version is `arclight-static-v70`.

The DO angle display and branch-return color change now follow measured English
word timings. BIO strap adjustment uses its original approximately 30 fps through
32 seconds; later checkpoints stay unchanged. Section headings follow the chosen
narration language in all three guides, with additional clearance below arrows.

Front of Eye Examination is available above Full Animation on `frontOfEyePage`.
Its eleven Lottie files follow the supplied folder order: Observation and
Magnified Examination (five), Anterior Chamber Depth (two), Fluorescein Corneal
Staining (three) and Upper Eyelid Eversion (one). The shared Fundal stage-autoplay
engine provides layout, replay, scroll locks, narration controls and WebKit
recovery. The existing Front of Eye script supplies nine-language guidance and
audio intervals; `lessonProgress:frontOfEyeExaminationScrollPage` stores progress.

The three full animations now translate their silent title cards in the eight
non-English languages. Front of Eye and Direct Ophthalmoscopy have four cards
each; BIO has three. Titles follow video time even when narration runs ahead.
Audio, English captions and existing holds are unchanged.

Examination narration and caption documentation was checked on 15 September 2026. The [production record](./narration-and-subtitles.md) now covers all five
requested pages, source scripts, translation work, voices, exact timing,
regeneration commands and verification. README and `agent.md` link to it.
The earlier documentation update did not change media. The subsequent
localisation adds eight narration and caption languages to BIO and Front of Eye
using the same voices as Fundal Reflex. Direct Ophthalmoscopy already had them.

- All four full-animation lessons have audio and
  captions in English, Latin American Spanish, Korean, Nepali, French,
  Luganda, Hausa, Yoruba and Igbo.
- `script.json` is the source of truth. The shared Python generator creates
  M4A/VTT files and manifests. The video catalogue and scroll track map are
  maintained separately. Fundal Reflex also separates caption timing from
  speech timing.
- Front of Eye now uses an MP4 with ten encoded holds and one absolute media
  clock. Direct Ophthalmoscopy and BIO retain their runtime holds.
- The translated synthetic tracks still have outstanding native clinical
  review recorded in their asset notes. Automated timing and file checks
  establish a different part of quality assurance.

August localization and app-wide stabilization:

- Lao (`lo`) localization now spans `public/translation/lao.json`, shared local mini-app copy, the Fundal Reflex subapp, Medical Students workshop content, dynamic UI/accessibility copy, and supported app/Childhood video subtitle VTT/HLS outputs. Translation completeness and terminology QA cover the expanded locale.
- Follow-up UI work localizes settings confirmation dialogs and My Learning metadata, cleans embedded English clinical terms from Lao literal translations, adds Previous/Next case history without double-scoring, enables desktop pointer swipes for primary flashcards, and preserves the actual Visual Acuity launcher when backing out of shared Videos pages.

- offline install/downloads use a build-generated production manifest (one asynchronous cached copy in development), ETag/cache headers, and a service worker that bypasses API/tracking/reports/health URLs and refuses sensitive or `no-store` cache entries
- app video subtitle localization is active through `public/js/videoSubtitles.js`, `public/video-localization/app-video-subtitles.json`, `public/video-localization/childhood-eye-screening.json`, and VTT files under `public/video-subtitles/`
- local full-animation MP4 lessons are now standard Videos-route pages using hidden `.page` blocks in `public/html/videos.html`, low/high source entries in `public/js/videos.js` `VIDEO_PAGE_SOURCES`, and media files under `public/videos/FullAnim/`
- `binocularIndirectOphthalmoscopyFullAnimationVideoPage` now uses `New_BIOFullAnim.mp4` for both local modes and has a timed English M4A narration track plus VTT captions in `public/narration/binocular-indirect-ophthalmoscopy/full-animation/`; the video holds at 43.7 seconds for four seconds and 103.6 seconds for seven seconds while narration/captions continue, and it shares the dedicated caption/player UI used by the Fundal Reflex and Direct Ophthalmoscopy full animations
- `frontOfEyePage` includes an Intermediate `Full Animation` row opening `frontOfEyeFullAnimationVideoPage`. Both local modes use `New_FrontofEyeFullAnim_timed.mp4` with ten encoded holds and a 171.46-second script. English audio and captions use that same clock. The original MP4 is retained for editing. See [the timing table](./narration-and-subtitles.md#front-of-eye).
- shared lesson progress and completion ticks are centralized in `public/js/lessonProgress.js` and `public/js/lessonCompletionTick.js`, then consumed by Videos, Childhood Workshop, Diabetic Workshop, Glaucoma Workshop, case studies, and My Learning rows
- case-study chat/flashcard work spans `public/html/casestudy.html`, `public/js/casestudy.js`, `public/js/casestudy_primary.js`, `public/html/glaucomaHistoryCaseStudy.html`, `public/js/glaucomaHistoryCaseStudy.js`, and the shared `casechat-*` CSS
- iPad/tablet layout fixes are concentrated in `public/style/responsive.css`; route-specific overrides should stay constrained and be rechecked against phone and desktop layouts
- Interactive Learning Primary now includes a local 7x7 eye-examination `Connect` game (`eyeExaminationConnectPage`) whose six checkpoints must be reached as History -> VA -> Front of eye -> Pupils -> Fundal reflex -> DO while filling all 49 cells; `public/js/eyeExaminationConnect.js` owns its tutorial, pointer/keyboard controls, rule validation, and shared lesson progress
- Medical Students Workshop now has a fully populated, foldered Introduction curriculum using the orange Diabetic scrolly format. The first nested folder is `Getting Started`; its former Timetable and Content lesson is merged into the end of Overview. It also includes objectives, patient journey/barriers/diagnosis/blindness, visual system/development, history taking, and Arclight lessons. Local Previous/Next flow crosses into shared video pages, including the Visual Acuity `vaWhoPage`, and restores the originating nested folder. Blindness stacks separate graph/map crops on mobile and confirms before opening either external inverse-care source; Visual System ends with the local visual-field-loss video. Mobile folders retain their original outer/nested/lesson width hierarchy and spacing while long labels wrap inside the text area. Training keeps RAPD inside the Medical Students flow, hides its menu icon, layers the pickup hint above controls but below dialogs, initializes the active Arclight at the pickup pointer, and halves direct-response strength and hippus amplitude for severe left/right RAPD; it opens `fundalReflexSimulatorPage` from Fundal Reflex App and `morphSimulatorPage` from Back of the Eye. The active `4. Test` folder contains text-only Visual Acuity, Pupils, and Fundal Reflex MCQs driven by `public/js/medicalStudentsTestQuiz.js`, including PowerPoint Notes-based review explanations and score-dependent `Review` / `See why` labels; route loads also clear stale interactive-subapp state so the Eyes back button reappears.
- The PWA static cache is `arclight-static-v65` for the translated title captions. Read `public/sw.js` for the current value; the older `v52` notes describe the 4 September media update.

Diabetic Retinopathy workshop and Videos-route stabilization:

- the Eyes route now links into a substantial Diabetic Retinopathy workshop
- the workshop combines foldered lessons, progress rows, scroll-style pages, Videos-route lessons, protocol pages, and demo quiz pages
- diabetic workshop ownership is now split: the workshop route keeps the launcher/protocol/scroll content, while `public/html/videos.html` owns diabetic video subpages and the Interactive Learning `Demo Quizzes` folder/pages
- `public/js/diabeticWorkshopNextFlow.js` owns the structural previous/next buttons and the cross-route flow through Videos pages
- the Direct Ophthalmoscopy nested folder includes `Observation and Fundal Reflex`, `Positioning and Flight Path`, and `How to Examine`, each launching a standalone Fundal-style scrollytelling route
- the Binocular Indirect Ophthalmoscopy nested folder includes `Preparation`, `Fundoscopy Sitting`, and `Fundoscopy with Indentation`, each launching a standalone Fundal-style scrollytelling route
- runtime storage uses Postgres when DB URLs are configured; non-production can use encrypted NDJSON fallback, while production uses no-op storage unless `ENABLE_NDJSON_STORAGE=true`; Playwright explicitly runs with `DISABLE_DB_STORAGE=1`
- telemetry identity is server-derived from a signed HttpOnly cookie; client identity/location fields are ignored; PostgreSQL stores only raw IP, resolved country name, and timestamp, while GPS stays local and is disclosed before direct BigDataCloud use
- external IP-country lookup is opt-in, globally timeout-bounded, cached for 24 hours with a fixed maximum size, and separately rate limited
- development binds to loopback by default; `TRUST_PROXY` is disabled unless validated/configured, and non-loopback admin clients require `ADMIN_ALLOWED_IPS`
- pinned browser libraries are self-hosted through the deterministic vendor sync; the production container runs as non-root

Childhood Fundal Reflex scrollytelling is also an active maintenance area:

- Fundal route shells live in `public/html/childhoodFundal*.html` and use `.childhood-fundal-scroll-page` plus an empty `.childhood-fundal-prep-list`
- `public/js/childhoodFundalPreparation.js` owns the shared Lottie stage-autoplay engine, per-route `ROUTE_CONFIG`, settle-frame behavior, stage replay/down-arrow controls, scroll locks, and `FUNDAL_PAGE_ROUTE_SEQUENCE`
- `public/js/config.js` and `public/js/main.js` provide the route map and lazy initializer for the Fundal route set
- `public/style/pages.css` owns the shared Fundal layout/button/text styling
- The combined Videos-route `fundalReflexExaminationScrollPage` plays 22 stage intervals from any of the nine Fundal Reflex narration tracks. Its Eyes topbar owns a language selector and a persistent narration on/off control. Short stage guidance is translated through the dictionary selected by the resolved narration language, without changing app language. Global app-language changes return narration to Auto.
- FR06 remains the user-approved baseline for Fundal settle behavior; avoid playback/settle experiments unless explicitly requested and rechecked
- Diabetic Fundal-style scrollytelling now depends on hardened pause-frame locking, retained accumulated captions after completion, iOS/WebKit renderer overrides where needed, exact static snapshot recovery for fragile WebKit pause/final holds, and ordinary `< Previous` / `Next >` buttons on the final page of each scrollytelling group.

## Recent Changes

- Medical Students Introduction curriculum (2026-08-20):
  - Replaced the four placeholder Introduction rows with Introduction, Eye Disease & Blindness, Anatomy & Physiology Vision, and Examination Tools folders while retaining History Taking as a standalone scroll lesson.
  - Converted slide text and speaker notes into accessible HTML scrolly panels; recreated blindness/growth/inverse-care diagrams in CSS and retained the source clinical/reference images.
  - Reused the Childhood Normal Visual Development content with the intermediate orange accent and appended the slide 39 reference card.
  - Added Medical Students Previous/Next navigation across local and Videos-route pages, with folder restore and conflict avoidance for the Childhood Mum Vision flow.
  - Renamed Train on Sim Tools to Training, added nested Pupil App Practice/Test and Disc App launchers, linked the Fundal Reflex app, and added the centered Anterior Segment reference page.
  - Activated `4. Test` with deck-derived Visual Acuity, Pupils, and Fundal Reflex MCQs using the Glaucoma quiz format and behavior.

- Eye examination Connect game (2026-07-13):
  - Added a Primary `Connect` row immediately below Anterior chamber depth in `interactiveLearningPage`.
  - Added the responsive Videos-route `eyeExaminationConnectPage` using the six assets under `public/images/quiz/connect/`.
  - Enforced orthogonal, non-overlapping paths, the clinical checkpoint order, and the all-49-cells completion rule; valid completion writes `lessonProgress:eyeExaminationConnectPage` at 100%.
  - Added a three-step first-play tutorial, reopenable How to play control, reset/backtracking, pointer/touch dragging, keyboard arrows, completion feedback, and automated solution/DOM tests.

- Security updates (2026-06-29 to 2026-07-10):
  - Source of truth: `security01`, `security02`, and `security03` on `main`. These security changes landed on `2026-07-07`.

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

- Full-animation Videos-route lessons (2026-06-19):
  - Added/wired `fundalReflexFullAnimationVideoPage`, `directOphthalmoscopyFullAnimationVideoPage`, `binocularIndirectOphthalmoscopyFullAnimationVideoPage`, and `frontOfEyeFullAnimationVideoPage` in `public/html/videos.html`.
  - Registered their low/high MP4 sources in `public/js/videos.js` using files from `public/videos/FullAnim/`.
  - Added launcher rows from Childhood Eye Screening / Fundal Reflex and Diabetic Retinopathy workshop Ophthalmoscopy folders.
  - Updated the Interactive Learning topic target test expectations for the new full-animation targets.

- Offline download pipeline and service worker media handling (2026-05-26 to 2026-06-12):
  - Added `GET /api/app/offline-assets` to enumerate the active static root and return file URLs plus byte sizes.
  - Added full/select/app-only download modes, low/high video filtering, estimated size/time display, cache progress messaging, error summaries, and menu Downloaded Contents inspection.
  - Updated `public/sw.js` so selected URLs can be cached on demand, full cached MP4 files can satisfy browser range requests, `_220p` and `_720p` alternates can be used when only one tier is cached, and Childhood Eye Screening HLS assets remain usable offline after download.

- Video subtitle localization (2026-06-11):
  - Added `public/js/videoSubtitles.js` and the app-wide subtitle catalog at `public/video-localization/app-video-subtitles.json`.
  - Expanded VTT subtitle coverage under `public/video-subtitles/app-videos/`.
  - Kept the Childhood Eye Screening subtitle/HLS pilot catalog in `public/video-localization/childhood-eye-screening.json` synchronized with download/cache handling.

- Shared progress, case studies, and My Learning updates (2026-06-02 to 2026-06-04):
  - Added `public/js/lessonProgress.js` and `public/js/lessonCompletionTick.js` for reusable progress storage, row rendering, completion tick rendering, and `arclight:lesson-progress-changed` events.
  - Wired case-study rows to stable progress targets: `caseStudyChatPagePrimary`, `caseStudyFlashcardPagePrimary`, `caseStudyChatPage`, and `glaucomaHistoryCaseStudy`.
  - Expanded case-study chat behavior for primary/intermediate cases and glaucoma history-taking cases while keeping progress reflected in launcher/My Learning rows.

- Responsive/iPad stabilization (2026-05-27 to 2026-06-12):
  - Added many route-specific responsive overrides in `public/style/responsive.css` for dashboard/menu/onboarding/My Learning, case-study chat, videos, workshops, subapps, and tablet/iPad viewport behavior.
  - Current maintenance rule: keep tablet-only CSS targeted to page IDs/classes and recheck phone and desktop after changes.

- QA baseline refresh (2026-06-12):
  - `npm run test:a11y` passes for `143` HTML files.
  - `npm run check-translations` reports `0` missing used keys, `0` damaged strings, `0` exact-English carry-overs, `0` medical homonym violations, and `0` subtitle medical homonym violations.

- iOS/WebKit Fundal white-frame recovery documentation (2026-05-25):
  - Recorded the reusable fix pattern in `agent.md`, `README.md`, and E2E docs.
  - For white/blank flashes at scrollytelling pause or completion frames, generate an exact PNG from the running local app, map it with `settleSnapshotImageByFile` or `completionSnapshotImageByFile`, prewarm it, and show it immediately at the hold point.
  - Avoid previous-frame runtime fallbacks because they mask the blank while causing visible frame regression/stutter.
  - Keep renderer overrides (`iosRendererByFile`) for mask/direction correctness, and use static snapshots for WebKit layer/canvas drops during holds.

- Diabetic Direct Ophthalmoscopy scrollytelling (2026-05-20):
  - Added `public/html/diabeticObservationFundalReflex.html`, `public/html/diabeticPositioningFlightPath.html`, and `public/html/diabeticHowToExamine.html`.
  - Reused `public/js/childhoodFundalPreparation.js` stage-autoplay config for the DO asset folders under `public/scrolly/coreexam/ophths/DO/`.
  - Wired the Direct Ophthalmoscopy nested folder rows in the Diabetic Retinopathy workshop to the new routes and progress targets.

- Diabetic Binocular Indirect Ophthalmoscopy scrollytelling (2026-05-20):
  - Added `public/html/diabeticBioPreparation.html`, `public/html/diabeticBioFundoscopySitting.html`, and `public/html/diabeticBioFundoscopyIndentation.html`.
  - Reused `public/js/childhoodFundalPreparation.js` stage-autoplay config for the BIO asset folders under `public/scrolly/coreexam/ophths/BIO/`.
  - Wired the Binocular Indirect Ophthalmoscopy nested folder rows in the Diabetic Retinopathy workshop to the new routes and progress targets.
  - Hardened pause-before-frame playback so pauses hold the intended frame without white/final-frame flashes, keep bullet captions visible, and use iOS renderer/warmup overrides for BIO pages that are heavy on WebKit.
  - Added bottom `< Previous` / `Next >` controls to the terminal Diabetic scrollytelling pages so the scroll sequence can return to the surrounding workshop flow.

- Fundal scrollytelling documentation refresh (2026-05-15):
  - Added the Childhood Fundal Reflex stage-autoplay route contract to `README.md`, `agent.md`, and the memory bank.
  - Recorded the canonical source files: `public/html/childhoodFundal*.html`, `public/js/config.js`, `public/js/main.js`, `public/js/childhoodFundalPreparation.js`, and `public/style/pages.css`.
  - Documented the verification path: `npm run test:fundal` for shared engine changes, plus manual mobile/desktop checks for route framing, replay, down-arrow controls, title text toggles, final next-page pill visibility, and blank-frame regressions.
  - Re-stated the FR06 guardrail as the stable reference for Fundal route playback/settle behavior.

- Diabetic Retinopathy workshop and Videos-route split (2026-05-08):
  - Moved diabetic demo quiz pages into `public/html/videos.html` under the Interactive Learning `Demo Quizzes` folder.
  - Kept `public/js/diabeticRetinopathyWorkshop.js` as the initializer for the diabetic quiz interactions so `main.js` imports it for both the diabetic workshop route and the Videos route.
  - Added/kept diabetic video pages in `public/html/videos.html` with sources registered in `public/js/videos.js`.
  - The workshop route now jumps to Videos-route diabetic lessons using `data-route="videos"` rows for video pages.
  - Added additional diabetic protocol video assets under `public/videos/Workshop/Diabetic/` and NCD/protocol visual assets under `public/images/learning/Diabetic/Diabetes/NCD/`.
  - Updated the NCD algorithm SVG and protocol page styling/content in the latest `Diabetic14` pass.

- Build cleanup hardening (2026-05-05):
  - `scripts/build.cjs` now supports safer output cleaning on Windows by renaming old output directories to `.build-cleanup-*`, recreating the requested output directory, and falling back to retrying recursive removal if rename is blocked.
  - `.gitignore` ignores `.build-cleanup-*/` and `tmp-codex-build*/`.
  - Build version metadata is written to `version.json` with `versionDate` and `versionSequence`; sequence resolution can use env vars, git first-parent history, or GitHub API fallback.

- Diabetic Retinopathy workshop flow (2026-04-30):
  - Added/expanded workshop lesson sections for introduction, diabetes/retinopathy basics, NCD clinic flow, protocol, and demo quizzes.
  - Added lesson progress tracking through `public/js/diabeticWorkshopProgress.js`.
  - Added structural Previous/Next controls that can move through workshop internal pages and Videos-route lessons, then restore the relevant workshop folder on return.
  - Added video page integration for diabetic workshop videos in `public/js/videos.js`.
  - Added assets for diabetic retinopathy and NCD protocol material under `public/images/learning/Diabetic/`.

- Runtime storage and Playwright isolation (2026-04-30; restored 2026-06-05):
  - `storage/index.cjs` now selects Postgres only when DB URLs are configured and `DISABLE_DB_STORAGE` is not enabled.
  - No DB URL selects `storage/ndjson-storage.cjs`; `DISABLE_DB_STORAGE=1` selects `storage/disabled-storage.cjs`.
  - `playwright.config.js` starts the local E2E web server with `DISABLE_DB_STORAGE=1`.
  - `.env.sample` documents split write/read/admin DB URLs, DB TLS options, telemetry host allowlisting, delete gates, and IPInfo token support.

- accessibility + translation QA baseline (refreshed 2026-08-28):
  - `npm run test:a11y` performs a static audit and currently passes on `146` HTML files.
  - `npm run check-translations` audits referenced HTML/JS keys, damaged strings, fallback-English carry-overs, medical homonym guidance, and subtitle homonym coverage.
  - Current audit result is clean: `0` missing used keys, `0` missing literal keys, `0` damaged strings, `0` exact-English carry-overs, `0` medical homonym violations, and `0` subtitle medical homonym violations.
  - Persistent medical homonym guidance lives in `scripts/i18n-qa-rules.cjs`.

- translation QA sweep (2026-03-26):
  - Replaced hardcoded English in the visual system eye/brain animation with locale-backed copy.
  - Fixed dashboard recommendations so localized subtitles render without async errors, and quick-action routing no longer depends on English button text.
  - Added shared legacy literal fallback coverage for common UI labels such as `Menu` and search aria labels.
  - Restored Eyes-page legacy root alias keys and aligned locale aliases so older tests/pages still translate correctly.
  - Recorded the standing translation QA rules: medical terminology accuracy, formal tone where appropriate, natural UI wording, native-script language names, symbol preservation, and JS/runtime text checks.

- accessibility/i18n attribute sweep (2026-06-26):
  - Bound uncovered static and JS-created labels to existing locale-backed keys for anterior quiz images, PDF/ATOMS images, fundal replay/next controls, embedded back controls, diabetic image lightbox close controls, lesson completion ticks, and the anterior quiz iframe title.
  - Dynamic DOM paths that create translated accessible labels now call `window.I18N?.applyTranslations?.(node)` immediately after insertion.
  - Confirmed `npm run test:a11y` and `npm run check-translations` remain clean after the sweep.

- Interactive Learning external embeds (2026-03-11):
  - Added `Fundal Reflex` and `Trauma` buttons under the Primary section, and `Amsler` under Intermediate on `interactiveLearningPage`.
  - Added matching hidden subpages in `public/html/videos.html` that lazy-load external Netlify apps via `iframe[data-src]`.
  - Kept the existing Videos-route wrapper pattern (same header/container flow and back-button behavior as local subapps such as `Morph` and `Mires`).
  - Normalized Interactive Learning card spacing so all card-to-card gaps match the preferred first-pair spacing.
  - Recorded the key maintenance constraint: Arclight can style the wrapper shell only; cross-origin iframe internals must be changed in the remote app.

- i18n translation policy update (2026-03-02):
  - Added a mandatory symbol-preservation rule for locale files.
  - UI symbols used as button/icon text (for example `☰`, `<`, `×`) must remain unchanged and must not be translated.

- Husky setup cleanup (2026-01-26):
  - Updated root `package.json` `prepare` script from deprecated `husky install` to `husky`.
  - Verified Git hooks path points to `.husky/_` and `pre-commit` runs `lint-staged`.

- Root README script coverage (2026-01-26):
  - Updated `README.md` to document additional `package.json` scripts that are actively available:
    - Playwright E2E/perf (`test:e2e`, `perf:e2e`)
    - Lighthouse CI (`perf:lh`)
    - Translation checks (`check-translations`)
    - Tracking server helper (`start:track`)

- Updated README files to align with current code:
  - Root `README.md`
  - `.github/README.md`
  - `reports/README.md`
  - `security/README.md`
  - `securitytest/README.md`
  - `tests/README.md`
  - `vscode-alanui-launcher/README.md`

## Next Steps

- Keep the clean translation QA baseline by adding i18n keys, locale values, and VTT subtitles at the same time as new user-facing copy.
- Use `npm run check-translations` after locale/subtitle edits and `node scripts/check-translations.cjs --strict-english` when intentionally checking for fallback-English regressions.
- Keep app video subtitle catalogs, VTT folders, and offline-download cache selections synchronized when adding or moving videos.
- Keep full-animation MP4 lesson wiring synchronized across launcher rows, hidden Videos-route page IDs, `VIDEO_PAGE_SOURCES`, `public/videos/FullAnim/` file names, progress targets, and topic-target tests.
- Keep the offline asset manifest flow working across dev and dist: update static paths, catalog matching, video quality filtering, service-worker cache behavior, and menu Downloaded Contents summaries together.
- Continue checking iPad/tablet overrides against phone and desktop layouts, especially for case-study chat, Videos pages, workshops, and subapps.
- Keep diabetic workshop folder/progress state aligned when adding or moving lesson rows.
- When adding/moving diabetic content, update all route owners together: `public/html/diabeticRetinopathyWorkshop.html`, `public/html/videos.html`, `public/js/videos.js`, `public/js/diabeticRetinopathyWorkshop.js`, `public/js/diabeticWorkshopNextFlow.js`, and `public/js/diabeticWorkshopProgress.js`.
- When adding or changing Fundal scrollytelling pages, update the route shell, `config.js`, `main.js` `FUNDAL_REFLEX_SCROLL_ROUTES`, `childhoodFundalPreparation.js` `ROUTE_CONFIG`/`FUNDAL_PAGE_ROUTE_SEQUENCE`, relevant Childhood Workshop mappings, and `.childhood-fundal-scroll-page` CSS together.
- For shared Fundal engine or settle-frame changes, run `npm run test:fundal` where practical and manually recheck Preparation, Examination, Newborn Eyes Open, and the final page-next boundary on mobile and desktop.
- For iOS/WebKit Fundal white-frame regressions, follow the static exact-frame snapshot recovery pattern before changing segment ranges or adding previous-frame fallbacks.
- Keep external embed URLs and their purpose documented when Interactive Learning changes again.
- If a remote embed later blocks framing, switch that module to a local copy or an open-in-new-tab fallback.
- Add translation keys for `Trauma` and `Amsler` if those labels need to be localized instead of staying English-only.
- Keep folder READMEs in sync with future wiring changes (for example if optional routers under `reports/routes/` are re-enabled or if CSP/CORS/CSRF are reintroduced as middleware).
- Regenerate `folderList.txt` whenever large folder structure changes occur.

## Active Decisions and Considerations

- Prefer accurate, code-referenced documentation over aspirational or legacy docs.
- Offline downloads are selected from the server-provided asset manifest; do not maintain separate hand-written all-asset lists unless they are explicit route/category hints.
- Local MP4 playback, subtitle catalogs, HLS fallback metadata, and offline cache selection are one contract for video pages.
- Full-animation lessons should remain ordinary local MP4 video pages unless there is an explicit request to rebuild them as scrollytelling/Lottie routes.
- Shared lesson progress should use `lessonProgress.js` and `lessonCompletionTick.js` before adding route-specific progress/tick logic.
- Case-study progress depends on stable page IDs and `data-target` values; update launcher rows, page IDs, owning JS, My Learning mappings, and CSS together.
- Tablet/iPad responsive patches should stay targeted to affected page IDs/classes in `public/style/responsive.css`.
- Use the existing Videos-route subpage pattern (`data-page`, `data-target`, hidden `.page` blocks, `iframe[data-src]`) when adding more Interactive Learning modules.
- Do not assume parent-page CSS/JS can control embedded external site UI across origins.
- For the Diabetic Retinopathy workshop, use stable `data-target`, `data-lesson`, and `data-folder` values because progress, folder restore, and next-flow routing depend on them.
- For Videos-route diabetic pages, keep `data-target` IDs aligned with hidden `.page` IDs and `VIDEO_PAGE_SOURCES` entries in `public/js/videos.js`.
- Treat no-op storage as the default local behavior unless DB URLs are intentionally configured.
- Treat `.build-cleanup-*` folders as temporary build cleanup leftovers, not source directories.
- Treat the Childhood Fundal Reflex stage-autoplay engine as shared infrastructure across all `childhoodFundal*` routes; route-specific visual fixes should prefer route config before changing global playback behavior.
- Treat static exact-frame snapshots as the preferred iOS/WebKit recovery for fragile Fundal pause/final holds; previous-frame fallbacks are not acceptable because they visibly rewind the animation.
- Preserve FR06 Fundal settle behavior as the baseline unless the user explicitly asks for a behavior change.
- Core Examination PDF lessons use dedicated routes backed by `fundalReflexPdf.html` and `fundalReflexPdf.js`; they use Fundal-style rendered-image viewers rather than browser PDF embeds. Visual Acuity and Front of Eye launch from Primary, while Pupils PEC launches from Primary and Pupils Advanced from Advanced.
- Structural Back navigation replaces the current route/page history entry with its declared parent; Core Examination PDF pages return to their owning lesson page, and Visual Acuity, Pupils, and Front of Eye return to Eyes without revisiting the PDF.

## Important Patterns and Preferences

- When the repo mixes ESM and CJS, document the boundary and the mechanism used to keep tests stable (mocks + `moduleNameMapper`).
- Offline download UX should flow through `languageinstall.js` helpers even when triggered from the menu.
- `public/sw.js` should only synthesize MP4 range responses from a complete cached MP4 response; otherwise let the network handle the range request.
- Add or update localized video subtitles through the JSON catalogs and VTT files, then let `videoSubtitles.js`/`videos.js` attach tracks at runtime.
- For new local MP4 lesson pages, add the hidden `.page`, `VIDEO_PAGE_SOURCES` entry, launcher rows, progress target, offline categorization when needed, and tests in the same change.
- Use `setLessonProgress`, `updateLessonProgressRows`, and `arclight:lesson-progress-changed` for new row progress behavior.
- Media accessibility is now enforced in two layers:
  - runtime labeling in `public/js/mediaA11y.js`
  - static audit enforcement in `scripts/test-a11y.mjs`
- In translation JSON files, preserve icon/symbol values exactly as-is. Do not localize `☰`, `<`, `×` (and equivalent UI symbol tokens).
- For Interactive Learning under `videos.html`, prefer the existing hidden-subpage + lazy iframe pattern over special-case navigation.
- Translation QA must also cover runtime strings inserted by JS, not just static HTML and locale files.
- Reports/admin UI must not force English just to keep column wiring stable; use stable identifiers (`data-col`) plus locale-aware runtime strings instead.
- `scripts/check-translations.cjs` is now the canonical audit entry point for used-key coverage, damaged-string detection, and fallback-English review.
- Keep required legacy root alias keys aligned with scoped keys where older pages/tests still reference those root keys.
- For Interactive Learning under `videos.html`, prefer the existing hidden-subpage + lazy iframe pattern over special-case navigation.
- Diabetic workshop route changes should be checked for structural back behavior from both the workshop home and nested lesson pages.
- Fundal scrollytelling page shells should stay minimal; the JS engine creates the stage DOM inside `.childhood-fundal-prep-list`.

### Product quality implementation — 18 September 2026

- Build: separate shell, optional media and source maps with generated manifests,
  raw/gzip size budgets, preserved URL paths and revision-aware pack retries.
- i18n: Arabic, Persian and Urdu set RTL; English restores LTR. Shared spacing
  uses logical properties and Eyes carousel centering works in either direction.
- Validation: strict incremental JavaScript type checks; seven-size Chromium and
  WebKit matrix, rendered axe checks, offline audio/video project; Lighthouse
  mobile reports and CI gates. Existing animation journeys are now wired into CI.
- Clinical: Spanish/Korean timed safety wording was already corrected. Aligned
  stale broad cues and regenerated matching narration. Human bilingual clinical
  review is explicitly pending in `clinical-review/fundal-es-ko.json`.

- Visual Acuity now has a Full Animation video row directly after its PDF. `visualAcuityFullAnimationVideoPage` uses the supplied 220p/720p pair, the shared dedicated player and English-only narration/captions. The 24 English cues include the user’s revised copy and original scene start times. Nine encoded holds extend playback to 222.93 seconds; mapped captions and narration share that clock without runtime holds. Offline language selection falls back to English for this lesson. The practice graphic holds on the supplied reference scene from 13.0 to 18.6 seconds; later cue times are unchanged.

### Visual Acuity scroll lesson — 23 September 2026

Added `visualAcuityExaminationScrollPage` above Full Animation in Visual Acuity. The shared Fundal stage engine renders 15 numbered Lotties in five sections (4/3/3/1/4); Low Vision uses its root `data.json`. Existing English Full Animation audio/cues drive text and playback; Auto falls back to English. Shared responsive/iOS rendering, replay, forward scroll gating, completion restore, lesson progress, structural Back and core offline assets are included. Source assets remain under `public/scrolly/coreexam/visualacuity/`.

Visual Acuity review adjustments: caption blocks are constrained to the animation width on this scroll page only. The Low Vision hold uses local frame 151, before the woman/chart crossfade begins at 152. Near Vision stage 3 no longer holds at frame 170. Cue va-24 now reads "If the vision improves, it means they need glasses" in the shared script, scroll fallback copy, English VTT and regenerated English narration; audio duration and all cue times remain unchanged.

- 24 September 2026: Restored “If fingers cannot be counted,” and “If movement cannot be seen,” in the shared English Full Animation script, narration and captions and in the Visual Acuity scroll fallback text. Cue boundaries and the 222.93-second video timeline are unchanged.

### Offline follow-up — realdownload04

The offline notice uses the brighter app red. Short video availability text sits outside the action row, below the quality toggle on mobile. Shared PDF download interception prepares cached or online PDFs in a closable dialog and uses file sharing or a separate download context, preserving the installed app window. Physical iPhone Home Screen export still needs a post-deployment check.

### Local-only Pupils Advanced preview — 29 October 2026

The Advanced Pupils scroll page and its dedicated assets are ignored and removed from Git tracking, with local copies retained. Local HTML fragments are injected only for loopback development. Production/distribution serving rejects dedicated assets and redirects the old hash to Pupils. Shared engines load optional local configuration dynamically; fresh clones build without it. See docs/local-only-lessons.md.

### Cataract scrolly artwork revision — 8 November 2026

Cataract now uses complete History Taking actors, speaker-specific bubbles and a speaking-arm gesture; teaching glyphs share a 110-unit size. Examination method scenes reuse the linked detailed scrolly compositions. Visual Acuity has sequential distance/pinhole/near scenes and revised bilingual narration. Authoring and verification details: `docs/cataract-scroll.md`.
