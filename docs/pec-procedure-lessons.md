# Eye Care Procedure scrolly lessons

The procedure catalogue pairs each lesson with the real-life video immediately above it. Lid Hygiene contains two independent lessons. Each lesson uses the shared stage player, a 0.7 second completion pause, separate progress and English, Korean, Urdu and Chichewa narration and captions.

| Parent               | Video key             | Scrolly hash                                       | Stages |
| -------------------- | --------------------- | -------------------------------------------------- | ------ |
| Lid Hygiene          | `clean_eye`           | `#/lidHygiene/cleanEyeScrollPage`                  | 11     |
| Lid Hygiene          | `warm_compress`       | `#/lidHygiene/warmCompressScrollPage`              | 14     |
| Eye Irrigation       | `irrigate_eye`        | `#/eyeIrrigation/irrigateEyeScrollPage`            | 18     |
| Eyelash Removal      | `remove_eyelashes`    | `#/eyelashRemoval/removeEyelashesScrollPage`       | 20     |
| Foreign Body Removal | `remove_foreign_body` | `#/foreignBodyRemoval/removeForeignBodyScrollPage` | 30     |
| Drops & Ointment     | `instil_medication`   | `#/dropsOintment/instilMedicationScrollPage`       | 18     |
| Sight Loss Guidance  | `guide_sight_loss`    | `#/sightLossGuidance/guideSightLossScrollPage`     | 25     |

## Editing a stage

The [storyboard](../scripts/assets/pec-procedures/storyboard.txt) groups each video's individually advanced illustrated stages under section headings. Each row selects an illustrated action and supplies the English caption and Korean line. The [source cue sheet](../scripts/assets/pec-procedures/source-cues.json) keeps the original video seconds and the corresponding Urdu and Chichewa dub lines. The [heading translations](../scripts/assets/pec-procedures/headings.txt) follow the narration language. The lesson clock starts at the first teaching cue. The first Clean an Eye cue begins at 6.70 seconds in the film. Its 16 speech cues share 11 stages. A plus sign before an action joins that cue to the previous stage. The `seconds` field in the cue sheet gives the length of each speech slot independently of the film.

The [art builder](../scripts/lib/pec-procedure-art.cjs) references the original Front of Eye patient, Cataract examiner and Make Eye Pad / Shield materials. It animates gaze, closed lids, gauze, the cotton bud, medicine, forceps and the shield in layers. The [guidance poses](../scripts/lib/pec-guidance-art.cjs) retain the original heads and register the person's hand against the guide's elbow or wrist. The clinical illustrations use registered head, eye and tool layers. Each stage can hold several consecutive speech cues. Each illustration holds its final frame until the learner chooses Next. Refer to the real-life video for the pose, contact point and sequence. Author missing instruments as separate movable pieces in `scripts/lib/pec-procedure-props.cjs` and stage the motion in `scripts/lib/pec-illustrated-actions.cjs`.

For a standing or walking pair, use the Cataract history scene as the full-body reference for the clinician's scrub hem, trouser width and light shoes. Use the original Front of Eye face and neck together for the patient. Compare the two heads at the same display scale before extending either body. At phone width, inspect the planted foot and the passing knee in both halves of the stride. Check that the patient's fingers stay on the guide's elbow or wrist as the guide changes level. In close-ups, inspect the frame where the cloth or instrument first overlaps the face and the frame where it comes to rest. A foreground nose mask can leave a rectangular skin-coloured patch on a cloth placed over the nearer eye.

[Clean an Eye](../scripts/lib/clean-eye-art.cjs) uses the 1169 × 1280 Front of Eye frame. It reuses the Fundal Reflex hand wash, the plain square of gauze in Make Eye Pad / Shield, the original Front of Eye cotton bud and the observation scene’s separate eye and hand layers. Apply supplies the seated conversation, speech bubble and portrait framing. The treated eye is on the viewer’s left. Its nasal corner is on the right, so every cleaning stroke runs towards screen left. Both eyes use the same mirrored artwork and gaze timing. The view moves from the face to the treated eye just before the gauze or finger enters. Keep this framing for each cotton bud pass and replacement. The gauze fold and dip take 7.4 seconds. English follows the spoken demonstration with the opening title removed. All four tracks are synthesised from the cue sheet with the matching Front of Eye voices. The film supplies no audio to the lesson.

For the other six procedures, English uses the original soundtrack. Urdu and Chichewa use the existing PEC source-video dubs. Korean uses the Windows Heami voice, with one utterance per cue. The builder trims the same introduction from all three source tracks, aligns Korean speech to the same timeline and writes WebVTT, the timed script and the track manifest. Each generated lesson folder includes source hashes and the stage-to-source times in `provenance.json`.

The gaze, fluorescein, blue-light, staining and upper-lid eversion sequences also reuse the original panels in the [Front of Eye book artwork](../public/images/pdf/Workshop/CoreExamination/front-of-eye-book). Shared patient and instrument layers resolve to their existing URLs. The offline procedure packs include these dependencies when a learner downloads an individual part.

## Rebuilding and testing

From the repository root on Windows, run:

```powershell
node scripts/build-pec-procedure-lessons.cjs
```

To build only Clean an Eye, run `node scripts/build-pec-procedure-lessons.cjs --lesson=clean_eye`. The full build uses [the examination narrator](../scripts/generate-fundal-narration.py), the Edge speech tools and the local Chichewa MMS model. Set `PYTHON` to the Python executable if it is outside PATH. Add `--art-only` for changes that leave the speech and its timing intact.

The builder uses Sharp and FFmpeg. Set `FFMPEG` if the local narration-tool binary is elsewhere. For a full audio rebuild of the other six lessons, supply the original `procedure-<number>.ur.m4a` and `procedure-<number>.ny.m4a` tracks in `PEC_UR_DUBS` and `PEC_NY_DUBS`. The defaults are `tmp/urdu-mp4-batch` and `tmp/chichewa-mp4-batch`. Korean synthesis needs Microsoft Heami Desktop. With existing delivered audio, `node scripts/build-pec-procedure-lessons.cjs --art-only` rebuilds artwork and timing metadata. Use a full rebuild when narration text, voice or time boundaries change.

The [asset tests](../tests/pec-procedure-scroll.test.js) check the video-to-page mapping, image sizes, frame and cue boundaries, captions and audio hashes. The [browser tests](../tests-e2e/pec-procedure-scroll.spec.js) open each lesson from its video row, visit every stage and check Korean captions, replay, progress and Back. Run them against the build as described in the [authoring guide](./real-life-video-to-scrolly.md).
