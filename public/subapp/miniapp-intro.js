(() => {
  const assetRoot = new URL("../", document.currentScript.src);
  const fundal = "subapp/Fundal%20Reflex/assets/case-thumbnails/zero.webp";
  const acd = "images/learning/GlaucomaACD/";
  const normalFundus = "subapp/diabetic/assets/images/diabetic/case-01.webp";
  const pupilArt = "scrolly/coreexam/pupils-advanced/images/";
  const preview = (app, frame, alt = "") => [
    "subapp/" + encodeURIComponent(app) + "/assets/guide/" + frame + ".webp",
    alt,
  ];
  const recording = (name, alt) => [
    "guide-previews/" + name + ".webp",
    alt,
    "guide-previews/" + name + ".mp4",
  ];
  const guides = {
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
          "Use RE or LE above the eyes to cover the right or left eye. Watch how the uncovered eye moves.",
          "live-preview",
          [
            preview(
              "Squint",
              "cover",
              "The two eyes with RE and LE cover controls above them.",
            ),
          ],
        ],
        [
          "Change the signs",
          "Try Dilated or Baby above the eyes. Open Adv to add signs and symptoms, such as a drooping lid or pain.",
          "live-preview",
          [
            preview(
              "Squint",
              "signs",
              "The switches above the eyes and the open Adv panel.",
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
          "Use Teaching cards or try a quiz",
          "Open the menu and choose Teaching cards to match field patterns to possible problems along the visual pathway. Choose an MCQ set from the same menu to practise.",
          "live-preview",
          [
            preview(
              "Fields",
              "teaching",
              "A teaching card with example fields and the affected part of the visual pathway.",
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
          "Why both pupils get bigger",
          "One eye sends a weaker light signal. When you move the light from the better eye to that eye, both pupils get bigger. Watch both pupils as you swing the light.",
          "rapd-swing",
          [
            [
              pupilArt + "swing-rapd-dark.webp",
              "Patient with an RAPD in their right eye",
            ],
            [pupilArt + "swing-rapd-lit-0.webp", ""],
            [pupilArt + "swing-rapd-lit-1.webp", ""],
          ],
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
          "Check one eye at a time. Shine from the temple side, across the front of the eye and towards the nose.",
          "recording",
          [
            recording(
              "acd-side-light",
              "The simulator shows the Arclight shining across the front of each eye from the temple side.",
            ),
          ],
        ],
        [
          "Look for a shadow",
          "Look at the iris next to the pupil. In the shallow chamber, a crescent-shaped shadow appears on the side nearest the nose.",
          "recording",
          [
            recording(
              "acd-shadow",
              "The simulator shows the original crescent-shaped shadow on the iris on the nose side.",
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

  function drawRapdScene(visual, images) {
    const frame = make("div", "miniapp-eye-scene");
    for (const [path, alt] of images) {
      const image = make("img");
      image.src = new URL(path, assetRoot).href;
      image.alt = alt;
      frame.append(image);
    }
    frame.append(
      make("i", "miniapp-rapd-pupil is-right"),
      make("i", "miniapp-rapd-pupil is-left"),
    );
    visual.append(frame);
  }

  function drawRecording(visual, [posterPath, label, clipPath]) {
    const poster = make("img");
    poster.src = new URL(posterPath, assetRoot).href;
    poster.alt = label;
    visual.append(poster);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const video = make("video");
    video.src = new URL(clipPath, assetRoot).href;
    video.poster = poster.src;
    video.setAttribute("aria-label", label);
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.addEventListener("error", () => video.remove(), { once: true });
    visual.append(video);
  }

  function drawDemo(visual, scene, images, exampleQuestions) {
    visual.dataset.scene = scene;
    visual.replaceChildren();
    if (scene === "rapd-swing") return drawRapdScene(visual, images);
    if (scene === "recording") return drawRecording(visual, images[0]);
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

  function open(key, { dialog, onBack, onClose, exampleQuestions = [] } = {}) {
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
    dialog.dataset.level = guide.level || "primary";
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
      if (step === guide.steps.length - 1) dialog.close();
      else render(step + 1);
    });
    next.autofocus = true;
    const actions = make("div", "miniapp-intro__actions");
    actions.append(back, next);
    dialog.replaceChildren(name, dots, visual, title, hint, actions);

    function render(index) {
      step = index;
      const [heading, copy, scene, images = []] = guide.steps[index];
      title.textContent = heading;
      hint.textContent = copy;
      dots.setAttribute(
        "aria-label",
        window.I18N?.t?.(
          "cataractQuiz.stepOf",
          `Step ${step + 1} of ${guide.steps.length}`,
          { step: step + 1, total: guide.steps.length },
        ) || `Step ${step + 1} of ${guide.steps.length}`,
      );
      dots.replaceChildren(
        ...guide.steps.map((_, i) =>
          make("span", i === step ? "is-current" : ""),
        ),
      );
      dialog.dataset.scene = scene;
      drawDemo(visual, scene, images, exampleQuestions);
      next.textContent = step === guide.steps.length - 1 ? "Start" : "Next";
      window.I18N?.applyTranslations?.(dialog);
    }

    dialog.addEventListener(
      "close",
      () => {
        if (temporary) dialog.remove();
        onClose?.();
      },
      { once: true },
    );
    render(0);
    dialog.showModal();
    return dialog;
  }

  window.ArclightMiniappIntro = { open };
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-miniapp-intro-open]");
    if (trigger) open(trigger.dataset.miniappIntroOpen);
  });
  if (window.top === window && document.body.dataset.miniappIntro) {
    open(document.body.dataset.miniappIntro);
  }
})();
