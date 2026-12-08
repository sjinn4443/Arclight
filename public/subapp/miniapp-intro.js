(() => {
  const assetRoot = new URL("../", document.currentScript.src);
  const fundal = "subapp/Fundal%20Reflex/assets/case-thumbnails/zero.webp";
  const acd = "images/learning/GlaucomaACD/";
  const normalFundus = "subapp/diabetic/assets/images/diabetic/case-01.webp";
  const pupilArt = "scrolly/coreexam/pupils-advanced/images/";
  const exampleQuestions = [
    {
      label: "Sign",
      prompt: "What can you see?",
      type: "multi",
      options: ["Small red spots", "New vessels"],
      correct: ["Small red spots"],
    },
    {
      label: "Diagnosis",
      prompt: "Which fits the findings?",
      type: "single",
      options: ["Early changes", "No changes"],
      correct: ["Early changes"],
    },
    {
      label: "Action",
      prompt: "What would you do next?",
      type: "single",
      options: ["Routine review", "Refer"],
      correct: ["Routine review"],
    },
  ];
  const preview = (app, frame, alt = "") => [
    "subapp/" + encodeURIComponent(app) + "/assets/guide/" + frame + ".webp",
    alt,
  ];
  const recording = (name, alt) => [
    "guide-previews/" + name + ".webp",
    alt,
    "guide-previews/" + name + ".mp4",
  ];
  const morphRecording = (frame, alt) => [
    ...preview("Morph", frame, alt),
    "subapp/Morph/assets/guide/" + frame + ".mp4",
  ];
  const walkthrough = (app, name, level, steps) => ({
    name,
    level,
    fullPupilStyle: true,
    steps: steps.map(([title, hint, clip, alt]) => {
      const file = `walkthrough-${clip}`;
      const image = preview(app, file, alt);
      return [
        title,
        hint,
        "recording",
        [[...image, image[0].replace(/\.webp$/, ".mp4")]],
      ];
    }),
  });
  const guides = {
    cataractFacilitator: walkthrough(
      "Cataract",
      "Cataract · Facilitators Material",
      "primary",
      [
        [
          "Record the history",
          "Select onset, the affected eyes and whether there is pain or redness. Record age and visual acuity.",
          "history",
          "The history panel records visual loss, symptoms, age and visual acuity.",
        ],
        [
          "Complete the examination checks",
          "Record the pupil, anterior segment and light response findings. The app shows which findings still need an answer.",
          "checks",
          "The examination checks sit below the history and visual acuity controls.",
        ],
        [
          "Compare the fundal reflex",
          "Select the image that matches the fundal reflex. Continue to Back of Eye when the section opens.",
          "reflex",
          "Select a fundal reflex, then compare the available Back of Eye images.",
        ],
        [
          "Review the suggested action",
          "Read the Result after recording the findings. Open the menu for New assessment and MCQ practice.",
          "result",
          "Result appears below the retinal images. The top-right menu opens assessment and practice controls.",
        ],
      ],
    ),
    cataractPrimary: walkthrough(
      "Cataract",
      "Cataract Quiz · Primary",
      "primary",
      [
        [
          "Compare both eyes",
          "Compare the fundal reflex and retinal images for each eye. Read the history as it appears below.",
          "quiz-examine",
          "The case shows both eyes above the patient history.",
        ],
        [
          "Choose a diagnosis",
          "Choose a diagnosis below the history and select Submit Answer. You have two attempts per case.",
          "quiz-answer",
          "The diagnosis list and Submit Answer appear below the history.",
        ],
        [
          "Review your feedback",
          "Read the explanation and use Next to move to the next case. Review your score and answers at the end.",
          "quiz-review",
          "Submitted answers display feedback and case navigation. The final result has a review option.",
        ],
      ],
    ),
    amsler: walkthrough("Amsler", "Amsler", "primary", [
      [
        "Choose the eye",
        "Select RE or LE and use the central fixation point. Use Flash, Red or Diag to change the grid cues.",
        "eye",
        "The eye tabs and grid cue buttons sit above the drawing area.",
      ],
      [
        "Mark the visual defect",
        "Draw what the patient reports. Use the tools for distortion, missing areas or red marks. Open the pen settings to change line width.",
        "mark",
        "The drawing tools mark the Amsler grid for the selected eye.",
      ],
      [
        "Compute and save a report",
        "Use Compute to summarise the marks, then Generate report. Add patient details through the patient information button when needed.",
        "report",
        "The patient information button opens the entry form. Compute enables the report action below the grid.",
      ],
      [
        "Practise or start again",
        "Open the top-right menu for MCQs or New assessment. Earn the Cup by passing the required practice.",
        "menu",
        "The menu under the top-right button lists MCQs, the Cup and New assessment.",
      ],
    ]),
    glaucoma3d: walkthrough("Glaucoma3D", "Glaucoma 3D", "intermediate", [
      [
        "Explore the 3D eye",
        "Drag to rotate the eye. Scroll or pinch to zoom. With the model focused, use arrow keys to rotate and + or − to zoom.",
        "rotate",
        "Dragging the 3D eye exposes different structures.",
      ],
      [
        "Identify optic nerve structures",
        "Select an anatomy label or use Next part. Open the details to compare the optic disc, cup and neuroretinal rim.",
        "anatomy",
        "Select the optic disc label and open its details to see the cup and rim diagram.",
      ],
      [
        "Play glaucoma progression",
        "Use Start progression, the stage buttons or the slider to compare cupping. Use the playback settings for speed or looping.",
        "progression",
        "The playback controls move through the three stages of optic disc cupping.",
      ],
      [
        "Change the view",
        "Open View for Focus nerve, Labels and Reset view. Return to Anatomy to explore the eye again.",
        "view",
        "The View button opens focus, label and reset controls.",
      ],
    ]),
    mires: walkthrough("Mires", "Mires", "intermediate", [
      [
        "Align the Goldmann mires",
        "Move the mires into the centre. Use Separation to bring their inner edges together. Try Blue light + NaFl and Zoom.",
        "align",
        "The separation control changes where the inner edges of the Goldmann mires meet.",
      ],
      [
        "Adjust mire motion",
        "Open Advanced motion to change jitter, sudden movement, drift or mire thickness. Use Reset to restore the controls.",
        "motion",
        "Advanced motion expands the sliders under the main controls.",
      ],
      [
        "Practise IOP readings",
        "Open Newton IOP to choose a reading and check it. Open Variable IOPs to choose a tier and try a new case.",
        "iop",
        "The two IOP panels open from opposite sides of the simulator.",
      ],
      [
        "Use the practice menu",
        "Open the top-right menu for MCQs, the Cup and New training session.",
        "menu",
        "The top-right menu leads to the practice levels and session reset.",
      ],
    ]),
    refract: walkthrough("Refract", "Refract", "intermediate", [
      [
        "Set the patient context",
        "Enter age and record the patient context. Set health and precision using the switches at the top.",
        "context",
        "The age, context and switches are grouped at the top of Refract.",
      ],
      [
        "Enter the current prescription",
        "Record the current lenses for RE and LE. Use Adv to enter cylinder, axis and near addition. Transpose changes the prescription notation.",
        "current",
        "Adv reveals the cylinder and axis entries and the Transpose control.",
      ],
      [
        "Enter objective refraction",
        "Enter objective refraction for both eyes. Record measurement quality or accuracy as available.",
        "objective",
        "The Objective section records both eyes and includes measurement quality controls.",
      ],
      [
        "Review the suggested output",
        "Compare the Output for RE and LE. Open Why these values? to see the rules applied to the entries.",
        "output",
        "Output shows the suggested values and the explanation below them.",
      ],
      [
        "Start a new case",
        "Open the top-right menu for New case and MCQs. The Cup appears in the same menu.",
        "menu",
        "The top-right menu leads to practice and New case.",
      ],
    ]),
    sauron: walkthrough("Sauron", "Sauron", "intermediate", [
      [
        "Sweep and rotate the streak",
        "Drag the sweep handle across the pupil and the rotate handle around it. Compare the direction of the retinoscopic reflex.",
        "streak",
        "The two handles sweep and rotate the retinoscopy streak across the pupil.",
      ],
      [
        "Compare reflex movement",
        "Choose RE or LE. Compare neutral, with and against movement in different cases. Rotate the streak to compare meridians.",
        "reflex",
        "The eye selector and adjacent case arrows let you compare retinoscopic reflexes.",
      ],
      [
        "Change the viewing conditions",
        "Use the reflex colour, gaze, dilation and baby controls. Open Adv for manual eye movement, cataract and nystagmus.",
        "controls",
        "Adv opens additional viewing controls below the main switches.",
      ],
      [
        "Choose a practice case",
        "Select the case name to open Cases or use the arrows to move through them. Read the case note before examining.",
        "cases",
        "The case picker opens from the named case beneath the controls.",
      ],
      [
        "Test yourself",
        "Open the top-right menu for Test me, MCQs and Reset simulator. Use Next in Test me to move to another case.",
        "menu",
        "The top-right menu opens the practice, test and reset controls.",
      ],
    ]),
    discs: walkthrough("Discs", "Discs", "intermediate", [
      [
        "Compare optic disc cases",
        "Choose General discs, Normal cups or Glaucoma sequence. Use the case arrows and the small i to compare the images and read the case description.",
        "cases",
        "The case set buttons and arrows change the selected optic disc.",
      ],
      [
        "Adjust the fundus view",
        "Drag the viewing window. Switch RE or LE, choose Arclight or Holo and adjust field, gaze, dilation, skin tone or cataract.",
        "viewer",
        "The viewing window and optical controls change the appearance of the teaching image.",
      ],
      [
        "Record both eyes in Exam",
        "Open Exam below the viewer. Enter visual acuity, view and disc signs for RE and LE. Switch between General and Glaucoma findings.",
        "exam",
        "The Exam opener reveals both eyes' visual acuity, view and finding controls.",
      ],
      [
        "Read Action and referral",
        "Open Action after recording the findings. Review the suggested next step and open Referral note when available to copy or share it.",
        "action",
        "Action expands below the exam findings and shows the referral tools when available.",
      ],
      [
        "Use the practice menu",
        "Open the top-right menu for image cases, MCQs, guide sections and New assessment.",
        "menu",
        "The menu contains Practice, Guide and Assessment sections.",
      ],
    ]),
    swollenDiscs: walkthrough(
      "Swollen Discs",
      "Swollen Discs",
      "intermediate",
      [
        [
          "Compare disc appearances",
          "Select Normal, Suspicious or Swollen. Compare the disc margin, cup, vessels and any haemorrhage in the example.",
          "compare",
          "Selecting a condition changes the optic disc image and the teaching summary.",
        ],
        [
          "Adjust the fundus view",
          "Drag to inspect the disc. Switch RE or LE and adjust Field or Cataract. Use Phone-size preview where available.",
          "viewer",
          "The scope shows the effect of changing field size and cataract level.",
        ],
        [
          "Read the interpretation",
          "Read the teaching example below the viewer. Compare what changes as you move between conditions.",
          "interpretation",
          "The interpretation panel updates with the selected disc appearance.",
        ],
        [
          "Practise and review",
          "Open the top-right menu for MCQ or Timed sets. In timed practice, choose an appearance and submit it before the countdown ends. Use New training session to reset.",
          "menu",
          "The top-right menu opens the MCQ and timed sets and the training reset.",
        ],
      ],
    ),
    trauma: walkthrough("Trauma", "Trauma", "intermediate", [
      [
        "Select presenting visual acuity",
        "Choose the presenting VA from the list at the top of the calculator.",
        "acuity",
        "The presenting visual acuity selector sits above Risk Factors.",
      ],
      [
        "Record the risk factors",
        "Select the findings recorded in the eye injury assessment. The Ocular Trauma Score estimate updates as you change them.",
        "risk",
        "The risk factor controls update the estimate below the calculator.",
      ],
      [
        "Review or export the result",
        "Read Estimated VA at 6 months. Open Show calculation for the score breakdown. Use Copy result or Export summary.",
        "result",
        "The result panel has a calculation disclosure and copy and export actions.",
      ],
      [
        "Practise or reset the case",
        "Open the top-right menu for MCQs or Reset case. Select i in the app bar for the Ocular Trauma Score guide.",
        "menu",
        "The menu opens practice and case reset, and the information icon opens the score guide.",
      ],
    ]),
    morph: {
      name: "Morph",
      level: "primary",
      fullPupilStyle: true,
      steps: [
        [
          "Move the ophthalmoscope",
          "Drag the ophthalmoscope across the fundus. Release for a steadier view. Select Child to simulate more eye movement.",
          "recording",
          [
            morphRecording(
              "scan-and-mode-scope",
              "The ophthalmoscope moves across the fundus. The view moves more in Child mode.",
            ),
          ],
        ],
        [
          "Compare fields of view",
          "Choose a Field size. Direct ophthalmoscopy shows an upright image. Binocular indirect ophthalmoscopy (BIO) gives a wider, inverted and reversed view.",
          "recording",
          [
            morphRecording(
              "field-scope",
              "Direct 5, Direct 15 and BIO 25 show different field sizes and orientations.",
            ),
          ],
        ],
        [
          "Adjust refraction and cataract",
          "In Direct, use Rx to change magnification. Select 0 to restore the default. Increase Cataract to see blur and loss of contrast.",
          "recording",
          [
            morphRecording(
              "refraction-and-cataract-scope",
              "Rx changes fundus magnification. Increasing the cataract level blurs the fundus and reduces contrast.",
            ),
          ],
        ],
        [
          "Compare fundus conditions",
          "Choose from the list below Rx or the menu at the top right. Compare the normal fundus with Swollen disc, Cupped disc, CRVO and AMD.",
          "recording",
          [
            morphRecording(
              "condition-context",
              "Open the list below Rx or select the top-right menu. Each condition changes the retinal image.",
            ),
          ],
        ],
        [
          "Save your Morph Cup",
          "Try every condition, then open the menu at the top right. Select Save below the conditions to download your certificate.",
          "recording",
          [
            morphRecording(
              "cup-context",
              "Open the top-right menu and find the Cup below the conditions. Save becomes available after trying every condition.",
            ),
          ],
        ],
        [
          "Reset or get help",
          "Open the top-right menu and select New training session twice to reset. Select i for the Quick guide. Use the back arrow to return to your lessons.",
          "recording",
          [
            morphRecording(
              "session-and-help-context",
              "Open the top-right menu to find New training session. The i beside the menu opens the Quick guide.",
            ),
          ],
        ],
      ],
    },
    diabetic: {
      name: "Diabetic Retinopathy",
      level: "advanced",
      steps: [
        [
          "Start with a normal fundus",
          "This is a normal fundus. Find the bright optic disc and the darker macula to its side.",
          "scan",
          [[normalFundus, "Normal fundus"]],
        ],
        [
          "Examine the fundus in order",
          "Start at the optic disc. Follow each upper branch and return to the disc after each one. Follow the lower right branch, return to the disc and follow the lower left branch. Return to the disc before moving to the macula. Look for signs of disease as you go.",
          "fundus-order",
        ],
        [
          "Answer three questions",
          "Pick the signs you see, the diagnosis and what to do next.",
          "example-quiz",
        ],
      ],
    },
    fundal: {
      name: "Fundal Reflex",
      steps: [
        [
          "Set up the exam",
          "Dim the room lights and start about an arm’s length from the patient. Compare the brightness and colour of both reflexes.",
          "lighting",
          [[fundal, "Fundal reflexes in dim light"]],
        ],
        [
          "Move the light",
          "Drag the yellow handle under the eyes. Watch how the reflexes change as you move the light.",
          "recording",
          [
            recording(
              "fundal-light",
              "The yellow light handle moves from one eye to the other. The bright spots move with it.",
            ),
          ],
        ],
        [
          "Change the eyes",
          "Use Colour, Gaze, Dilated and Baby above the eyes. Try Dilated to make both pupils larger. Baby mode shows a smaller pair of eyes.",
          "recording",
          [
            recording(
              "fundal-controls",
              "Dilated and Baby change the size and appearance of the eyes.",
            ),
          ],
        ],
        [
          "Adjust each eye",
          "Open Advanced controls and drag either Pupil slider. You can also use the Lid sliders to change the eyelids.",
          "recording",
          [
            recording(
              "fundal-advanced",
              "Dragging the right eye’s Pupil slider changes that pupil while the other stays the same.",
            ),
          ],
        ],
        [
          "Choose a condition",
          "Tap the case name to open the list. Pick a case and watch the reflexes change. Use the arrows to move between cases.",
          "recording",
          [
            recording(
              "fundal-cases",
              "Opening the case list and choosing a new case changes the eyes.",
            ),
          ],
        ],
        [
          "Try a quiz",
          "Open the menu and choose Primary, Intermediate or Advanced to start a quiz.",
          "recording",
          [
            recording(
              "fundal-quiz",
              "The menu opens and the cursor chooses the Primary quiz.",
            ),
          ],
        ],
      ],
    },
    glaucoma: {
      name: "Glaucoma",
      steps: [
        [
          "Choose the eye and record pressure",
          "Choose RE for the right eye or LE for the left. Select the measured eye pressure under IOP or record what you felt under Palp. Then choose the disc picture that matches.",
          "recording",
          [
            recording(
              "glaucoma-inputs",
              "The cursor selects an IOP reading, the closest cup-to-disc ratio and a risk factor.",
            ),
          ],
        ],
        [
          "Compare the optic disc",
          "Pick the picture that best matches the cup and choose the disc size. Tap i for help choosing the size.",
          "live-preview",
          [
            preview(
              "Glaucoma",
              "disc",
              "The optic disc choices, the selected cup size and the disc size buttons.",
            ),
          ],
        ],
        [
          "Add the other findings",
          "Record any disc signs, field or pupil changes and the patient’s visual acuity. Tick any risk factors you know about.",
          "live-preview",
          [
            preview(
              "Glaucoma",
              "findings",
              "The controls for disc signs, fields, pupils, visual acuity and risk factors.",
            ),
          ],
        ],
        [
          "Read the result",
          "Find the pressure and cup size in the grid. Read the result below it or choose Report for a summary.",
          "recording",
          [
            recording(
              "glaucoma-result",
              "The grid and the result for the selected eye, followed by the Report.",
            ),
          ],
        ],
        [
          "Try a quiz",
          "Open the menu to find the quizzes by level.",
          "live-preview",
          [preview("Glaucoma", "quiz", "The menu with the quiz levels.")],
        ],
      ],
    },
    squint: {
      name: "Squint Palsy Simulator",
      steps: [
        [
          "Choose a palsy",
          "Open the menu and expand a level under Alignment / palsy to choose a preset. Tap i on the main screen for the quick guide.",
          "live-preview",
          [
            preview(
              "Squint",
              "presets",
              "Preset search and levels under Alignment / palsy in the menu.",
            ),
          ],
        ],
        [
          "Move the eyes with the trackpad",
          "Turn on Gaze above the eyes. Drag the yellow point on the Gaze tracker to change where the eyes look. The muscle labels show which muscles are active.",
          "recording",
          [
            recording(
              "squint-gaze",
              "The gaze point moves across the trackpad, the eyes follow and the active muscle labels change.",
            ),
          ],
        ],
        [
          "Cover either eye",
          "Select RE or LE above the eyes to cover that eye. Watch the other eye. Select the same button again to uncover it.",
          "recording",
          [
            recording(
              "squint-cover",
              "The RE and LE cover controls hide and uncover the eyes in turn.",
            ),
          ],
        ],
        [
          "Change the signs",
          "Select Adv to open more controls. Drag an Upper lid slider to show a drooping lid. Use the switches above the sliders to add symptoms such as pain.",
          "recording",
          [
            recording(
              "squint-signs",
              "The Adv panel opens and the Upper lid slider changes the simulated eyelid.",
            ),
          ],
        ],
        [
          "Check your answer",
          "Read Pattern and Observations below the eyes. Choose Test Me from the menu to hide the answer until you tap Show, or open an MCQ to try a quiz.",
          "live-pair",
          [
            preview("Squint", "test-me", "The Test Me button in the menu."),
            preview(
              "Squint",
              "result",
              "The Results panel with Pattern and Observations.",
            ),
          ],
        ],
      ],
    },
    fields: {
      name: "Fields",
      level: "intermediate",
      steps: [
        [
          "Mark what the patient can see",
          "Tap the centre or a corner for either eye. Each tap moves from Seen to Suspect to Absent. Use Mark all seen to fill any points you have left blank. The result updates as you go.",
          "recording",
          [
            recording(
              "fields-entry",
              "The cursor marks points for both eyes and the result updates to match the field pattern.",
            ),
          ],
        ],
        [
          "Add context",
          "Open Context to record when the symptoms started and any warning signs. Use the RAPD switch between the two fields if the patient has an RAPD.",
          "live-preview",
          [
            preview(
              "Fields",
              "context",
              "The Context panel with controls for symptoms and onset.",
            ),
          ],
        ],
        [
          "See what the pattern suggests",
          "Your choices update the result. In this example, the patient cannot see the outer half of either field. Visual Pathway marks the place that may explain the pattern. Use Simple or Advanced to change the wording.",
          "live-pair",
          [
            preview(
              "Fields",
              "result",
              "Result showing outer-half loss in both eyes.",
            ),
            preview(
              "Fields",
              "pathway",
              "Visual Pathway highlighting where the two optic nerves cross.",
            ),
          ],
        ],
        [
          "Find the teaching cards",
          "Open the menu and select Teaching cards below the quiz levels. Scroll through the cards to see possible conditions for each field pattern and where the problem may be.",
          "recording",
          [
            recording(
              "fields-teaching",
              "The menu opens, Teaching cards is selected and the field patterns and possible conditions appear.",
            ),
          ],
        ],
      ],
    },
    rapd: {
      name: "Swinging Light Test",
      level: "intermediate",
      steps: [
        [
          "Light in one eye affects both pupils",
          "The retina senses light. The optic nerve carries the signal to the brainstem. The brainstem sends a signal back to make both pupils smaller.",
          "rapd-pathway",
          [
            [
              pupilArt + "reflex-base.webp",
              "Diagram showing how the brain sends a signal to both pupils",
            ],
            [pupilArt + "reflex-afferent.webp", ""],
            [pupilArt + "reflex-efferent.webp", ""],
          ],
        ],
        [
          "Compare both responses",
          "Move the light from the left eye to the right eye. Both pupils stay small in the normal response. With a right RAPD, both pupils get bigger when the light reaches the right eye.",
          "rapd-compare",
          [["guide-previews/rapd-face.webp", ""]],
        ],
      ],
    },
    acdTest: {
      name: "Anterior Chamber Depth Test",
      level: "primary",
      steps: [
        [
          "Examine both eyes",
          "Drag the light in from each temple and look for a shadow near the nose. The patient faces you, so their right eye is on your left.",
          "recording",
          [
            recording(
              "acd-side-light",
              "Arclight shines across the front of an eye from the temple side.",
            ),
          ],
        ],
        [
          "Choose and submit",
          "Choose Right eye, Left eye or Neither eye and select Submit answer to check your choice. Select Next case to continue. After four cases, you can see your score and try again.",
          "acd-test-answer",
        ],
      ],
    },
    acd: {
      name: "Anterior Chamber Depth",
      steps: [
        [
          "Why check the depth?",
          "If the space in front of the iris is shallow, the drainage angle may be narrow and more likely to close.",
          "acd-depth",
          [
            [acd + "normal.webp", "Deep anterior chamber cross-section"],
            [acd + "shallow.webp", "Shallow anterior chamber cross-section"],
          ],
        ],
        [
          "Use one Arclight",
          "The patient faces you, so their right eye is on your left. Shine Arclight from the temple towards the nose, one eye at a time.",
          "recording",
          [
            recording(
              "acd-side-light",
              "One Arclight shines across the front of the eye from the temple towards the nose.",
            ),
          ],
        ],
        [
          "Look for a shadow",
          "The patient's left eye is on your right. In this example, look for a crescent-shaped shadow on the iris near the nose in that eye.",
          "recording",
          [
            recording(
              "acd-shadow",
              "The patient's right eye is on the left of the preview. The patient's left eye on the right shows a shallow chamber with a shadow near the nose.",
            ),
          ],
        ],
      ],
    },
  };

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const controls = (text, className, action) => {
    const node = make("button", className, text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  };

  function drawFundusOrder(visual) {
    const target = make("div", "miniapp-fundus-target");
    const image = make("img");
    image.src = new URL(normalFundus, assetRoot).href;
    image.alt = "Normal fundus with branches traced from the optic disc";
    target.append(image);
    target.insertAdjacentHTML(
      "beforeend",
      `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <marker id="miniapp-fundus-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
            <path d="M0 0L4 2.5L0 5Z" fill="currentColor" stroke="none"/>
          </marker>
        </defs>
        <g marker-end="url(#miniapp-fundus-arrow)" stroke-dasharray="1 4.5">
          <path d="M55 50Q49 29 31 19"/><path d="M55 50Q68 29 83 23"/>
          <path d="M55 50Q62 70 77 83"/><path d="M55 50Q48 73 30 83"/><path d="M55 50H24"/>
        </g>
        <circle cx="55" cy="50" r="5"/>
      </svg>
    `,
    );
    const dot = make("i", "miniapp-fundus-track");
    dot.setAttribute("aria-hidden", "true");
    target.append(dot);
    const steps = make("ol", "miniapp-fundus-sequence");
    for (const label of [
      "Upper branch → disc → next upper branch",
      "Lower right → disc → lower left",
      "Back to the disc → macula",
    ]) {
      steps.append(make("li", "", label));
    }
    visual.append(target, steps);
  }

  function drawQuizExample(visual, questions) {
    const answers = [];
    questions.forEach(({ label, prompt, options, type, correct }) => {
      const card = make("div", "miniapp-example-question");
      card.append(make("strong", "", label), make("p", "", prompt));
      options.slice(0, 2).forEach((option) => {
        const row = make("span", "miniapp-example-option");
        row.dataset.type = type;
        const selected = correct.includes(option);
        if (selected) row.dataset.demoChoice = "selected";
        const marker = make(
          "i",
          "miniapp-example-mark",
          type === "multi" ? "✓" : "●",
        );
        marker.setAttribute("aria-hidden", "true");
        answers.push({ marker, selected });
        row.append(marker, make("span", "", option));
        card.append(row);
      });
      visual.append(card);
    });
    if (
      !answers.length ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const cursor = make("i", "miniapp-demo-cursor miniapp-example-cursor");
    cursor.setAttribute("aria-hidden", "true");
    visual.append(cursor);
    requestAnimationFrame(() => {
      if (!cursor.isConnected) return;
      const bounds = visual.getBoundingClientRect();
      const step = 1080;
      const duration = answers.length * step + 360;
      const frames = [{ opacity: 0, offset: 0 }];
      for (const [index, { marker, selected }] of answers.entries()) {
        const box = marker.getBoundingClientRect();
        const x = box.left + box.width / 2 - bounds.left;
        const y = box.top + box.height / 2 - bounds.top;
        const time = index * step;
        const place = (at, scale = 1) => ({
          opacity: 1,
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          offset: (time + at) / duration,
          easing: "ease-in-out",
        });
        frames.push(place(470), place(670));
        if (selected) {
          frames.push(place(760, 0.72));
          marker.animate(
            [{ color: "transparent" }, { color: "#000", borderColor: "#000" }],
            { delay: time + 760, duration: 110, fill: "forwards" },
          );
        }
        frames.push(place(900));
      }
      frames.push({ ...frames.at(-1), opacity: 0, offset: 1 });
      cursor.animate(frames, { duration, fill: "both" });
    });
  }

  function drawRapdComparison(visual, [[path]]) {
    const faces = make("div", "miniapp-rapd-comparison");
    for (const [type, label] of [
      ["normal", "Normal response"],
      ["rapd", "Right RAPD"],
    ]) {
      const figure = make("figure", `miniapp-rapd-example is-${type}`);
      const frame = make("div", "miniapp-rapd-face");
      frame.setAttribute("aria-hidden", "true");
      const image = make("img");
      image.src = new URL(path, assetRoot).href;
      image.alt = "";
      const light = make("i", "miniapp-rapd-light");
      frame.append(
        image,
        make("i", "miniapp-rapd-iris is-right"),
        make("i", "miniapp-rapd-iris is-left"),
        light,
      );
      figure.append(frame, make("figcaption", "", label));
      faces.append(figure);
    }
    visual.append(faces);
  }

  function drawRecording(visual, [posterPath, label, clipPath], loop) {
    const poster = make("img");
    poster.src = new URL(posterPath, assetRoot).href;
    poster.alt = label;
    visual.append(poster);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const video = make("video");
    video.src = new URL(clipPath, assetRoot).href;
    video.poster = poster.src;
    video.dataset.preventAutoFullscreen = "true";
    video.setAttribute("aria-label", label);
    video.autoplay = !loop || !document.hidden;
    video.muted = true;
    video.playsInline = true;
    video.loop = loop;
    if (loop) {
      video.setAttribute("aria-hidden", "true");
      video.addEventListener(
        "playing",
        () => {
          video.dataset.ready = "";
        },
        { once: true },
      );
    }
    video.addEventListener("error", () => video.remove(), { once: true });
    visual.append(video);
  }

  function drawDemo(visual, scene, images) {
    visual.dataset.scene = scene;
    visual.querySelector("video")?.pause();
    visual.replaceChildren();
    if (scene === "rapd-compare") return drawRapdComparison(visual, images);
    if (scene === "acd-test-answer") {
      const choices = make("div", "miniapp-acd-choices");
      choices.append(make("strong", "", "Which eye has a shallow chamber?"));
      for (const label of ["Right eye", "Left eye", "Neither eye"]) {
        const option = make("span", "");
        option.append(make("i", ""), make("span", "", label));
        choices.append(option);
      }
      const actions = make("div", "miniapp-acd-actions");
      actions.append(
        make("span", "miniapp-acd-submit", "Submit answer"),
        make("span", "miniapp-acd-next", "Next case"),
      );
      choices.append(
        actions,
        make(
          "span",
          "miniapp-acd-result",
          "Correct. Neither eye shows a shadow.",
        ),
      );
      visual.append(choices);
      return;
    }
    if (scene === "recording") return drawRecording(visual, images[0], true);
    if (scene === "fundus-order") return drawFundusOrder(visual);
    if (scene === "example-quiz")
      return drawQuizExample(visual, exampleQuestions);
    for (const [index, [path, alt]] of images.entries()) {
      const img = make("img");
      img.src = new URL(path, assetRoot).href;
      img.alt = alt;
      if (scene === "acd-depth") {
        const figure = make("figure", "miniapp-acd-figure");
        figure.append(
          img,
          make(
            "figcaption",
            "",
            index === 0 ? "Deep chamber" : "Shallow chamber",
          ),
        );
        visual.append(figure);
      } else {
        visual.append(img);
      }
    }
    if (scene !== "scan") return;
    const pointer = make("i", "miniapp-intro__pointer");
    pointer.setAttribute("aria-hidden", "true");
    visual.append(pointer);
  }

  function open(key, { dialog, onBack, onClose, onStart, level } = {}) {
    const guide = guides[key];
    if (
      !guide ||
      (dialog && !dialog.isConnected) ||
      document.querySelector(".miniapp-intro[open]")
    ) {
      return;
    }
    const temporary = !dialog;
    dialog ??= make("dialog");
    if (temporary) document.body.append(dialog);
    dialog.classList.add("miniapp-intro");
    dialog.classList.add("miniapp-intro--full-pupil");
    dialog.classList.toggle(
      "miniapp-intro--fixed-preview",
      guide.fullPupilStyle === true,
    );
    dialog.dataset.level = level || guide.level || "primary";
    const id = dialog.id || "miniapp-intro";
    dialog.id = id;
    dialog.setAttribute("aria-labelledby", id + "-title");
    dialog.setAttribute("aria-describedby", id + "-hint");
    const name = make("p", "miniapp-intro__name", guide.name);
    const dots = make("div", "miniapp-intro__dots");
    dots.setAttribute("role", "img");
    const visual = make("div", "miniapp-intro__visual");
    const title = make("h2");
    const hint = make("p", "miniapp-intro__hint");
    title.id = id + "-title";
    title.setAttribute("aria-live", "polite");
    hint.id = id + "-hint";
    let step = 0;
    const back = controls("Back", "miniapp-intro__back", () => {
      if (step > 0) render(step - 1);
      else {
        dialog.close();
        onBack?.();
      }
    });
    const next = controls("Next", "miniapp-intro__next", () => {
      if (step < guide.steps.length - 1) render(step + 1);
      else {
        dialog.close();
        onStart?.();
      }
    });
    next.autofocus = true;
    const actions = make("div", "miniapp-intro__actions");
    actions.append(back, next);
    const stepCounter = make("p", "miniapp-intro__step");
    dots.removeAttribute("role");
    dots.setAttribute("aria-hidden", "true");
    const copy = make("div", "miniapp-intro__copy");
    title.removeAttribute("aria-live");
    copy.setAttribute("aria-live", "polite");
    copy.append(stepCounter, title, hint);
    dialog.replaceChildren(name, dots, visual, copy, actions);

    function render(index) {
      step = index;
      const [heading, copy, scene, images = []] = guide.steps[index];
      title.textContent = heading;
      hint.textContent = copy;
      const fallback = `Step ${step + 1} of ${guide.steps.length}`;
      const counter =
        window.I18N?.t?.("cataractQuiz.stepOf", fallback, {
          step: step + 1,
          total: guide.steps.length,
        }) || fallback;
      stepCounter.textContent = counter;
      dots.replaceChildren(
        ...guide.steps.map((_, i) =>
          make("span", i === step ? "is-current" : ""),
        ),
      );
      dialog.dataset.scene = scene;
      drawDemo(visual, scene, images);
      next.textContent = step === guide.steps.length - 1 ? "Start" : "Next";
      window.I18N?.applyTranslations?.(dialog);
    }

    const lifecycle = new AbortController();
    const { signal } = lifecycle;
    window
      .matchMedia("(prefers-reduced-motion: reduce)")
      .addEventListener("change", () => render(step), { signal });
    document.addEventListener(
      "visibilitychange",
      () => {
        const video = visual.querySelector("video");
        if (document.hidden) video?.pause();
        else video?.play().catch(() => {});
      },
      { signal },
    );
    dialog.addEventListener(
      "close",
      () => {
        lifecycle.abort();
        visual.querySelector("video")?.pause();
        if (temporary) dialog.remove();
        onClose?.();
      },
      { once: true },
    );
    if (onBack) {
      dialog.addEventListener(
        "cancel",
        (event) => {
          event.preventDefault();
          dialog.close();
          onBack();
        },
        { signal },
      );
    }
    render(0);
    dialog.showModal();
    return dialog;
  }

  window.ArclightMiniappIntro = { open };
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-miniapp-intro-open]");
    if (trigger) {
      open(trigger.dataset.miniappIntroOpen, {
        onClose: () => trigger.focus({ preventScroll: true }),
      });
    }
  });
  if (window.top === window && document.body.dataset.miniappIntro) {
    const key = document.body.dataset.miniappIntro;
    open(key, {
      onBack:
        key === "fields"
          ? () =>
              window.location.assign("../../#videos/interactiveLearningPage")
          : undefined,
      onStart:
        key === "fields"
          ? () => window.dispatchEvent(new Event("arclight:fields-start"))
          : undefined,
    });
  }
})();
