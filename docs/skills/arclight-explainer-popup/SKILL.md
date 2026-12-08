---
name: arclight-explainer-popup
description: Create or revise a step-by-step Arclight page or app explainer popup, including requests for a 설명 팝업. Match the Full Pupil App intro in videos/fullPupilAppPage and demonstrate the target's user-facing functionality with short British English copy.
---

# Arclight explainer popup

Use this workflow for the walkthrough a learner sees before using a page or app, or opens from its help control. Apply the target's own requirements to information cards, confirmation dialogs and answer forms.

## 1. Check the reference and inventory the target

Open `/#videos/interactiveLearningPage`, expand **Pupil App** and open **Full Pupil App**. Inspect the six-step intro over the live room and the CSS and controller that produce it.

- [Markup](../../../public/html/videos.html#L9216) for the native intro dialog, demo panel, step copy and actions.
- [Styles](../../../public/style/fullPupilLesson.css#L175) for the shell, typography, demos and reduced-motion fallback.
- [Step data and controller](../../../public/js/fullPupilLesson.js#L18) for the actual example copy, navigation and route lifecycle.
- [Reference assets](../../../public/images/full-pupil) for the original room and tool artwork and the intro-specific WebP crops and layers.

Open the target through its normal launcher and inspect its source, default state and conditional states. Record each user-facing feature as `feature | available when | gesture or control | visible result | walkthrough step`. Include the starting controls, reversible toggles, modes, navigation, conditional tools, supported gestures and keyboard alternatives. If the app has a submission flow, include checking answers, feedback, next case, results and retry or reset as available. Use the target's actual terms and behaviour. Group variants that use the same gesture and have the same effect. Show representative data for repeated cases while covering every distinct workflow.

For a batch identified by screenshots, map each visible row to its `data-target` and launch level before making changes. Treat two rows with different targets, such as Cataract Facilitators Material and Cataract Quiz · Primary, as separate walkthroughs. Check the actual route for availability and record which entry point to test.

Build a short storyboard in the order a user works. Aim for five steps or fewer and cap the popup at six. Lead with how to operate the screen, demonstrate the essential actions and observations, then show completion and what happens next. Group related features in one step with sequential frames or brief captions. Show each feature's action and visible result. State alternative inputs alongside a shared result. Use the existing help panel for reference material that needs a longer explanation.

| Full Pupil App step   | What the demo shows                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Click on the circles  | Real room with a pointer, before and after frames and one caption per hotspot. Shows zoom, glasses, room lights, Arclight and the clipboard. |
| Examine pupils        | Three ordered tasks highlighted in turn.                                                                                                     |
| Observation           | Pointer selects the eye hotspot and the room view switches to the pupil close-up.                                                            |
| Direct light response | Held Arclight and layered pupils show where the beam lands and how the lit pupil changes.                                                    |
| Swinging light test   | The same scene shows the beam moving across the eyes and where to watch.                                                                     |
| Submit answers        | A compact copy of the clipboard shows signs, diagnosis, action and the submit control.                                                       |

Use this example for the teaching order and visual treatment. For each new target, check the whole inventory, including functionality that the reference intro leaves implicit, such as case navigation and result review.

## 2. Write the step copy

- Use plain British English, sentence case and the app's visible control labels. Use British spellings such as `colour` and `centre`. Omit the Oxford comma. Split a list if that makes it easier to read.
- Keep headings to a short action or established task name, typically two to five words. Use one to three short sentences for the hint. Describe the gesture, where to do it and what to look for. Keep one idea per sentence. Retain details that affect what to do or what to observe, such as a required hold time.
- Use the established medical or instrument term where it helps the learner, such as `ophthalmoscope`, `fundus`, `field of view` or `refraction`. Keep the surrounding sentence simple and expand an unfamiliar abbreviation on first use where useful. Preserve visible control names. Use `Select` when a control supports more than one input method. Use `Tap`, `Click`, `Drag` or `Press` when that specific interaction matters.
- Keep preview captions to one brief action or result. Use a consistent pattern if a loop cycles through controls. Full Pupil uses `0.76rem` text at weight `650` for those captions. Keep visible preview text as HTML so it stays crisp and can use the target's existing localisation path.
- Keep `Step n of N`, `Back`, `Next` and `Start`. Use the real app name as the small label. Avoid an extra welcome paragraph, promotional copy and instructions already clear from the button labels.

Reference copy includes “Choose the signs, diagnosis and action.” and “Select the white circle beside the eye to zoom in. Compare the colour, size and shape of both pupils.”

## 3. Match the shell and level colours

Reuse the target's existing walkthrough controller when it supports the flow. Hosted mini-apps can register their guide with `ArclightMiniappIntro` and use the host's existing open and return hooks. Its stock stylesheet has its own geometry and typography. Scope the Full Pupil presentation to the requested popup and keep the shared controller where practical. [Shared mini-app guide](../../../public/subapp/miniapp-intro.js) · [Host wiring](../../../public/js/experimentalMiniAppNotice.js)

Compare the rendered result with `.full-pupil-intro`. Keep the section order **app name → progress dots → demo → step counter → step heading → hint → actions**. Use the Arclight `--font-family` stack for dialog text. Use `0.875rem` white action labels at weight `700` with the browser's form-control family, Arial in Chromium on Windows. Confirm the computed styles in the host app. [Base typography](../../../public/style/base.css#L5)

| Part     | Full Pupil App values                                                                                                                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dialog   | Centred white card, `width: min(27rem, calc(100% - 2rem))`, `max-height: calc(100dvh - 2rem)`, padding `clamp(1rem, 5vw, 1.6rem)`, radius `1.65rem`, shadow `0 14px 40px #0004`, ink `#182430`                         |
| Backdrop | `#17130d91` with `blur(3px)`                                                                                                                                                                                           |
| App name | Start-aligned, `0.8rem`, weight `650`, `#586577`                                                                                                                                                                       |
| Dots     | Centred, one per step, gap `0.38rem`, margin `0.7rem 0 1.05rem`. Inactive `0.44rem` square in `#d5dbe1`, current `1.5rem` wide in the level accent. Both use radius `0.5rem`.                                          |
| Demo     | Centred, `width: min(100%, 16.5rem)`, `min-height: 12.75rem`, bottom margin `1rem`, padding `0.9rem`, radius `1.1rem`, `1px solid #d9e0e8`, background `#f4f7fa`. Grow to fit the scene.                               |
| Copy     | Centred. Step counter `0.74rem`, weight `750`, darker level ink. Heading `1.25rem`, bold, margin `0.35rem 0 0.4rem`. Hint `0.9rem`, line-height `1.4`, `#4f5d6d`.                                                      |
| Actions  | `3fr 5fr` grid, gap `0.6rem`, top margin `1.25rem`. Buttons at least `2.75rem` high, padding `0.5rem 0.85rem`, radius `2rem`. Back fills `#64748b`. Next and Start take the level's button fill. All labels are white. |

Take the level from the target's route, tier configuration or active workshop context. Resolve it at open time so an app with multiple launchers follows the active tier. Keep the Full Pupil red treatment as the fallback for an untiered target with no owner accent. Scope the palette to the popup.

| Tier         | Progress accent  | Next and Start fill | Step counter on white |
| ------------ | ---------------- | ------------------- | --------------------- |
| Primary      | `#15e115` green  | `#15e115`           | `#176821`             |
| Intermediate | `#ff7a00` orange | `#a84c00`           | `#934400`             |
| Advanced     | `#e41e26` red    | `#e41e26`           | `#b51a22`             |

Use the bright accent for the active progress pill and an illustrated current action where useful. Keep the bright Primary fill on Next and Start and add a small dark shadow behind those white labels for legibility. Use the darker ink for small step text. Keep the surfaces and explanatory text neutral. Keep real app status, clinical marks and artwork in their original colours. The progress accents match [existing Arclight tier colours](../../../public/style/responsive.css#L7261).

## 4. Build the previews from the app

- Inspect the app's existing art and the repo's [graphics guidance](../../../agent.md#graphics-and-illustration-read-before-artwork-work) first. Reuse real UI, source artwork, layers or clean crops. Capture the app's actual before and after states if it renders them on a canvas. Preserve proportions, laterality, labels and the relationship between the pointer and the response. Keep assets local, using optimised WebP for raster scenes and the target's existing asset pipeline.
- Match the framing to the teaching point. **Show what changes** with a close-up of the scope, model, grid or image and the control that drives the change, as in Morph steps 1–3. **Show where to click** with the actual launch screen, the pointer on the opener and the target in the opened menu or dialog, as in Morph steps 4–6. Include the app bar or neighbouring controls as landmarks. Use the action and destination together in the reduced-motion still when location matters.
- Capture the target through its normal entry so the demo shows the embedded chrome the learner sees. Keep previews illustrative and the real controls in the underlying app. For a graded quiz, use generic example choices and feedback to demonstrate the controls while keeping scored answers private.
- When motion teaches the action, show **approach → input → visible response → hold**. Use the reference's dark pointer with light edge when the hit point needs emphasis. Align its tip to the actual target. Use a small tap scale change, then hold on the resulting state long enough to read it. Synchronise frame changes, pointer position and captions on a single timeline. Favour CSS keyframes or the app's existing scene renderer.
- The reference uses a 15s loop for five controls, a 4s before-and-after observation, 8s and 6.4s for the two light demos and a 10s answer demo. Use the appropriate timing for the target. Keep the scene on its current step while the loop runs. Pause or tear down previews when hidden, when the popup closes and when the user leaves the route.
- For `prefers-reduced-motion: reduce`, show a useful still or a labelled before-and-after pair. Keep the actions and results available in the step copy, captions or an accessible description. Keep decorative pointers and duplicate previews out of the accessibility tree. Preserve the target's localisation and offline loading paths where supported.

## 5. Wire and verify the walkthrough

Keep one step list as the source for titles, hints, preview keys and step count. Generate the dots and counter from that list. Use a labelled modal dialog with the current step heading and hint, a polite update for step changes and visible keyboard focus. Keep focus inside while open. `Next` advances one step, `Back` goes back one step and the final `Start` closes the walkthrough and focuses the first relevant app control. For a quiz, Start invokes its existing start action and an active saved run follows the existing resume path. Later steps should restart their preview from the beginning when revisited.

For a launch intro, open at step one after the target is ready. First-step `Back` returns to the launcher's normal destination. For a help-triggered popup, open from that control and let first-step `Back` return to it. Handle Escape and route changes through the target's modal lifecycle. Restore focus to a live opener or appropriate control on dismissal. Preserve the app's existing resume, progress and return behaviour. Opening and browsing the guide should leave live app state intact.

Before handing off the implementation, check the following through the real entry point.

- **Coverage**. Every distinct feature has a visual and the copy explains how to use it, including conditional and completion paths. Follow the walkthrough in the live app and confirm the shown actions and results match reality.
- **Visual parity**. Compare with Full Pupil at `360 × 740` and a desktop viewport. Verify the shell, computed typography, tier colours, active progress pill and button layout. Check every step for clipping, readable captions and reachable actions. On shorter screens and at text zoom, allow vertical scrolling if needed to keep actions reachable.
- **Motion and assets**. Watch a complete loop for each animated step at actual size. Check timing, pointer contact, the response and the static reduced-motion state. Verify images load and applicable offline assets are available.
- **Interaction**. Check pointer, touch and keyboard entry, first-step Back, middle-step Back and Next, Start, Escape, focus, route exit and reopening. Confirm progress indicators match the current step and the app still works as before.
