"use strict";
(() => {
  function g(e, t = document) {
    return t.querySelector(e);
  }
  function R(e, t = document) {
    return Array.from(t.querySelectorAll(e));
  }
  function V(e, t, n) {
    return Math.min(n, Math.max(t, e));
  }
  function oe(e, t = Math.random) {
    let n = [...e];
    for (let s = n.length - 1; s > 0; s -= 1) {
      let i = Number(t()),
        u = 1 - Number.EPSILON,
        p = Number.isFinite(i) ? V(i, 0, u) : 0,
        d = Math.floor(p * (s + 1)),
        h = n[s];
      ((n[s] = n[d]), (n[d] = h));
    }
    return n;
  }
  function ze(e) {
    if (e == null || (typeof e == "string" && e.trim() === "")) return null;
    let t = Number(e);
    return Number.isInteger(t) && t >= 0 ? t : null;
  }
  function ye({ questions: e, selectedAnswers: t, allowUnanswered: n = !1 }) {
    if (!Array.isArray(e) || !Array.isArray(t))
      return { isComplete: !1, score: 0, total: 0 };
    let s = 0,
      i = 0;
    for (let u = 0; u < e.length; u += 1) {
      let p = ze(t[u]);
      if (p == null) {
        if (!n) return { isComplete: !1, score: 0, total: e.length };
        i += 1;
        continue;
      }
      p === e[u].answerIndex && (s += 1);
    }
    return { isComplete: !0, score: s, total: e.length, unansweredCount: i };
  }
  function re(e, t) {
    let n = Math.max(1, Number(t) || 1);
    if (!e || typeof e != "object")
      return { unlockedLevelIndex: 0, completedLevels: [] };
    let s = Number.isInteger(e.unlockedLevelIndex)
        ? V(e.unlockedLevelIndex, 0, n - 1)
        : 0,
      i = Array.isArray(e.completedLevels)
        ? e.completedLevels
            .filter((u) => Number.isInteger(u) && u >= 0 && u < n)
            .filter((u, p, d) => d.indexOf(u) === p)
        : [];
    return { unlockedLevelIndex: s, completedLevels: i };
  }
  function ve(e, t, n) {
    let s = re(e, n),
      i = Math.max(1, Number(n) || 1);
    return (
      !Number.isInteger(t) ||
        t < 0 ||
        t >= i ||
        (s.completedLevels.includes(t) || s.completedLevels.push(t),
        (s.unlockedLevelIndex = Math.max(
          s.unlockedLevelIndex,
          V(t + 1, 0, Math.max(0, i - 1)),
        ))),
      s
    );
  }
  var ce = "glaucoma_mcq_progress_v1",
    He = {
      "nice-ng81-2022": {
        title: "NICE NG81: Glaucoma diagnosis and management",
        url: "https://www.nice.org.uk/guidance/ng81/chapter/Recommendations",
        reviewed: "2026-07-26",
        status: "primary-source-reviewed",
      },
      "glaucoma-risk-model-v1": {
        title: "Glaucoma app v1 risk model and referral wording",
        url: null,
        reviewed: "2026-07-26",
        status: "pending-independent-clinical-sign-off",
      },
      "glaucoma-app-scope-v1": {
        title: "Glaucoma app v1 assessment and teaching scope",
        url: null,
        reviewed: "2026-07-26",
        status: "internal-engineering-review",
      },
    },
    Ue = [
      {
        name: "Primary",
        passScore: 3,
        totalQuestions: 4,
        timeSeconds: 0,
        questions: [
          {
            prompt: "Higher IOP generally pushes risk:",
            options: ["Down", "Up", "No change"],
            answerIndex: 1,
          },
          {
            prompt: "A very large cup-disc ratio is usually:",
            options: ["Lower risk", "Higher risk", "Unrelated to risk"],
            answerIndex: 1,
          },
          {
            prompt:
              "At the same cup-to-disc ratio, how does a small disc affect this grid?",
            options: [
              "Increase concern",
              "Reduce concern",
              "Leave risk unchanged",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Which method does NICE recommend for measuring IOP when deciding whether to refer?",
            options: [
              "Goldmann-type applanation tonometry",
              "Non-contact air-puff tonometry alone",
              "Digital palpation through the lid",
            ],
            answerIndex: 0,
          },
          {
            prompt: "Which assessment checks for glaucomatous functional loss?",
            options: [
              "Automated perimetry",
              "Central corneal thickness",
              "Gonioscopy",
              "Visual acuity alone",
            ],
            answerIndex: 0,
          },
          {
            prompt: "A cup-disc ratio describes:",
            options: [
              "Cup size relative to the disc",
              "Pressure relative to age",
              "VA relative to field",
              "Pupil size relative to cornea",
            ],
            answerIndex: 0,
          },
          {
            prompt: "A visible rim notch is recorded as:",
            options: [
              "A structural warning",
              "A normal pressure value",
              "A visual acuity category",
              "A pupil measurement",
            ],
            answerIndex: 0,
          },
          {
            prompt: "Family history belongs in:",
            options: [
              "Risk context",
              "Visual acuity",
              "IOP measurement",
              "Disc size",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A visual field looks abnormal on a first attempt. When might you repeat it before referral?",
            options: [
              "When confirmation is needed and there is no urgent concern",
              "It already agrees with clear disc damage",
              "The pressure is definitely high",
              "Visual acuity is reduced",
            ],
            answerIndex: 0,
          },
          {
            prompt: "The safest response to uncertain findings is to:",
            options: [
              "Document uncertainty and use judgement",
              "Record normal unless the same sign appears in both eyes",
              "Select the nearest normal category",
              "Base the priority on acuity alone",
            ],
            answerIndex: 0,
          },
        ],
      },
      {
        name: "Intermediate",
        passScore: 3,
        totalQuestions: 5,
        timeSeconds: 110,
        questions: [
          {
            prompt: "Thin rim/notch and disc haem together should usually:",
            options: [
              "Lower urgency",
              "Increase urgency",
              "Cancel each other out",
              "Only matter if VA is normal",
            ],
            answerIndex: 1,
          },
          {
            prompt: "Suspicious fields add risk because they may reflect:",
            options: [
              "Better perfusion",
              "Functional loss",
              "Normal variation only",
              "Lens artefact only",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "Which set best matches NICE case-finding assessment before referral?",
            options: [
              "Fields, optic nerve, GAT and anterior chamber",
              "Visual acuity, colour vision and pupil size only",
              "Non-contact tonometry and symptoms only",
              "Corneal thickness and family history only",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Risk factors (age, family history, myopia, etc.) should be used to:",
            options: [
              "Override pressure findings",
              "Refine urgency",
              "Replace disc findings",
              "Set urgency alone",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "If unsure of disc signs but several risk factors are present:",
            options: [
              "Assume normal",
              "Treat as lower concern",
              "Escalate caution",
              "Remove all weighting",
            ],
            answerIndex: 2,
          },
          {
            prompt:
              "Pressure is raised and the rim looks abnormal. What does the combination indicate?",
            options: [
              "Pressure and structural concern",
              "Pressure alone",
              "Acuity alone",
              "A normal variation",
            ],
            answerIndex: 0,
          },
          {
            prompt: "A normal-looking field does not by itself:",
            options: [
              "Rule out disc damage",
              "Provide useful context",
              "Need recording",
              "Support comparison",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Why is stereoscopic optic nerve head assessment useful when available?",
            options: [
              "It shows cup and rim contour",
              "It measures corneal thickness",
              "It replaces visual-field testing",
              "It determines visual acuity",
            ],
            answerIndex: 0,
          },
          {
            prompt: "If the view is not reliable, the result should:",
            options: [
              "Avoid false reassurance",
              "Use the clearest part to grade the whole disc",
              "Use the fellow eye as a substitute",
              "Assign the nearest cup image",
            ],
            answerIndex: 0,
          },
          {
            prompt: "Myopia and family history are best understood as:",
            options: [
              "Risk modifiers",
              "Definitive diagnoses",
              "Visual field results",
              "IOP categories",
            ],
            answerIndex: 0,
          },
          {
            prompt: "Central corneal thickness is best used as:",
            options: [
              "Context for risk and diagnosis",
              "A stand-alone diagnosis of glaucoma",
              "A replacement for visual fields",
              "A measure of optic nerve damage",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "After an accurate GAT reading of 24 mmHg or more during case finding, NICE advises:",
            options: [
              "Referral for further investigation",
              "Discharge if visual acuity is normal",
              "Reliance on non-contact tonometry instead",
              "Ignoring pressure unless pain is present",
            ],
            answerIndex: 0,
          },
        ],
      },
      {
        name: "Advanced",
        passScore: 5,
        totalQuestions: 7,
        timeSeconds: 140,
        questions: [
          {
            prompt:
              "Which measurement should not be used alone to decide glaucoma referral?",
            options: [
              "Non-contact air-puff tonometry",
              "Goldmann-type applanation tonometry",
              "Optic nerve head assessment",
              "Central visual-field testing",
              "Peripheral anterior chamber assessment",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "In the app\u2019s sparse-information LMIC triage model, a dark grey end-stage appearance should prompt:",
            options: [
              "Review just the fellow eye and defer action on the affected eye",
              "Escalation of the affected eye and assessment of the fellow eye",
              "Reassurance based on visual acuity",
              "Pressure measurement only",
              "Routine discharge",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "Why can a focal rim notch in a small optic disc be important?",
            options: [
              "Focal loss matters even with a modest cup",
              "Small discs cannot develop glaucoma",
              "Disc size determines IOP",
              "A notch confirms the visual field is normal",
              "Only large discs require comparison",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A patient has raised pressure but a normal first field test. Why also assess the disc?",
            options: [
              "Structure and function give different information",
              "IOP alone confirms glaucoma",
              "A normal field rules out rim damage",
              "Disc size alone determines urgency",
              "The tests are interchangeable",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "The optic disc looks suspicious but the visual field is normal. What is appropriate?",
            options: [
              "Further assessment of the disc and field",
              "Discharge based on the field",
              "Rely on the acuity result",
              "Repeat acuity rather than examining the disc",
              "Start treatment without confirmation",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Which visual-field method does NICE include in glaucoma diagnosis?",
            options: [
              "Automated central threshold perimetry",
              "Confrontation testing of the peripheral field",
              "Amsler testing",
              "Colour vision plates",
              "Visual acuity alone",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Which statement best separates triage support from diagnosis?",
            options: [
              "It helps triage but cannot diagnose glaucoma",
              "The estimate confirms glaucoma without examination",
              "The estimate selects treatment",
              "The estimate replaces specialist review",
              "The estimate makes uncertainty irrelevant",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "If the first visual field is unreliable and there is no urgent concern, the next step is usually to:",
            options: [
              "Repeat for a reliable result",
              "Mark the result as normal",
              "Rely on central acuity",
              "Grade the disc from that field alone",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Can glaucoma-related nerve damage occur when measured pressure is not raised?",
            options: [
              "Yes; consider disc and field findings",
              "No; the pressure must be above the normal range",
              "Only if central VA has fallen",
              "Only if the disc is unusually large",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Why should the fellow eye still be assessed when one eye is high risk?",
            options: [
              "It can change the assessment and plan",
              "Only the fellow eye determines referral priority",
              "Only the fellow eye determines IOP",
              "It removes the need for referral",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A patient has a strong family history and borderline structural findings. What should the history do?",
            options: [
              "Increase caution, not confirm disease",
              "Establish a diagnosis despite borderline findings",
              "Be treated as a field defect",
              "Replace pressure measurement",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "What supports future comparison of optic nerve appearance after diagnosis?",
            options: [
              "A baseline optic nerve head image",
              "A colour vision score alone",
              "A single visual acuity result",
              "A symptom checklist without examination",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Which examination is used to assess the anterior chamber angle at glaucoma diagnosis?",
            options: [
              "Gonioscopy",
              "Colour vision testing",
              "Retinoscopy",
              "Amsler testing",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A patient has had central corneal thickness measured at diagnosis. When is a repeat measurement appropriate?",
            options: [
              "When clinically indicated",
              "At every pressure check",
              "At each change in field strategy",
              "At each annual review regardless of findings",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "When uncertainty and red flags coexist, the safer principle is:",
            options: [
              "The higher concern should dominate",
              "Use the lower priority",
              "Use only the first field",
              "Wait for a full history",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Which group of tests forms an appropriate glaucoma diagnostic baseline?",
            options: [
              "GAT, gonioscopy, corneal thickness, fields and disc assessment",
              "VA, refraction, contrast sensitivity and colour vision alone",
              "Non-contact tonometry alone",
              "Symptoms and family history without examination",
            ],
            answerIndex: 0,
          },
        ],
      },
    ],
    je = {
      iop: {
        explanation:
          "Goldmann-type applanation IOP is one part of glaucoma case-finding. Higher pressure increases concern but must be interpreted with the rest of the assessment.",
        source: "nice-ng81-2022",
      },
      disc: {
        explanation:
          "Optic nerve head assessment looks for suspicious structural damage. Cup-disc ratio is contextual and does not establish risk safely on its own.",
        source: "nice-ng81-2022",
      },
      "disc-size": {
        explanation:
          "Disc size changes how cupping is interpreted in this app model. The weighting is app-specific and remains pending independent clinical sign-off.",
        source: "glaucoma-risk-model-v1",
      },
      scope: {
        explanation:
          "A transparent triage estimate based on recorded findings does not make a definitive diagnosis or replace specialist assessment.",
        source: "glaucoma-app-scope-v1",
      },
      "iop-measurement": {
        explanation:
          "NICE recommends Goldmann-type applanation tonometry for IOP measurement in glaucoma case finding and advises against basing referral decisions on non-contact tonometry alone.",
        source: "nice-ng81-2022",
      },
      "functional-testing": {
        explanation:
          "Central visual-field testing with standard automated perimetry assesses functional loss that may support referral or diagnosis.",
        source: "nice-ng81-2022",
      },
      "disc-examination": {
        explanation:
          "Stereoscopic optic nerve head assessment, through a dilated pupil when clinically appropriate, supports evaluation of cup and rim morphology.",
        source: "nice-ng81-2022",
      },
      "field-method": {
        explanation:
          "NICE includes standard automated perimetry using a central thresholding test in glaucoma diagnostic assessment.",
        source: "nice-ng81-2022",
      },
      "baseline-imaging": {
        explanation:
          "NICE recommends an optic nerve head image at diagnosis to provide a baseline for future comparison.",
        source: "nice-ng81-2022",
      },
      "repeat-confirmation": {
        explanation:
          "When there is no urgent concern, NICE allows repeat IOP or visual-field measurements on another occasion to confirm an abnormal finding.",
        source: "nice-ng81-2022",
      },
      "case-finding-set": {
        explanation:
          "NICE case finding combines visual fields, optic nerve assessment, Goldmann-type applanation tonometry and peripheral anterior chamber assessment.",
        source: "nice-ng81-2022",
      },
      cct: {
        explanation:
          "Central corneal thickness contributes to risk assessment and diagnostic context but should not determine referral on its own. NICE recommends measuring it at diagnosis and repeating only when clinically indicated.",
        source: "nice-ng81-2022",
      },
      "referral-iop": {
        explanation:
          "NICE recommends referral for further investigation when IOP is 24 mmHg or more using Goldmann-type applanation tonometry, while local pathways determine operational handling.",
        source: "nice-ng81-2022",
      },
      "disc-interpretation": {
        explanation:
          "Optic disc size affects the meaning of a cup-disc ratio. Focal rim loss may still be suspicious in a small disc and requires clinical interpretation.",
        source: "nice-ng81-2022",
      },
      "structural-functional": {
        explanation:
          "Structural optic nerve damage and functional visual-field loss may not appear at the same time. A suspicious finding should be assessed rather than cancelled by a normal companion test.",
        source: "nice-ng81-2022",
      },
      "normal-tension": {
        explanation:
          "Glaucoma-related optic nerve damage may occur without raised IOP, so pressure must be interpreted alongside optic nerve and visual-field findings.",
        source: "nice-ng81-2022",
      },
      gonioscopy: {
        explanation:
          "Gonioscopy is part of the diagnostic assessment because it evaluates the anterior chamber angle and helps distinguish glaucoma mechanisms.",
        source: "nice-ng81-2022",
      },
      "diagnostic-baseline": {
        explanation:
          "NICE diagnostic assessment includes Goldmann-type applanation tonometry, gonioscopy, central corneal thickness, visual fields and optic nerve assessment with imaging where available.",
        source: "nice-ng81-2022",
      },
      "risk-context": {
        explanation:
          "Age, family history and myopia add context to structural, pressure and field findings but do not diagnose glaucoma by themselves.",
        source: "glaucoma-risk-model-v1",
      },
      unassessed: {
        explanation:
          "Before findings are recorded, the safe state is not assessed rather than normal or low risk.",
        source: "glaucoma-app-scope-v1",
      },
      uncertainty: {
        explanation:
          "Unreliable or uncertain findings should be documented and repeated or escalated as clinically appropriate, not converted into reassurance.",
        source: "nice-ng81-2022",
      },
      "combined-risk": {
        explanation:
          "Pressure, optic nerve structure and visual field provide complementary information. Several concerning findings should not cancel one another out.",
        source: "nice-ng81-2022",
      },
      field: {
        explanation:
          "A glaucomatous visual field defect is functional evidence that can warrant referral even when another recorded feature appears less concerning.",
        source: "nice-ng81-2022",
      },
      triage: {
        explanation:
          "The app combines entered findings into a triage estimate. Its thresholds and timescales remain app-specific and need independent clinical sign-off.",
        source: "glaucoma-risk-model-v1",
      },
      severe: {
        explanation:
          "In this app\u2019s sparse-information LMIC triage model, a dark grey end-stage appearance prompts escalation of the affected eye and assessment of the fellow eye. This app-specific action remains pending independent clinical sign-off.",
        source: "glaucoma-risk-model-v1",
      },
      bilateral: {
        explanation:
          "Assessing both eyes supports comparison, identifies asymmetric disease and informs the overall clinical plan.",
        source: "nice-ng81-2022",
      },
      boundaries: {
        explanation:
          "Inclusive category boundaries make the app model predictable at threshold values. They are engineering contracts, not universal clinical cut-offs.",
        source: "glaucoma-risk-model-v1",
      },
      "data-integrity": {
        explanation:
          "The triage reasoning must correspond to the recorded findings. A mismatch is a reason to stop and recheck the assessment before use.",
        source: "glaucoma-app-scope-v1",
      },
    },
    Qe = [
      [
        "iop",
        "disc",
        "disc-size",
        "iop-measurement",
        "functional-testing",
        "disc",
        "disc",
        "risk-context",
        "repeat-confirmation",
        "uncertainty",
      ],
      [
        "combined-risk",
        "field",
        "case-finding-set",
        "risk-context",
        "uncertainty",
        "combined-risk",
        "field",
        "disc-examination",
        "uncertainty",
        "risk-context",
        "cct",
        "referral-iop",
      ],
      [
        "iop-measurement",
        "severe",
        "disc-interpretation",
        "combined-risk",
        "structural-functional",
        "field-method",
        "scope",
        "repeat-confirmation",
        "normal-tension",
        "bilateral",
        "risk-context",
        "baseline-imaging",
        "gonioscopy",
        "cct",
        "uncertainty",
        "diagnostic-baseline",
      ],
    ],
    U = Ue.map((e, t) => ({
      ...e,
      questions: e.questions.map((n, s) => {
        let i = Qe[t][s],
          u = je[i];
        return {
          id: `glaucoma-${e.name.toLowerCase()}-${String(s + 1).padStart(2, "0")}`,
          ...n,
          topic: i,
          ...u,
          reviewStatus: He[u.source].status,
        };
      }),
    }));
  function Ke(e) {
    let t = oe(e.options.map((n, s) => ({ label: n, originalIndex: s })));
    return {
      ...e,
      options: t.map((n) => n.label),
      answerIndex: t.findIndex((n) => n.originalIndex === e.answerIndex),
    };
  }
  function Ye() {
    let e = { unlockedLevelIndex: 0, completedLevels: [] };
    try {
      let t = localStorage.getItem(ce);
      return t ? re(JSON.parse(t), U.length) : e;
    } catch (t) {
      return e;
    }
  }
  function Xe(e) {
    try {
      localStorage.setItem(ce, JSON.stringify(e));
    } catch (t) {}
  }
  function Ie(e = document) {
    let t = g("#burger-icon", e),
      n = g("#sideMenu", e),
      s = R(".mcq-level-button", e),
      i = g("#mcqModal", e),
      u = g("#closeMcqModal", e),
      p = g("#mcqTitle", e),
      d = g("#mcqTimer", e),
      h = g("#mcqContainer", e),
      w = g("#submitMcqButton", e),
      b = g("#retryMcqButton", e),
      I = g("#mcqResult", e),
      r = g("#info-popup", e),
      a = g("#info-icon", e);
    if (!n || !i || !h || !w || !I) return;
    let l = Ye(),
      m = null,
      A = [],
      P = null,
      k = 0,
      E = null,
      L = null;
    function C(c) {
      return c <= l.unlockedLevelIndex;
    }
    function _(c) {
      return l.completedLevels.includes(c);
    }
    function o() {
      s.forEach((c) => {
        let f = Number(c.dataset.levelIndex),
          v = C(f),
          S = _(f);
        ((c.disabled = !v), c.classList.toggle("is-complete", S));
      });
    }
    function y(c) {
      var f;
      (c &&
        r &&
        (r.classList.remove("active"),
        a == null || a.setAttribute("aria-expanded", "false")),
        n.classList.toggle("open", c),
        n.setAttribute("aria-hidden", c ? "false" : "true"),
        c ? n.removeAttribute("inert") : n.setAttribute("inert", ""),
        (n.inert = !c),
        t == null || t.setAttribute("aria-expanded", c ? "true" : "false"),
        t == null ||
          t.setAttribute("aria-label", c ? "Close menu" : "Open menu"),
        c
          ? ((L = e.activeElement),
            (f = s.find((v) => !v.disabled)) == null || f.focus())
          : L instanceof HTMLElement && (L.focus(), (L = null)));
    }
    function x() {
      y(!n.classList.contains("open"));
    }
    function M() {
      var c;
      (i.classList.contains("open") || (E = e.activeElement),
        i.classList.add("open"),
        i.setAttribute("aria-hidden", "false"),
        (c = i.querySelector(".modal-content")) == null || c.focus());
    }
    function q() {
      P !== null && (clearInterval(P), (P = null));
    }
    function D() {
      (q(),
        i.classList.remove("open"),
        i.setAttribute("aria-hidden", "true"),
        (m = null),
        (A = []),
        E instanceof HTMLElement && E.focus(),
        (E = null));
    }
    function O() {
      if (!d) return;
      let c = Math.floor(k / 60),
        f = k % 60,
        v = U[m];
      d.textContent = `Pass mark ${v.passScore}/${v.totalQuestions} \xB7 ${String(c).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
    }
    function B(c) {
      if ((q(), !d)) return;
      let f = Number(c.timeSeconds) || 0;
      if (f <= 0) {
        ((d.hidden = !1),
          (d.textContent = `Pass mark ${c.passScore}/${c.totalQuestions}`));
        return;
      }
      ((k = f),
        (d.hidden = !1),
        O(),
        (P = setInterval(() => {
          ((k -= 1), O(), k <= 0 && (q(), Y({ allowUnanswered: !0 })));
        }, 1e3)));
    }
    function J(c) {
      let f = c.map((v, S) => {
        let $ = document.createElement("fieldset");
        (($.className = "mcq-question"), ($.dataset.questionId = v.id));
        let X = document.createElement("legend");
        return (
          (X.textContent = `${S + 1}. ${v.prompt}`),
          $.appendChild(X),
          v.options.forEach((T, H) => {
            let N = document.createElement("label");
            N.className = "mcq-option";
            let F = document.createElement("input");
            ((F.type = "radio"),
              (F.name = `mcq_q_${S}`),
              (F.value = String(H)));
            let W = document.createElement("span");
            ((W.textContent = T),
              N.appendChild(F),
              N.appendChild(W),
              $.appendChild(N));
          }),
          $
        );
      });
      h.replaceChildren(...f);
    }
    function ee(c) {
      let f = U[c];
      f &&
        ((m = c),
        (A = oe(f.questions).slice(0, f.totalQuestions).map(Ke)),
        (p.textContent = `${f.name} MCQ`),
        (h.scrollTop = 0),
        (I.textContent = ""),
        (I.className = "mcq-result"),
        (w.hidden = !1),
        (w.disabled = !1),
        b && (b.hidden = !0),
        J(A),
        M(),
        B(f));
    }
    function ie() {
      return A.map((c, f) => {
        let v = e.querySelector(`input[name="mcq_q_${f}"]:checked`);
        return v ? Number(v.value) : null;
      });
    }
    function Y(c = {}) {
      var X;
      let f = U[m];
      if (!f) return;
      let v = ie(),
        S = ye({
          questions: A,
          selectedAnswers: v,
          allowUnanswered: !!c.allowUnanswered,
        });
      if (!S.isComplete) {
        ((I.textContent = "Please answer all questions before submitting."),
          (I.className = "mcq-result is-review"));
        let T = v.findIndex((H) => H === null);
        (X = e.querySelector(`input[name="mcq_q_${T}"]`)) == null || X.focus();
        return;
      }
      q();
      let $ = S.unansweredCount === 0 && S.score >= f.passScore;
      ($ &&
        ((l = ve(l, m, U.length)),
        Xe(l),
        o(),
        m === 2 && document.dispatchEvent(new Event("arclight:advanced-pass"))),
        (I.textContent = `${f.name}: ${S.score}/${S.total}. ${$ ? "Pass." : S.unansweredCount ? "Time expired. Answer every question to pass." : "Review and retry."}`),
        (I.className = `mcq-result ${$ ? "is-pass" : "is-review"}`),
        h.querySelectorAll('input[type="radio"]').forEach((T) => {
          T.disabled = !0;
        }),
        h.querySelectorAll(".mcq-question").forEach((T, H) => {
          var ge, he;
          let N = A[H],
            F = v[H],
            W = F === N.answerIndex;
          (T.classList.toggle("is-correct", W),
            T.classList.toggle("is-incorrect", !W));
          let fe = [...T.querySelectorAll(".mcq-option")];
          ((ge = fe[N.answerIndex]) == null || ge.classList.add("is-correct"),
            Number.isInteger(F) &&
              !W &&
              ((he = fe[F]) == null || he.classList.add("is-wrong")));
          let ae = document.createElement("p");
          ((ae.className = "mcq-answer-review"),
            (ae.textContent = W
              ? `Correct. Why: ${N.explanation}`
              : `Incorrect. Correct answer: ${N.options[N.answerIndex]}. Why: ${N.explanation}`),
            T.appendChild(ae));
        }),
        (w.disabled = !0),
        (w.hidden = !0),
        (h.scrollTop = 0),
        b && (b.hidden = !1),
        I.focus({ preventScroll: !0 }));
    }
    (t &&
      t.addEventListener("click", (c) => {
        (c.stopPropagation(), x());
      }),
      s.forEach((c) => {
        c.addEventListener("click", () => {
          let f = Number(c.dataset.levelIndex);
          C(f) && (y(!1), ee(f));
        });
      }),
      w.addEventListener("click", () => Y()),
      b == null ||
        b.addEventListener("click", () => {
          var c;
          m !== null &&
            (ee(m),
            (c = h.querySelector('input[type="radio"]')) == null ||
              c.focus({ preventScroll: !0 }));
        }),
      u && u.addEventListener("click", D),
      e.addEventListener("click", (c) => {
        if (n.classList.contains("open")) {
          let f = n.contains(c.target),
            v = !!(t && t.contains(c.target));
          !f && !v && y(!1);
        }
        i.classList.contains("open") && c.target === i && D();
      }),
      e.addEventListener("keydown", (c) => {
        if (c.key === "Tab" && i.classList.contains("open")) {
          let f = [
              ...i.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
              ),
            ],
            v = f[0],
            S = f[f.length - 1];
          c.shiftKey && e.activeElement === v
            ? (c.preventDefault(), S == null || S.focus())
            : !c.shiftKey &&
              e.activeElement === S &&
              (c.preventDefault(), v == null || v.focus());
          return;
        }
        if (c.key === "Escape") {
          if (i.classList.contains("open")) {
            D();
            return;
          }
          n.classList.contains("open") && y(!1);
        }
      }),
      o());
  }
  var z = "Medium",
    le = { gte30: 1, "25-29": 2, "21-24": 3, lte20: 4 },
    de = { "0-0.2": 1, "0.3-0.5": 2, "0.6-0.8": 3, "0.9-1": 4 },
    te = { "6/12": 0.25, "6/36": 0.5, "6/60": 0.75, HM: 1 },
    j = {
      normal: {
        iopBand: "21-24",
        points: 1,
        note: "Palpation normal: provisional IOP \u226424 (conservatively scored as 21-24)",
      },
      firm: {
        iopBand: "gte30",
        points: 3,
        note: "Palpation firm: provisional IOP \u226530",
      },
      rock: {
        iopBand: "gte30",
        points: 3,
        note: "Palpation rock-hard: provisional IOP \u226530",
      },
    },
    Z = "PROVISIONAL (No tonometer): ",
    ue = {
      message:
        "EMERGENCY WARNING: Rock-hard eye on palpation - suspect acute glaucoma. Immediate specialist review.",
      textColour: "red",
    },
    ne = 0.2,
    xe = ["Age", "Race", "Family Hist", "Myopia", "Diabetes/BP"],
    pe = 2;
  function Q(e) {
    return Number.isInteger(e) ? String(e) : e.toFixed(2).replace(/\.?0+$/, "");
  }
  var Ze = [
      `Normal +${Q(j.normal.points)} (treated as 21-24)`,
      `Firm +${Q(j.firm.points)}`,
      `Rock +${Q(j.rock.points)}`,
    ].join(", "),
    Je = Object.entries(te)
      .filter(([, e]) => e > 0)
      .map(([e, t]) => `${e} +${Q(t)}`)
      .join(", "),
    we = [
      "Grid needs pressure + C/D. Concerning findings still give advice if the grid is incomplete.",
      "Pressure points: \u226420 +0, 21-24 +1, 25-29 +2, \u226530 +3.",
      `Without tonometer, palp substitutes pressure: ${Ze}.`,
      `Add-ons: Thin rim +1, Susp fields +1, Susp pupils +0.5, VA up to +1 (${Je}), each risk factor +${Q(ne)}.`,
      `If add-ons (not pressure/disc size) total >=${Q(pe)}, one IOP row shifts up.`,
      "Disc size: Small +2 and right-shift from low C/D bands; Large -2 and left-shift except C/D 0.9-1. Measured IOP overrides palpation.",
    ],
    be = "v1 \xB7 13/12/2026",
    Ce = [
      ["orange", "red", "red", "red"],
      ["orange", "orange", "red", "darkgrey"],
      ["white", "green", "orange", "darkgrey"],
      ["white", "white", "green", "darkgrey"],
    ],
    G = {
      red: {
        message: "URGENT: See specialist within 3 weeks",
        textColour: "red",
      },
      orange: {
        message: "SOON: See specialist within 2 months",
        textColour: "orange",
      },
      green: { message: "REVIEW: Check in 1 year", textColour: "green" },
      darkgrey: {
        message: "END-STAGE: Escalate affected eye and assess fellow eye",
        textColour: "black",
      },
      white: {
        message: "LOW GRID CONCERN: Routine check-up",
        textColour: "black",
      },
    };
  function ke(e, t) {
    let n = t.getBoundingClientRect(),
      s = window.scrollY + n.bottom + 5,
      i = e.offsetWidth,
      u = n.width,
      p = window.scrollX + n.left - (i - u) - 5,
      d = window.scrollX + 8,
      h = window.scrollX + window.innerWidth - i - 8;
    ((p = Math.max(d, Math.min(p, h))),
      (e.style.top = `${s}px`),
      (e.style.left = `${p}px`));
  }
  function et(e) {
    var i;
    let t = g("#info-logic-list", e),
      n = g("#info-logic-version", e),
      s = (i = e.ownerDocument) != null ? i : e;
    if (t) {
      let u = we.map((p) => {
        let d = s.createElement("li");
        return ((d.textContent = p), d);
      });
      t.replaceChildren(...u);
    }
    n && (n.textContent = be);
  }
  function Ee(e = document) {
    let t = g("#info-icon", e),
      n = g("#info-popup", e),
      s = g("#sideMenu", e),
      i = g("#burger-icon", e),
      u = R(".popup", e),
      p = null,
      d = null;
    if ((et(e), !t && u.length === 0)) return;
    function h() {
      (u.forEach((a) => a.classList.remove("active")),
        R(".info-icon[data-popup-target]", e).forEach((a) =>
          a.setAttribute("aria-expanded", "false"),
        ));
    }
    function w() {
      n &&
        (n.classList.remove("active"),
        t == null || t.setAttribute("aria-expanded", "false"),
        p instanceof HTMLElement && p.focus(),
        (p = null));
    }
    function b() {
      s &&
        (s.classList.remove("open"),
        s.setAttribute("aria-hidden", "true"),
        s.setAttribute("inert", ""),
        (s.inert = !0),
        i == null || i.setAttribute("aria-expanded", "false"),
        i == null || i.setAttribute("aria-label", "Open menu"));
    }
    function I() {
      (h(), w());
    }
    function r(a) {
      var P;
      let l = a.dataset.popupTarget;
      if (!l) return;
      let m = e.getElementById(l);
      if (!m) return;
      let A = m.classList.contains("active");
      (I(),
        !A &&
          (m.classList.add("active"),
          a.setAttribute("aria-expanded", "true"),
          (d = a),
          ke(m, a),
          (P = m.querySelector(".popup-close-button")) == null || P.focus()));
    }
    (t &&
      n &&
      t.addEventListener("click", (a) => {
        var m;
        (a.preventDefault(), a.stopPropagation());
        let l = n.classList.contains("active");
        (h(),
          b(),
          n.classList.toggle("active", !l),
          t.setAttribute("aria-expanded", l ? "false" : "true"),
          l ||
            ((p = t),
            (m = n.querySelector(".popup-close-button")) == null || m.focus()));
      }),
      e.addEventListener("click", (a) => {
        var L;
        let l = a.target,
          m = l.closest(".popup-close-button");
        if (m) {
          (a.preventDefault(), a.stopPropagation());
          let C =
            (L = m.closest(".popup")) != null ? L : m.closest("#info-popup");
          C === n
            ? w()
            : C &&
              (C.classList.remove("active"),
              d instanceof HTMLElement && d.focus(),
              (d = null));
          return;
        }
        let A = l.closest(".info-icon[data-popup-target]");
        if (A) {
          (a.preventDefault(), a.stopPropagation(), r(A));
          return;
        }
        let P = !!l.closest(".popup"),
          k = !!l.closest("#info-popup"),
          E = !!(t && (l === t || t.contains(l)));
        (P || h(), !k && !E && w());
      }),
      window.addEventListener("resize", () => {
        let a = e.querySelector(".popup.active");
        if (!a) return;
        let l = e.querySelector(`.info-icon[data-popup-target="${a.id}"]`);
        l && ke(a, l);
      }),
      e.addEventListener("keydown", (a) => {
        if (a.key !== "Escape") return;
        let l = !!(n != null && n.classList.contains("active")),
          m = !!e.querySelector(".popup.active");
        (I(),
          m && d instanceof HTMLElement && d.focus(),
          (d = null),
          (l || m) && a.preventDefault());
      }));
  }
  function Ae(e) {
    return Math.round(e * 100) / 100;
  }
  function se(e) {
    return Number.isInteger(e) ? String(e) : e.toFixed(2).replace(/\.?0+$/, "");
  }
  function K(e) {
    return String(e).replace(/[&<>"']/g, (t) => {
      switch (t) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        case "'":
          return "&#39;";
        default:
          return t;
      }
    });
  }
  function tt(e, t) {
    return !e || !t ? "white" : Ce[e - 1][t - 1];
  }
  function nt(e, t) {
    return e === null
      ? null
      : t === "Small" && (e === 1 || e === 2)
        ? e + 1
        : t === "Large" && e < 4
          ? e - 1
          : e;
  }
  function Le(e) {
    return typeof e == "string" && Object.prototype.hasOwnProperty.call(le, e);
  }
  function Se(e) {
    return typeof e == "string" && Object.prototype.hasOwnProperty.call(j, e);
  }
  function Re(e) {
    return typeof e == "string" && Object.prototype.hasOwnProperty.call(de, e);
  }
  function st(e) {
    return ["Small", "Medium", "Large"].includes(e) ? e : z;
  }
  function it(e) {
    return Array.isArray(e)
      ? e.filter((t, n, s) => xe.includes(t) && s.indexOf(t) === n)
      : [];
  }
  function Pe({ iop: e, palpation: t }) {
    let n = Le(e),
      s = Se(t);
    if (n)
      return {
        iopBand: e,
        isProvisional: !1,
        reasoning: null,
        points: 0,
        hasConflict: s,
        hasInvalidInput: !1,
      };
    let i = s ? j[t] : null;
    return i
      ? {
          iopBand: i.iopBand,
          isProvisional: !0,
          reasoning: i.note,
          points: i.points,
          hasConflict: !1,
          hasInvalidInput: !1,
        }
      : {
          iopBand: null,
          isProvisional: !1,
          reasoning: null,
          points: 0,
          hasConflict: !1,
          hasInvalidInput: !!(e || t),
        };
  }
  function Oe({
    iop: e,
    palpation: t,
    cupDiscRatio: n,
    thinRim: s,
    suspiciousFields: i,
    suspiciousPupils: u,
    vision: p,
  }) {
    var I;
    let d = Le(e),
      h = Se(t),
      w = Re(n);
    if (!d && t === "rock" && h) return !0;
    let b = Pe({ iop: e, palpation: t });
    return s ||
      i ||
      u ||
      ((I = te[p]) != null ? I : 0) > 0 ||
      n === "0.9-1" ||
      ["25-29", "gte30"].includes(b.iopBand)
      ? !0
      : !!((d || h) && w);
  }
  function Me({
    iop: e = null,
    palpation: t = null,
    cupDiscRatio: n = null,
    discSize: s = "Medium",
    thinRim: i = !1,
    suspiciousFields: u = !1,
    suspiciousPupils: p = !1,
    vision: d = "",
    riskFactors: h = [],
  }) {
    var Y, c, f;
    let w = it(h),
      b = Re(n) ? n : null,
      I = st(s),
      r = Pe({ iop: e, palpation: t }),
      a = 0,
      l = [],
      m = [];
    (i && ((a += 1), l.push("Thin Rim: +1")),
      r.hasConflict && l.push("Measured IOP selected; palpation ignored"),
      r.isProvisional && r.reasoning
        ? ((a += r.points), l.push(`${r.reasoning}: +${se(r.points)}`))
        : r.iopBand === "gte30"
          ? ((a += 3), l.push("IOP \u226530: +3"))
          : r.iopBand === "25-29"
            ? ((a += 2), l.push("IOP 25-29: +2"))
            : r.iopBand === "21-24" && ((a += 1), l.push("IOP 21-24: +1")),
      u && ((a += 1), l.push("Suspect Fields: +1")),
      p && ((a += 0.5), l.push("Suspect Pupils: +0.5")));
    let A = (Y = te[d]) != null ? Y : 0;
    A > 0 && ((a += A), l.push(`Vision ${d}: +${se(A)}`));
    let P = w.length * ne;
    (w.length > 0 &&
      ((a += P),
      w.forEach((v) => {
        m.push(`${v}: +${se(ne)}`);
      })),
      I === "Small"
        ? ((a += 2), l.push("Small disc: +2"))
        : I === "Large" && ((a -= 2), l.push("Large disc: -2")));
    let k = r.iopBand && (c = le[r.iopBand]) != null ? c : null,
      E = b ? de[b] : null,
      L = 0;
    (i && (L += 1),
      u && (L += 1),
      p && (L += 0.5),
      (L += A),
      (L += P),
      L >= pe && k !== null && (k -= 1),
      k !== null && (k = V(k, 1, 4)),
      (E = nt(E, I)),
      E !== null && (E = V(E, 1, 4)));
    let C = tt(k, E),
      _ = (f = G[C]) != null ? f : G.white,
      o = k && E ? `cell_r${k}_c${E}` : null,
      y = k !== null && E !== null,
      x = r.isProvisional && t === "rock",
      M = b === "0.9-1",
      q = i || u,
      D = q && (C === "white" || C === "green");
    D &&
      ((_ = G.orange),
      l.push("Referral floor applied: suspicious rim or field finding"));
    let O = "",
      B = "black";
    (x
      ? ((O = ue.message), (B = ue.textColour))
      : y
        ? ((O = r.isProvisional ? `${Z}${_.message}` : _.message),
          (B = _.textColour))
        : r.hasInvalidInput
          ? (O = "INCOMPLETE: Select a valid pressure input")
          : (O = r.isProvisional
              ? `${Z}Select C/D to complete risk grid`
              : "INCOMPLETE: Select C/D to complete risk grid"),
      !x &&
        !y &&
        (q || ["25-29", "gte30"].includes(r.iopBand)
          ? ((O = `${r.isProvisional ? Z : ""}${G.orange.message}`),
            (B = G.orange.textColour))
          : !r.iopBand &&
            !r.hasInvalidInput &&
            (O = "INCOMPLETE: Record pressure and C/D where available")),
      M &&
        (x || C === "red"
          ? (O += " \xB7 END-STAGE: Assess fellow eye")
          : ((O = `${r.isProvisional ? Z : ""}${G.darkgrey.message}`),
            (B = G.darkgrey.textColour))));
    let J = p || A > 0;
    if (J) {
      let v =
        "Assess reduced vision or abnormal pupils; cause may not be glaucoma.";
      !x &&
      !M &&
      ((!y && !q && !["25-29", "gte30"].includes(r.iopBand)) ||
        (y && !D && ["white", "green"].includes(C)))
        ? ((O = `CHECK: ${v}`), (B = "orange"))
        : (O += ` \xB7 ${v}`);
    }
    let ee = y
        ? D || (J && ["white", "green"].includes(C))
          ? "Grid position shown; additional findings override routine advice."
          : ""
        : "Grid incomplete \u2014 advice uses available findings.",
      ie =
        r.iopBand === null
          ? "none"
          : r.isProvisional
            ? "palpation"
            : "tonometry";
    return {
      riskScore: Ae(a),
      reasoningDetails: l,
      riskFactorStrings: m,
      rowNum: k,
      colNum: E,
      cellId: o,
      cellColour: C,
      urgencyMessage: O,
      urgencyTextColour: B,
      isProvisionalPressure: r.isProvisional,
      isRockAcuteWarning: x,
      hasPressureConflict: r.hasConflict,
      hasReferralFloor: D,
      isEndStage: M,
      gridNote: ee,
      pressureSource: ie,
      resolvedIopBand: r.iopBand,
      togglePoints: Ae(L),
      cupDiscRatio: b,
      discSize: I,
    };
  }
  function Ne({
    eye: e = null,
    cupDiscRatio: t,
    discSize: n,
    reasoningDetails: s,
    riskFactorStrings: i,
    riskScore: u,
    gridNote: p = "",
  }) {
    let d = [];
    (e && d.push(`Eye: ${K(e)}`),
      t && d.push(`C/D: ${K(t)}`),
      d.push(`DS: ${K(n)}`),
      s.length > 0 && d.push(s.map(K).join("; ")),
      i.length > 0 && d.push(`Risks: (${i.map(K).join(", ")})`));
    let h = d.length > 0 ? d.join("; ") : "";
    return `${p ? `${K(p)}<br>` : ""}${h}; Supporting points (C/D shown on chart): <b>${se(u)}</b>`;
  }
  function at(e, t) {
    let n = t.querySelector(`input[name="${e}"]:checked`);
    return n ? n.value : null;
  }
  function me(e, t) {
    let n = t.querySelector(`input[name="${e}"]`);
    return !!(n && n.checked);
  }
  function ot(e, t) {
    return R(`input[name="${e}"]:checked`, t).map((n) => n.value);
  }
  function rt(e) {
    R('input[type="radio"][data-toggleable="true"]', e).forEach((n) => {
      n.addEventListener("click", () => {
        if (n.checked && n.dataset.toggled === "true") {
          ((n.checked = !1),
            (n.dataset.toggled = "false"),
            n.dispatchEvent(new Event("change", { bubbles: !0 })));
          return;
        }
        (R(`input[name="${n.name}"]`, e).forEach((s) => {
          s.dataset.toggled = "false";
        }),
          (n.dataset.toggled = "true"));
      });
    });
  }
  function ct({ clearPalpationSelection: e, recalculateRisk: t }) {
    return (n) => {
      let s = n == null ? void 0 : n.target;
      ((s == null ? void 0 : s.name) === "iop" && s.checked && e(), t());
    };
  }
  function Te(e = document) {
    var _;
    let t = g(".questionnaire", e),
      n = g("#final-message", e),
      s = g("#reasoning-window", e),
      i = g("#reportButton", e),
      u = R('input[name="iop"]', e),
      p = R(".eye-button", e),
      d = R(".ratio-button", e),
      h = R(".disc-button", e),
      w = R(".palpation-button", e),
      b = R(".risk-cell", e),
      I = g("#vision", e);
    if (!t || !n || !s) return;
    let r = h.find((o) => o.classList.contains("selected")),
      a = {
        selectedEye: null,
        selectedRatio: null,
        selectedSize: (_ = r == null ? void 0 : r.dataset.size) != null ? _ : z,
        selectedPalpation: null,
      },
      l = null;
    rt(e);
    function m() {
      (b.forEach((o) => o.classList.remove("highlight")),
        (n.textContent = ""),
        (n.style.color = "black"),
        (s.textContent = ""),
        (l = null),
        i && (i.disabled = !0));
    }
    function A() {
      ((a.selectedPalpation = null),
        w.forEach((o) => {
          (o.classList.remove("is-active"),
            o.setAttribute("aria-pressed", "false"));
        }));
    }
    function P() {
      u.forEach((o) => {
        o.checked = !1;
      });
    }
    function k() {
      ((a.selectedEye = null),
        (a.selectedRatio = null),
        (a.selectedSize = z),
        (a.selectedPalpation = null),
        p.forEach((o) => {
          (o.classList.remove("selected"),
            o.setAttribute("aria-pressed", "false"));
        }),
        delete t.dataset.eye,
        d.forEach((o) => {
          (o.classList.remove("selected"),
            o.setAttribute("aria-pressed", "false"));
        }),
        h.forEach((o) => {
          let y = o.dataset.size === z;
          (o.classList.toggle("selected", y),
            o.setAttribute("aria-pressed", String(y)));
        }),
        w.forEach((o) => {
          (o.classList.remove("is-active"),
            o.setAttribute("aria-pressed", "false"));
        }),
        R("input", t).forEach((o) => {
          ((o.type === "radio" || o.type === "checkbox") && (o.checked = !1),
            o.dataset.toggled && (o.dataset.toggled = "false"));
        }),
        I && (I.value = ""),
        m());
    }
    function E() {
      return {
        eye: a.selectedEye,
        iop: at("iop", e),
        palpation: a.selectedPalpation,
        cupDiscRatio: a.selectedRatio,
        discSize: a.selectedSize,
        thinRim: me("thin_rims", e),
        suspiciousFields: me("field_of_vision_problem", e),
        suspiciousPupils: me("suspect_pupils", e),
        vision: I ? I.value : "",
        riskFactors: ot("other_risk_factors", e),
      };
    }
    function L(o, y) {
      if ((b.forEach((x) => x.classList.remove("highlight")), o.cellId)) {
        let x = e.getElementById(o.cellId);
        x && x.classList.add("highlight");
      }
      ((n.textContent = o.urgencyMessage),
        (n.style.color = o.urgencyTextColour),
        (s.innerHTML = Ne({ ...o, eye: a.selectedEye })),
        (l = {
          inputs: { ...y, riskFactors: [...y.riskFactors] },
          outcome: {
            ...o,
            reasoningDetails: [...o.reasoningDetails],
            riskFactorStrings: [...o.riskFactorStrings],
          },
        }),
        i && (i.disabled = !1));
    }
    function C() {
      let o = E();
      if (!Oe(o)) {
        m();
        return;
      }
      let y = Me(o);
      L(y, o);
    }
    return (
      p.forEach((o) => {
        o.addEventListener("click", () => {
          var y;
          (p.forEach((x) => {
            let M = x === o;
            (x.classList.toggle("selected", M),
              x.setAttribute("aria-pressed", String(M)));
          }),
            (a.selectedEye = (y = o.dataset.eye) != null ? y : null),
            a.selectedEye
              ? (t.dataset.eye = a.selectedEye)
              : delete t.dataset.eye,
            C());
        });
      }),
      d.forEach((o) => {
        o.addEventListener("click", () => {
          (d.forEach((y) => {
            let x = y === o;
            (y.classList.toggle("selected", x),
              y.setAttribute("aria-pressed", String(x)));
          }),
            (a.selectedRatio = o.dataset.ratio),
            C());
        });
      }),
      h.forEach((o) => {
        o.addEventListener("click", () => {
          var y;
          (h.forEach((x) => x.classList.remove("selected")),
            h.forEach((x) => x.setAttribute("aria-pressed", "false")),
            o.classList.add("selected"),
            o.setAttribute("aria-pressed", "true"),
            (a.selectedSize = (y = o.dataset.size) != null ? y : z),
            C());
        });
      }),
      w.forEach((o) => {
        o.addEventListener("click", () => {
          var x;
          let y = (x = o.dataset.palpation) != null ? x : null;
          (a.selectedPalpation === y
            ? ((a.selectedPalpation = null),
              o.classList.remove("is-active"),
              o.setAttribute("aria-pressed", "false"))
            : (P(),
              w.forEach((M) => {
                (M.classList.remove("is-active"),
                  M.setAttribute("aria-pressed", "false"));
              }),
              o.classList.add("is-active"),
              o.setAttribute("aria-pressed", "true"),
              (a.selectedPalpation = y)),
            C());
        });
      }),
      t.addEventListener(
        "change",
        ct({ clearPalpationSelection: A, recalculateRisk: C }),
      ),
      C(),
      { resetAssessment: k, readRiskInputs: E, getReportData: () => l }
    );
  }
  var _e = {
      lte20: "\u226420 mmHg",
      "21-24": "21-24 mmHg",
      "25-29": "25-29 mmHg",
      gte30: "\u226530 mmHg",
    },
    $e = {
      normal: "Normal by palpation (provisional, no tonometer)",
      firm: "Firm by palpation (provisional, no tonometer)",
      rock: "Rock-hard by palpation (emergency warning)",
    };
  function lt(e) {
    return `${e.getDate()}/${e.getMonth() + 1}/${e.getFullYear()}`;
  }
  function dt(e) {
    let t = [];
    return (
      e.thinRim && t.push("Thin/notched rim or related disc sign"),
      e.suspiciousFields && t.push("Suspicious fields"),
      e.suspiciousPupils && t.push("Suspicious pupils"),
      t.length > 0 ? t.join("; ") : "None marked"
    );
  }
  function qe(e) {
    return e.iop && _e[e.iop]
      ? `Measured IOP ${_e[e.iop]}`
      : e.palpation && $e[e.palpation]
        ? $e[e.palpation]
        : "Not recorded";
  }
  function De({ inputs: e, outcome: t, date: n = new Date() }) {
    if (!e || !(t != null && t.urgencyMessage)) return "";
    let s =
      Array.isArray(e.riskFactors) && e.riskFactors.length > 0
        ? e.riskFactors.join("; ")
        : "None recorded";
    return [
      `Glaucoma report - ${lt(n)}`,
      `Eye: ${e.eye || "Not recorded"}`,
      `Pressure: ${qe(e)}`,
      `C/D ratio: ${e.cupDiscRatio || "Not recorded"}`,
      `Disc size: ${t.discSize || e.discSize || "Not recorded"}`,
      `Additional findings: ${dt(e)}`,
      `VA: ${e.vision || "Not recorded"}`,
      `Risk factors: ${s}`,
      "",
      `Output: ${t.urgencyMessage}`,
      ...(t.gridNote ? [t.gridNote] : []),
      `Supporting points (C/D shown on chart): ${t.riskScore}`,
      "",
      "Based only on the findings entered. Teaching and triage support, not a diagnosis.",
      "Painful red eye with sudden visual loss: emergency assessment. Do not use routine grid timescales.",
    ].join(`
`);
  }
  function Be({ inputs: e, outcome: t }) {
    var s;
    let n = [
      e.thinRim && "rim/disc sign",
      e.suspiciousFields && "suspicious fields",
      e.suspiciousPupils && "suspicious pupils",
    ].filter(Boolean);
    return [
      "Glaucoma " + (e.eye || "eye not recorded"),
      t.urgencyMessage,
      e.iop || e.palpation ? qe(e) : "IOP not recorded",
      e.cupDiscRatio && "C/D " + e.cupDiscRatio,
      e.discSize && "Grid disc size " + e.discSize,
      e.vision && "VA " + e.vision,
      n.join(", "),
      ((s = e.riskFactors) == null ? void 0 : s.length) &&
        "Risks: " + e.riskFactors.join(", "),
      t.gridNote,
    ];
  }
  function Fe(e, t) {
    var i;
    let n = (i = t.ownerDocument) != null ? i : t,
      s = n.createElement("textarea");
    try {
      return (
        (s.value = e),
        s.setAttribute("readonly", ""),
        (s.style.position = "fixed"),
        (s.style.opacity = "0"),
        n.body.appendChild(s),
        s.select(),
        !!n.execCommand("copy")
      );
    } catch (u) {
      return !1;
    } finally {
      s.remove();
    }
  }
  function Ge(e, t = document) {
    let n = g("#reportButton", t),
      s = g("#reportModal", t),
      i = g("#closeReportModal", t),
      u = g("#copyReportButton", t),
      p = g("#reportText", t),
      d = g("#reportCopyStatus", t);
    if (!e || !n || !s || !p) return;
    let h = null;
    function w() {
      (s.classList.remove("open"),
        s.setAttribute("aria-hidden", "true"),
        d && (d.textContent = ""),
        h instanceof HTMLElement && h.focus(),
        (h = null));
    }
    function b() {
      var m;
      let r = e.getReportData(),
        a = De(r != null ? r : {});
      if (!a) return;
      ((h = t.activeElement), (p.textContent = a));
      let l = g("#compactTrigger", t);
      (l && (l.onclick = () => window.ArclightNote.open(Be(r))),
        d && (d.textContent = ""),
        s.classList.add("open"),
        s.setAttribute("aria-hidden", "false"),
        (m = s.querySelector(".modal-content")) == null || m.focus());
    }
    async function I() {
      let r = p.textContent;
      if (!r) return;
      let a = !1;
      try {
        navigator.clipboard && window.isSecureContext
          ? (await navigator.clipboard.writeText(r), (a = !0))
          : (a = Fe(r, t));
      } catch (l) {
        a = Fe(r, t);
      }
      d && (d.textContent = a ? "Copied." : "Copy unavailable.");
    }
    (n.addEventListener("click", b),
      i == null || i.addEventListener("click", w),
      u == null || u.addEventListener("click", I),
      s.addEventListener("click", (r) => {
        r.target === s && w();
      }),
      t.addEventListener("keydown", (r) => {
        if (!s.classList.contains("open")) return;
        if (r.key === "Escape") {
          (r.preventDefault(), w());
          return;
        }
        if (r.key !== "Tab") return;
        let a = [
            ...s.querySelectorAll(
              'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          ],
          l = a[0],
          m = a[a.length - 1];
        r.shiftKey && t.activeElement === l
          ? (r.preventDefault(), m == null || m.focus())
          : !r.shiftKey &&
            t.activeElement === m &&
            (r.preventDefault(), l == null || l.focus());
      }));
  }
  function ut(e = window.location, t = navigator) {
    return "serviceWorker" in t && ["http:", "https:"].includes(e.protocol);
  }
  function We() {
    ut() &&
      window.addEventListener(
        "load",
        () => {
          navigator.serviceWorker
            .register("./sw.js", { scope: "./" })
            .catch((e) => {
              console.warn("Glaucoma offline support could not start.", e);
            });
        },
        { once: !0 },
      );
  }
  function pt(e) {
    var p;
    let t = document.getElementById("newAssessmentButton"),
      n = document.getElementById("newAssessmentStatus");
    if (!t || !n || !e) return;
    let s = !1,
      i = null,
      u = () => {
        ((s = !1),
          (t.textContent = "New assessment"),
          (n.textContent = ""),
          i && window.clearTimeout(i),
          (i = null));
      };
    ((p = window.ArclightNote) == null ||
      p.cancelOnLeave(t, () => {
        s && u();
      }),
      t.addEventListener("click", () => {
        if (!s) {
          ((s = !0),
            (t.textContent = "Confirm new assessment"),
            (n.textContent = "Press again to clear the assessment."),
            (i = window.setTimeout(u, 8e3)));
          return;
        }
        (i && window.clearTimeout(i),
          (i = null),
          e.resetAssessment(),
          (s = !1),
          (t.textContent = "New assessment"),
          (n.textContent = "Assessment cleared."));
      }));
  }
  function Ve() {
    let e = Te(document);
    (Ge(e, document), Ee(document), Ie(document), pt(e), We());
  }
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", Ve, { once: !0 })
    : Ve();
})();
