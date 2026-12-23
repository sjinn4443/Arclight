"use strict";
(() => {
  var q = "refract-app-scope-v1",
    r = "refract-optics-contract-v1",
    h = "college-routine-eye-examination",
    t = (e, a, n, o, C) => ({
      source: e,
      prompt: a,
      options: n,
      answerIndex: o,
      explanation: C,
    }),
    R = "refract_mcq_progress_v1",
    $ = {
      "college-routine-eye-examination": {
        label:
          "College of Optometrists: conducting the routine eye examination",
        url: "https://www.college-optometrists.org/clinical-guidance/guidance/knowledge%2C-skills-and-performance/the-routine-eye-examination/conducting-the-routine-eye-examination",
        status: "current-professional-guidance",
      },
      "refract-optics-contract-v1": {
        label: "Refract optical notation and transposition contract",
        url: null,
        status: "engineering-formula-reviewed",
      },
      "refract-app-scope-v1": {
        label: "Refract teaching scope and output limitations",
        url: null,
        status: "pending-independent-clinical-sign-off",
      },
    },
    U = [
      {
        name: "Primary",
        questionCount: 4,
        passScore: 3,
        questions: [
          t(
            h,
            "Current prescription means:",
            [
              "The worn prescription",
              "The objective finding",
              "The generated output",
              "The near addition only",
            ],
            0,
            "Current records the prescription being worn now.",
          ),
          t(
            h,
            "Objective prescription means:",
            [
              "AR or retinoscopy result",
              "The final dispensing order",
              "The old near addition",
              "The visual acuity category",
            ],
            0,
            "Objective records the measured starting finding.",
          ),
          t(
            r,
            "In refraction notation, a plano sphere means:",
            [
              "Zero sphere",
              "A +1.00 D sphere",
              "A -1.00 D sphere",
              "No cylinder axis",
            ],
            0,
            "Plano records zero spherical lens power; any cylinder component is recorded separately.",
          ),
          t(
            r,
            "SPH is the abbreviation for:",
            [
              "Sphere",
              "Spherical equivalent only",
              "Sighted pupil height",
              "Spectacle hinge",
            ],
            0,
            "SPH records spherical lens power.",
          ),
          t(
            r,
            "CYL is used to record:",
            [
              "Cylinder power",
              "Near addition",
              "Visual acuity",
              "Pupil diameter",
            ],
            0,
            "CYL records the cylindrical component.",
          ),
          t(
            r,
            "Axis is normally recorded between:",
            [
              "1 and 180 degrees",
              "0 and 10 degrees",
              "1 and 90 dioptres",
              "20 and 40 millimetres",
            ],
            0,
            "Cylinder axis is expressed over a 1 to 180 degree range.",
          ),
          t(
            r,
            "ADD is most closely associated with:",
            [
              "Near addition",
              "Cylinder axis",
              "Distance acuity",
              "Pupil reaction",
            ],
            0,
            "ADD records the near addition.",
          ),
          t(
            r,
            "A non-zero cylinder value should be recorded with:",
            [
              "An axis",
              "A near addition only",
              "Pupil size",
              "A referral category",
            ],
            0,
            "Cylinder power needs an axis to describe its orientation.",
          ),
          t(
            h,
            "Why compare visual acuity before and after a proposed prescription change?",
            [
              "To check the effect on vision",
              "To calculate pupil size",
              "To assign a referral category automatically",
              "To replace subjective acceptance",
            ],
            0,
            "Visual acuity helps verify that a proposed change improves vision and remains consistent with the complete examination.",
          ),
          t(
            q,
            "Best use of Refract is:",
            [
              "Teaching alongside refraction",
              "Automatic prescribing",
              "Replacing subjective refraction",
              "Diagnosing eye disease",
            ],
            0,
            "The app is a teaching aid and does not replace full refraction.",
          ),
        ],
      },
      {
        name: "Intermediate",
        questionCount: 5,
        passScore: 4,
        questions: [
          t(
            r,
            "When transposing a prescription, the new sphere is:",
            [
              "Sphere plus cylinder",
              "Sphere minus cylinder",
              "Half the cylinder plus sphere",
              "The original sphere",
            ],
            0,
            "Transposition adds the cylinder power to the sphere.",
          ),
          t(
            r,
            "When transposing, the cylinder sign should:",
            ["Reverse", "Stay unchanged", "Become zero", "Match the axis"],
            0,
            "The cylinder changes sign.",
          ),
          t(
            r,
            "When transposing, the axis should move by:",
            [
              "90 degrees",
              "45 degrees",
              "10 degrees",
              "180 degrees without wrapping",
            ],
            0,
            "The axis moves by 90 degrees and wraps within 1 to 180.",
          ),
          t(
            r,
            "Transpose +2.00 / -1.00 \xD7 90:",
            [
              "+1.00 / +1.00 \xD7 180",
              "+3.00 / +1.00 \xD7 90",
              "+1.00 / -1.00 \xD7 180",
              "+2.00 / +1.00 \xD7 90",
            ],
            0,
            "Add cylinder to sphere, reverse cylinder sign and rotate the axis by 90 degrees.",
          ),
          t(
            r,
            "Transpose -1.00 / +2.00 \xD7 180:",
            [
              "+1.00 / -2.00 \xD7 90",
              "-3.00 / -2.00 \xD7 90",
              "+1.00 / +2.00 \xD7 90",
              "-1.00 / -2.00 \xD7 180",
            ],
            0,
            "The transposed form is +1.00 / -2.00 \xD7 90.",
          ),
          t(
            r,
            "If cylinder is blank, axis should generally be:",
            [
              "Blank",
              "Automatically 180",
              "Automatically 90",
              "Copied from age",
            ],
            0,
            "Axis has no useful meaning without cylinder.",
          ),
          t(
            h,
            "The proposed lenses differ markedly from the current pair. What should happen before the change is accepted?",
            [
              "Check acuity, comfort and tolerance",
              "Dispense the proposed lenses immediately",
              "Reduce the change according to age",
              "Apply the same change to both eyes",
            ],
            0,
            "Large changes need reconciliation with vision, acceptance and the full examination.",
          ),
          t(
            h,
            "An objective refraction is best treated as:",
            [
              "A starting point for refinement",
              "A guaranteed final prescription",
              "A diagnosis of eye disease",
              "A substitute for visual acuity",
            ],
            0,
            "Objective findings support the refraction but do not replace subjective refinement.",
          ),
          t(
            h,
            "Your measured result differs from the spectacles the patient wears. Why retain both sets of values?",
            [
              "Compare the measured result with the current prescription",
              "Average the two values for dispensing",
              "Use the larger correction in each eye",
              "Identify the dominant eye",
            ],
            0,
            "The comparison is central to the teaching estimate.",
          ),
          t(
            r,
            "After transposition, the optical prescription should be:",
            [
              "Equivalent in power",
              "Stronger in both meridians",
              "Weaker in both meridians",
              "Changed in one meridian",
            ],
            0,
            "Transposition changes notation rather than the optical effect.",
          ),
          t(
            r,
            "Transpose plano / -1.50 \xD7 45:",
            [
              "-1.50 / +1.50 \xD7 135",
              "+1.50 / -1.50 \xD7 135",
              "Plano / +1.50 \xD7 45",
              "-1.50 / -1.50 \xD7 90",
            ],
            0,
            "Plano plus -1.50 gives -1.50 sphere, the cylinder reverses and the axis rotates 90 degrees.",
          ),
          t(
            q,
            "Before using an estimate, the safest check is:",
            [
              "Review inputs and findings",
              "Use the objective sphere as the only check",
              "Average the two prescriptions",
              "Use age alone",
            ],
            0,
            "The estimate must be reconciled with the complete refraction and clinical context.",
          ),
        ],
      },
      {
        name: "Advanced",
        questionCount: 7,
        passScore: 6,
        questions: [
          t(
            r,
            "Transpose -2.50 / -1.50 \xD7 170:",
            [
              "-4.00 / +1.50 \xD7 80",
              "-1.00 / +1.50 \xD7 80",
              "-4.00 / -1.50 \xD7 80",
              "-2.50 / +1.50 \xD7 170",
            ],
            0,
            "Add -1.50 to the sphere, reverse cylinder and rotate the axis.",
          ),
          t(
            r,
            "Transpose +3.25 / +0.75 \xD7 20:",
            [
              "+4.00 / -0.75 \xD7 110",
              "+2.50 / -0.75 \xD7 110",
              "+4.00 / +0.75 \xD7 110",
              "+3.25 / -0.75 \xD7 20",
            ],
            0,
            "The equivalent minus-cylinder form is +4.00 / -0.75 \xD7 110.",
          ),
          t(
            r,
            "Transpose -0.50 / -2.00 \xD7 100:",
            [
              "-2.50 / +2.00 \xD7 10",
              "+1.50 / +2.00 \xD7 10",
              "-2.50 / -2.00 \xD7 10",
              "-0.50 / +2.00 \xD7 100",
            ],
            0,
            "The new sphere is -2.50 and the wrapped axis is 10 degrees.",
          ),
          t(
            r,
            "An axis of 175 moved by 90 degrees becomes:",
            ["85 degrees", "265 degrees", "95 degrees", "5 degrees"],
            0,
            "Axis wraps within 1 to 180, giving 85 degrees.",
          ),
          t(
            r,
            "An axis of 15 moved by 90 degrees becomes:",
            ["105 degrees", "75 degrees", "165 degrees", "15 degrees"],
            0,
            "Adding 90 gives 105 degrees.",
          ),
          t(
            r,
            "Which pair is optically equivalent?",
            [
              "+1.00 / -2.00 \xD7 180 and -1.00 / +2.00 \xD7 90",
              "+1.00 / -2.00 \xD7 180 and +3.00 / +2.00 \xD7 180",
              "+1.00 / -2.00 \xD7 180 and -1.00 / -2.00 \xD7 90",
              "+1.00 DS and -1.00 DS",
            ],
            0,
            "The second form is the transposition of the first.",
          ),
          t(
            r,
            "Why must axis wrap after adding 90 degrees?",
            [
              "To keep axes within 1-180\xB0",
              "Cylinder becomes spherical",
              "The add changes sign",
              "Visual acuity resets",
            ],
            0,
            "Cylinder axes are conventionally expressed within the 180-degree range.",
          ),
          t(
            r,
            "If current and objective cylinder agree closely, the app may:",
            [
              "Keep more of the agreed cylinder",
              "Use the spherical equivalent in both eyes",
              "Keep only the sphere",
              "Set both axes to 90 degrees",
            ],
            0,
            "The existing engine treats corroborated cylinder as a stronger signal.",
          ),
          t(
            h,
            "A patient wears much less cylinder than the objective reading suggests. What should this prompt?",
            [
              "Review and reconcile the difference",
              "Prescribe the objective reading",
              "Repeat the current prescription",
              "Omit the cylindrical correction",
            ],
            0,
            "Large differences need full subjective and clinical reconciliation.",
          ),
          t(
            q,
            "Why is a generated prescription not a treatment mandate?",
            [
              "Examination and tolerance matter",
              "The axis alone determines comfort",
              "The objective result sets tolerance",
              "Distance acuity determines the full prescription",
            ],
            0,
            "A prescription decision requires the full refraction and clinical context.",
          ),
          t(
            r,
            "Transpose +0.75 / -0.25 \xD7 5:",
            [
              "+0.50 / +0.25 \xD7 95",
              "+1.00 / +0.25 \xD7 95",
              "+0.50 / -0.25 \xD7 95",
              "+0.75 / +0.25 \xD7 5",
            ],
            0,
            "The new sphere is +0.50, cylinder +0.25 and axis 95.",
          ),
          t(
            r,
            "Transpose -6.00 / +1.00 \xD7 135:",
            [
              "-5.00 / -1.00 \xD7 45",
              "-7.00 / -1.00 \xD7 45",
              "-5.00 / +1.00 \xD7 45",
              "-6.00 / -1.00 \xD7 135",
            ],
            0,
            "The new sphere is -5.00, cylinder -1.00 and axis 45.",
          ),
          t(
            r,
            "When cylinder magnitude is zero, transposition should:",
            [
              "Leave a sphere with no axis",
              "Create a 90-degree cylinder",
              "Create a near add",
              "Change visual acuity",
            ],
            0,
            "A zero-cylinder prescription is spherical.",
          ),
          t(
            q,
            "Which notation most clearly needs rechecking?",
            [
              "Sign or axis inconsistent after transposition",
              "Zero cylinder is recorded without an axis",
              "A transposed form preserves optical equivalence",
              "Sphere and cylinder are written in dioptres",
            ],
            0,
            "A transposition must preserve optical power while reversing cylinder sign and rotating the axis.",
          ),
          t(
            h,
            "Why preserve the original Current values while reviewing Objective?",
            [
              "To assess change and tolerance",
              "To calculate the axis from age alone",
              "They diagnose cataract",
              "They replace visual acuity",
            ],
            0,
            "Current wear provides important comparison and tolerance context.",
          ),
          t(
            h,
            "A proposed change is much larger in one eye than in the other. What needs checking?",
            [
              "Binocular acceptance and tolerance",
              "Automatic matching of both eyes",
              "Removal of all cylinder",
              "A fixed 90-degree axis",
            ],
            0,
            "Large unequal changes should be reconciled with binocular acceptance, tolerance and the complete refraction.",
          ),
        ],
      },
    ];
  function K(e, a) {
    return e.length >= 40
      ? e
      : a === "refract-optics-contract-v1"
        ? `${e} This keeps the equivalent optical notation explicit.`
        : a === "college-routine-eye-examination"
          ? `${e} It should be checked within the complete refraction.`
          : `${e} It does not establish a final prescription.`;
  }
  var L = U.map((e) => ({
    ...e,
    questions: e.questions.map((a, n) => {
      let { source: o } = a;
      return {
        ...a,
        id: `refract-${e.name.toLowerCase()}-${String(n + 1).padStart(2, "0")}`,
        explanation: K(a.explanation, o),
        reviewStatus: $[o].status,
      };
    }),
  }));
  var _ = (e) => {
      let a = [...e];
      for (let n = a.length - 1; n > 0; n -= 1) {
        let o = Math.floor(Math.random() * (n + 1));
        [a[n], a[o]] = [a[o], a[n]];
      }
      return a;
    },
    V = (e) => {
      let a = _(e.options.map((n, o) => ({ label: n, originalIndex: o })));
      return {
        ...e,
        options: a.map((n) => n.label),
        answerIndex: a.findIndex((n) => n.originalIndex === e.answerIndex),
      };
    };
  function Y() {
    try {
      let e = JSON.parse(localStorage.getItem(R) || "null");
      return {
        unlockedLevelIndex: Math.max(
          0,
          Math.min(2, Number(e == null ? void 0 : e.unlockedLevelIndex) || 0),
        ),
        completedLevels: Array.isArray(e == null ? void 0 : e.completedLevels)
          ? e.completedLevels
          : [],
      };
    } catch (e) {
      return { unlockedLevelIndex: 0, completedLevels: [] };
    }
  }
  function F(e) {
    try {
      localStorage.setItem(R, JSON.stringify(e));
    } catch (a) {}
  }
  function D(e = document) {
    let a = [...e.querySelectorAll(".mcq-level-button")],
      n = e.getElementById("mcqModal"),
      o = n == null ? void 0 : n.querySelector(".mcq-modal-content"),
      C = e.getElementById("closeMcqModal"),
      j = e.getElementById("mcqModalTitle"),
      P = e.getElementById("mcqModalIntro"),
      u = e.getElementById("mcqForm"),
      b = e.getElementById("submitMcqButton"),
      y = e.getElementById("newMcqButton"),
      m = e.getElementById("mcqResult"),
      O = e.getElementById("burger-icon");
    if (!n || !u || !b || !m) return;
    let g = Y(),
      x = 0,
      E = [],
      w = null;
    function B() {
      a.forEach((i, s) => {
        let c = s <= g.unlockedLevelIndex,
          d = g.completedLevels.includes(s);
        ((i.disabled = !c),
          i.classList.toggle("is-complete", d),
          (i.dataset.complete = d ? "true" : "false"));
      });
    }
    function k() {
      (n.classList.remove("open"),
        n.setAttribute("aria-hidden", "true"),
        w != null && w.isConnected && w.focus(),
        (w = null));
    }
    function Q() {
      ((u.scrollTop = 0),
        u.replaceChildren(),
        E.forEach((i, s) => {
          let c = document.createElement("fieldset");
          ((c.className = "mcq-question"), (c.dataset.questionId = i.id));
          let d = document.createElement("legend");
          ((d.textContent = `${s + 1}. ${i.prompt}`),
            c.appendChild(d),
            i.options.forEach((T, S) => {
              let A = document.createElement("label");
              A.className = "mcq-option";
              let v = document.createElement("input");
              ((v.type = "radio"),
                (v.name = `refract-mcq-${s}`),
                (v.value = String(S)),
                A.append(v, document.createTextNode(T)),
                c.appendChild(A));
            }));
          let f = document.createElement("p");
          ((f.className = "mcq-item-feedback"),
            (f.hidden = !0),
            c.appendChild(f));
          let l = document.createElement("p");
          l.className = "mcq-item-source";
          let p = $[i.source];
          ((l.textContent = `Source: ${(p == null ? void 0 : p.label) || i.source}. Status: ${i.reviewStatus}.`),
            (l.hidden = !0),
            c.appendChild(l),
            u.appendChild(c));
        }));
    }
    function N(i) {
      let s = L[i];
      !s ||
        i > g.unlockedLevelIndex ||
        ((x = i),
        (E = _(s.questions).slice(0, s.questionCount).map(V)),
        (w = O || a[i]),
        (j.textContent = `${s.name} MCQ`),
        (P.textContent = `${s.questionCount} questions. Pass mark ${s.passScore}/${s.questionCount}.`),
        (m.textContent = ""),
        (m.className = "mcq-result"),
        (y.hidden = !0),
        (y.textContent = "Try again"),
        (b.disabled = !1),
        (b.hidden = !1),
        Q(),
        n.classList.add("open"),
        n.setAttribute("aria-hidden", "false"),
        (n.scrollTop = 0),
        requestAnimationFrame(() => {
          n.classList.contains("open") && (o == null || o.focus());
        }));
    }
    function z() {
      var f;
      let i = E.map((l, p) =>
        u.querySelector(`input[name="refract-mcq-${p}"]:checked`),
      );
      if (i.some((l) => !l)) {
        ((m.textContent = "Answer all questions before submitting."),
          (m.className = "mcq-result is-review"));
        let l = i.findIndex((p) => !p);
        (f = u.querySelector(`input[name="refract-mcq-${l}"]`)) == null ||
          f.focus();
        return;
      }
      let s = 0;
      E.forEach((l, p) => {
        let T = Number(i[p].value),
          S = u.children[p];
        ([...S.querySelectorAll(".mcq-option")].forEach((I, M) => {
          (I.classList.toggle("is-correct", M === l.answerIndex),
            I.classList.toggle("is-incorrect", M === T && M !== l.answerIndex),
            (I.querySelector("input").disabled = !0));
        }),
          T === l.answerIndex && (s += 1));
        let v = S.querySelector(".mcq-item-feedback");
        ((v.hidden = !1),
          (v.textContent = `${T === l.answerIndex ? "Correct." : "Incorrect."} Why: ${l.explanation}`));
        let W = S.querySelector(".mcq-item-source");
        W && (W.hidden = !1);
      });
      let c = L[x],
        d = s >= c.passScore;
      ((m.textContent = `${c.name}: ${s}/${E.length}. ${d ? "Pass." : "Review and retry."}`),
        (m.className = `mcq-result ${d ? "is-pass" : "is-review"}`),
        d &&
          ((g.completedLevels = [...new Set([...g.completedLevels, x])]),
          (g.unlockedLevelIndex = Math.max(
            g.unlockedLevelIndex,
            Math.min(L.length - 1, x + 1),
          )),
          F(g),
          B(),
          x === 2 &&
            document.dispatchEvent(new Event("arclight:advanced-pass"))),
        (b.disabled = !0),
        (b.hidden = !0),
        (u.scrollTop = 0),
        (y.hidden = !1),
        (y.textContent = d ? "New attempt" : "Try again"),
        m.focus({ preventScroll: !0 }));
    }
    (a.forEach((i, s) => i.addEventListener("click", () => N(s))),
      C == null || C.addEventListener("click", k),
      b.addEventListener("click", z),
      y == null || y.addEventListener("click", () => N(x)),
      n.addEventListener("click", (i) => {
        i.target === n && k();
      }),
      n.addEventListener("keydown", (i) => {
        if (i.key !== "Tab" || !n.classList.contains("open")) return;
        let s = [
          ...n.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        ].filter((f) => f.getClientRects().length > 0);
        if (!s.length) {
          (i.preventDefault(), o == null || o.focus());
          return;
        }
        let c = s[0],
          d = s[s.length - 1];
        i.shiftKey && document.activeElement === c
          ? (i.preventDefault(), d.focus())
          : !i.shiftKey &&
            document.activeElement === d &&
            (i.preventDefault(), c.focus());
      }),
      e.addEventListener("keydown", (i) => {
        i.key === "Escape" && n.classList.contains("open") && k();
      }),
      B());
  }
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", () => D(), { once: !0 })
    : D();
})();
