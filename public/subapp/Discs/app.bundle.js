"use strict";
(() => {
  var wt = { right: "RE", left: "LE" },
    ki = { "arclight-do": "Arclight (DO)", "holo-bio": "Holo (BIO)" },
    Ft = {
      "arclight-do": [
        {
          value: "posterior-pole",
          label: "Posterior pole",
          shortLabel: "Post pole",
        },
        {
          value: "disc-macula",
          label: "Disc and macula",
          shortLabel: "Disc+mac",
        },
        {
          value: "limited",
          label: "Limited glimpses only",
          shortLabel: "Limited",
        },
      ],
      "holo-bio": [
        {
          value: "posterior-pole",
          label: "Posterior pole",
          shortLabel: "Post pole",
        },
        {
          value: "disc-macula",
          label: "Disc and macula",
          shortLabel: "Disc+mac",
        },
        {
          value: "four-quadrants",
          label: "Four-quadrant sweep",
          shortLabel: "4 quad",
        },
        {
          value: "limited",
          label: "Limited glimpses only",
          shortLabel: "Limited",
        },
      ],
    };
  var Bt = [
    { value: "", label: "" },
    { value: "6/6", label: "6/6" },
    { value: "6/12", label: "6/12" },
    { value: "6/36", label: "6/36" },
    { value: "6/60", label: "6/60" },
    { value: "HM", label: "HM" },
    { value: "unable_test", label: "No test" },
    { value: "fix_follow_good", label: "Fix/follow" },
    { value: "fix_follow_poor", label: "No fix" },
  ];
  var Ti = [
      { key: "bp", label: "IOP checked", note: "record IOP if possible" },
      {
        key: "lipids",
        label: "Family history",
        note: "ask about glaucoma family history",
      },
      {
        key: "hba1c",
        label: "High myopia",
        note: "record high myopia if present",
      },
    ],
    vt = [
      {
        key: "clear",
        title: "No referable signs",
        tone: "neutral",
        modes: ["general", "glaucoma"],
        findings: [
          {
            key: "noReferableSignsSeen",
            label: "No referable disc signs seen in view obtained",
            shortLabel: "No signs",
            group: "clear",
            detail:
              "Use only when no referable disc signs are seen in the view obtained. It does not replace symptoms, pupils, fields or local review pathways.",
          },
        ],
      },
      {
        key: "npdr",
        title: "General disc variants",
        tone: "green",
        modes: ["general"],
        findings: [
          {
            key: "discDrusen",
            label: "Disc drusen or pseudo-swelling",
            shortLabel: "Drusen",
            group: "npdr",
            detail:
              "Lumpy elevated disc appearance that can mimic true disc swelling. If symptomatic or uncertain, manage as swelling.",
          },
          {
            key: "anomalousTiltedDisc",
            label: "Tilted or anomalous disc",
            shortLabel: "Tilted",
            group: "npdr",
            detail:
              "Congenital tilt, myopic disc shape or unusual vessel entry can distort the cup and margin. Compare with the other eye and previous records.",
          },
          {
            key: "crowdedDisc",
            label: "Small crowded disc",
            shortLabel: "Crowded",
            group: "npdr",
            detail:
              "A small crowded disc may look raised and has little visible cup. Distinguish from true swelling, especially if symptoms are present.",
          },
          {
            key: "peripapillaryAtrophy",
            label: "Peripapillary atrophy or pigment change",
            shortLabel: "PPA",
            group: "npdr",
            detail:
              "Peripapillary atrophy, crescent or pigment change is common in myopia and can alter glaucoma assessment.",
          },
        ],
      },
      {
        key: "macula",
        title: "Concerning disc signs",
        tone: "orange",
        modes: ["general", "glaucoma"],
        findings: [
          {
            key: "opticDiscPallor",
            label: "Optic disc pallor",
            shortLabel: "Pallor",
            group: "macula",
            detail:
              "Pallor may indicate optic nerve damage. Reduced VA, field loss or an abnormal pupil should increase urgency.",
          },
          {
            key: "cupDisc06",
            label: "C/D about 0.6",
            shortLabel: "C/D 0.6",
            group: "macula",
            modes: ["glaucoma"],
            detail:
              "A moderate cup is more suspicious when the rim is thin, the disc is small, the fellow eye differs or fields match.",
          },
          {
            key: "thinRim",
            label: "Thin neuroretinal rim",
            shortLabel: "Thin rim",
            group: "macula",
            modes: ["glaucoma"],
            detail:
              "Diffuse or focal rim thinning makes glaucoma more likely, especially with matching field loss or progression.",
          },
        ],
      },
      {
        key: "context",
        title: "Cup and size context",
        tone: "green",
        modes: ["glaucoma"],
        findings: [
          {
            key: "cupDisc03",
            label: "C/D about 0.3",
            shortLabel: "C/D 0.3",
            group: "context",
            modes: ["glaucoma"],
            detail:
              "A small cup is usually lower risk if the rim is healthy and the disc is not suspicious.",
          },
          {
            key: "smallDisc",
            label: "Small disc",
            shortLabel: "Small",
            group: "context",
            modes: ["glaucoma"],
            detail:
              "Small discs can have small cups. A moderate cup in a small disc is more suspicious.",
          },
          {
            key: "mediumDisc",
            label: "Medium disc",
            shortLabel: "Medium",
            group: "context",
            modes: ["glaucoma"],
            detail:
              "Medium disc size means cup/disc ratio can be interpreted more directly alongside rim health.",
          },
          {
            key: "largeDisc",
            label: "Large disc",
            shortLabel: "Large",
            group: "context",
            modes: ["glaucoma"],
            detail:
              "Large discs may have larger physiological cups. Judge the rim, not the cup alone.",
          },
        ],
      },
      {
        key: "urgent",
        title: "Urgent disc swelling",
        tone: "red",
        modes: ["general", "glaucoma"],
        findings: [
          {
            key: "swollenDisc",
            label: "Swollen disc",
            shortLabel: "Swollen",
            group: "urgent",
            detail:
              "Blurred disc margin, raised nerve head or obscured vessels can indicate papilloedema, optic neuritis, inflammation or vascular disease. True swelling is urgent.",
          },
        ],
      },
      {
        key: "glaucomaHigh",
        title: "Fast glaucoma signs",
        tone: "red",
        modes: ["glaucoma"],
        findings: [
          {
            key: "rimNotch",
            label: "Rim notch",
            shortLabel: "Notch",
            group: "glaucomaHigh",
            modes: ["glaucoma"],
            detail:
              "A focal rim notch is a strong glaucoma-pattern structural sign, especially with local nerve fibre layer loss.",
          },
          {
            key: "splinterHaemorrhage",
            label: "Splinter haemorrhage",
            shortLabel: "Splinter",
            group: "glaucomaHigh",
            modes: ["glaucoma"],
            detail:
              "A splinter or flame haemorrhage at the disc margin can indicate active nerve fibre layer damage or glaucoma progression.",
          },
          {
            key: "cupDisc09",
            label: "C/D about 0.9",
            shortLabel: "C/D 0.9",
            group: "glaucomaHigh",
            modes: ["glaucoma"],
            detail:
              "Very large cup with little remaining rim is high risk for advanced glaucoma, especially with vessel change or field loss.",
          },
          {
            key: "visibleLaminaCribrosa",
            label: "Visible lamina cribrosa",
            shortLabel: "Lam crib",
            group: "glaucomaHigh",
            modes: ["glaucoma"],
            detail:
              "Visible lamina pores suggest deep cupping. Interpret with rim loss, vessel displacement and fields.",
          },
          {
            key: "vesselBayoneting",
            label: "Vessel bayoneting or baring",
            shortLabel: "BV change",
            group: "glaucomaHigh",
            modes: ["glaucoma"],
            detail:
              "Baring of circumlinear vessels or bayoneting suggests rim loss and advanced cupping. Do not overcall simple early bending.",
          },
        ],
      },
    ],
    ve = vt.flatMap((e) => e.findings),
    zt = Object.fromEntries(ve.map((e) => [e.key, e])),
    Di = ve.map((e) => e.key),
    Ri = Di.filter((e) => e !== "noReferableSignsSeen"),
    Ni = ve.filter((e) => e.group === "npdr").map((e) => e.key),
    Pi = ve.filter((e) => e.group === "macula").map((e) => e.key),
    Oi = ve.filter((e) => e.group === "context").map((e) => e.key),
    Yt = ve.filter((e) => e.group === "urgent").map((e) => e.key),
    Gt = ve.filter((e) => e.group === "glaucomaHigh").map((e) => e.key),
    ks = [...Yt, ...Gt];
  function _i() {
    return Object.fromEntries(Di.map((e) => [e, !1]));
  }
  function ze(e) {
    return ve.filter((t) => !!e[t.key]).map((t) => t.label);
  }
  function qi(e, t) {
    var a, n;
    return (
      ((n = (a = Ft[e]) == null ? void 0 : a.find((l) => l.value === t)) == null
        ? void 0
        : n.label) || "Not recorded"
    );
  }
  function Pe(e) {
    var t;
    return (
      ((t = Bt.find((a) => a.value === e)) == null ? void 0 : t.label) ||
      "Not recorded"
    );
  }
  function $i({
    canvasWidth: e,
    canvasHeight: t,
    imageNaturalWidth: a,
    imageNaturalHeight: n,
    imageScale: l,
    zoomFactor: r,
    bgOffsetX: d,
    bgOffsetY: h,
    circleRadius: v,
    circleX: g,
    isRightEye: w,
  }) {
    let S = t / n,
      y = a * S,
      D = t,
      E = (e - y) / 2,
      I = 0,
      k = l * r,
      O = y * k,
      T = D * k,
      $ = E + (y - O) / 2 + d,
      c = I + (D - T) / 2 + h,
      ce = r,
      te = v * ce * S,
      de = w ? g : e - g;
    return {
      scaleFactor: S,
      drawnImageWidth: y,
      imageDrawOffsetX: E,
      scaledWidth: O,
      scaledHeight: T,
      offsetXPos: $,
      offsetYPos: c,
      windowScale: ce,
      effectiveCircleRadius: te,
      flippedCircleX: de,
    };
  }
  function Vi(e, t) {
    if (e <= t) return { min: e, max: t };
    let a = (e + t) / 2;
    return { min: a, max: a };
  }
  function Wi({
    canvasWidth: e,
    canvasHeight: t,
    imageNaturalWidth: a,
    imageNaturalHeight: n,
    imageScale: l = 1,
    circleRadius: r,
    zoomFactor: d,
  }) {
    let h = t / n,
      v = a * h,
      g = (e - v) / 2,
      w = 0,
      S = l * d,
      y = v * S,
      D = t * S,
      E = g + (v - y) / 2,
      I = w + (t - D) / 2,
      k = r * d * h,
      O = E + k,
      T = E + y - k,
      $ = I + k,
      c = I + D - k,
      ce = Vi(O, T),
      te = Vi($, c);
    return { minX: ce.min, maxX: ce.max, minY: te.min, maxY: te.max };
  }
  function Fi({
    circleX: e,
    circleY: t,
    velocityX: a,
    velocityY: n,
    bounds: l,
  }) {
    let r = e,
      d = t,
      h = a,
      v = n;
    return (
      r < l.minX && ((r = l.minX), (h *= -0.5)),
      r > l.maxX && ((r = l.maxX), (h *= -0.5)),
      d < l.minY && ((d = l.minY), (v *= -0.5)),
      d > l.maxY && ((d = l.maxY), (v *= -0.5)),
      { circleX: r, circleY: d, velocityX: h, velocityY: v }
    );
  }
  function Bi({ cataractLevel: e, darkTint: t, yellowTint: a }) {
    let n = e === 3 ? 0.3 : 0.55,
      l = 1 - t * 2.8 - a * 1.2;
    return Math.max(n, l);
  }
  var re = Object.freeze({
      rotateDegrees: 0,
      scale: 1,
      panXRatio: 0,
      panYRatio: 0,
      brightness: 1,
      contrast: 1,
      saturation: 1,
      flipVertical: !1,
    }),
    Y = Object.freeze({
      rotateDegrees: { min: -7, max: 7 },
      scale: { min: 0.85, max: 1.2 },
      panRatio: { min: -0.08, max: 0.08 },
      brightness: { min: 0.78, max: 1.22 },
      contrast: { min: 0.78, max: 1.22 },
      saturation: { min: 0.78, max: 1.22 },
    }),
    Ye = Object.freeze({
      jitterMultiplier: 1,
      shiftDistanceMultiplier: 1,
      shiftDurationMs: 600,
    }),
    Se = Object.freeze({
      jitterMultiplier: { min: 1, max: 4 },
      shiftDistanceMultiplier: { min: 1, max: 3.2 },
      shiftDurationMs: { min: 250, max: 2500 },
    }),
    On = Object.freeze(["horizontal", "vertical", "mixed"]),
    zi = Object.freeze({ slow: 1.05, med: 1.75, fast: 2.45 }),
    Yi = Object.freeze({ enabled: !1, direction: "horizontal", rate: "slow" });
  function _n() {
    let e = typeof window != "undefined",
      t =
        e && typeof window.matchMedia == "function"
          ? window.matchMedia("(pointer: coarse)").matches
          : !1,
      a = e ? Math.max(window.innerWidth || 0, window.innerHeight || 0) : 0,
      n = t || a <= 1100;
    return {
      isMobileLike: n,
      canvasScale: n ? 0.5 : 1,
      cataractBlurScale: n ? 0.42 : 1,
      occlusionSpotRatio: 1,
      occlusionBlurScale: n ? 0.45 : 1,
      baseJitterIntervalMs: n ? 24 : 16,
      cataractJitterIntervalMs: n ? 72 : 16,
    };
  }
  function Gi(e) {
    return typeof e != "string" || e.length === 0
      ? ""
      : e.split("?")[0].split("/").pop() || "";
  }
  function Ui(e) {
    return null;
  }
  function qn(e, t) {
    return typeof e != "string" ? "" : (t && Ui(e)) || e;
  }
  function Z(e, t, a, n) {
    let l = Number(e);
    return Number.isFinite(l) ? Math.max(t, Math.min(a, l)) : n;
  }
  function Vn(e) {
    let t = e && typeof e == "object" ? e : {};
    return {
      rotateDegrees: Z(
        t.rotateDegrees,
        Y.rotateDegrees.min,
        Y.rotateDegrees.max,
        re.rotateDegrees,
      ),
      scale: Z(t.scale, Y.scale.min, Y.scale.max, re.scale),
      panXRatio: Z(t.panXRatio, Y.panRatio.min, Y.panRatio.max, re.panXRatio),
      panYRatio: Z(t.panYRatio, Y.panRatio.min, Y.panRatio.max, re.panYRatio),
      brightness: Z(
        t.brightness,
        Y.brightness.min,
        Y.brightness.max,
        re.brightness,
      ),
      contrast: Z(t.contrast, Y.contrast.min, Y.contrast.max, re.contrast),
      saturation: Z(
        t.saturation,
        Y.saturation.min,
        Y.saturation.max,
        re.saturation,
      ),
      flipVertical: !!t.flipVertical,
    };
  }
  function $n(e) {
    let t = e && typeof e == "object" ? e : {};
    return {
      jitterMultiplier: Z(
        t.jitterMultiplier,
        Se.jitterMultiplier.min,
        Se.jitterMultiplier.max,
        Ye.jitterMultiplier,
      ),
      shiftDistanceMultiplier: Z(
        t.shiftDistanceMultiplier,
        Se.shiftDistanceMultiplier.min,
        Se.shiftDistanceMultiplier.max,
        Ye.shiftDistanceMultiplier,
      ),
      shiftDurationMs: Z(
        t.shiftDurationMs,
        Se.shiftDurationMs.min,
        Se.shiftDurationMs.max,
        Ye.shiftDurationMs,
      ),
    };
  }
  function ji({
    state: e,
    canvas: t,
    fovToggleCheckbox: a,
    fovLabelSmall: n,
    fovLabelLeft: l,
    fovLabelRight: r,
    eyeToggleCheckbox: d,
    eyeLabelRight: h,
    eyeLabelLeft: v,
    cataractSlider: g,
    cataractStops: w,
    viewSummary: S,
    explanation: y,
    conditionButtons: D,
    defaultImageSrc: E,
    explanationTemplates: I,
    cataractPresets: k,
    cataractOcclusionSpots: O,
    onDilationChange: T = null,
    onViewerCaseChange: $ = null,
  }) {
    let c = t.getContext("2d"),
      ce = 5,
      te = 80,
      de = Object.freeze({
        "arclight-do": Object.freeze({
          levels: Object.freeze([4, 8, 15]),
          defaultIndex: 1,
          undilatedDegrees: 8,
          dilatedDegrees: 15,
          showCornealReflex: !0,
          backgroundImageScale: 1,
          labels: Object.freeze({
            4: "Small (4\xB0)",
            8: "Normal (8\xB0)",
            15: "Dilated (15\xB0)",
          }),
        }),
        "holo-bio": Object.freeze({
          levels: Object.freeze([15, 25]),
          defaultIndex: 0,
          undilatedDegrees: 15,
          dilatedDegrees: 25,
          showCornealReflex: !1,
          backgroundImageScale: 0.72,
          labels: Object.freeze({
            15: "Undilated (15\xB0)",
            25: "Dilated (25\xB0)",
          }),
        }),
      }),
      fe = "arclight-do",
      $e = (8 / 5) * te,
      be = fe,
      U = 0,
      j = 0,
      We = 0,
      Fe = 0,
      ue = !1,
      lt = null,
      ae = 0,
      ne = 0,
      Ee = { x: 0, y: 0 },
      ct = { x: 0, y: 0 },
      ie = null,
      Ie = 0,
      Lt = 0,
      Oa = 1,
      je = 3,
      z = _n(),
      F = { ...re },
      Le = { ...Ye },
      _a = 400,
      ye = null,
      H = null,
      pe = null,
      oi = 0,
      li = 0,
      Me = null,
      me = { x: 0, y: 0 },
      ke = 0,
      qa = 2,
      Te = new Map(),
      De = new Map(),
      Be = new Map(),
      He = 640,
      ci = [],
      di = !1,
      R = new Image(),
      Mt = !0,
      X = document.createElement("button");
    ((X.type = "button"),
      (X.className = "viewer-image-status"),
      (X.textContent = "Loading image\u2026"),
      t.parentElement.append(X),
      X.addEventListener("click", () => Xe(e.viewer.activeImageSrc)),
      (R.onload = () => {
        ((Mt = !1),
          (X.hidden = !0),
          gt(),
          H === null && (H = requestAnimationFrame(Ke)));
      }),
      (R.onerror = () => {
        let i = Ui(e.viewer.activeImageSrc);
        if (!i || i === e.viewer.activeImageSrc) {
          ((X.textContent = "Image unavailable \u2014 retry"),
            (X.hidden = !1),
            (X.disabled = !1));
          return;
        }
        ((di = !0),
          e.viewer.conditionImageSrc === e.viewer.activeImageSrc &&
            (e.viewer.conditionImageSrc = i),
          (e.viewer.activeImageSrc = i),
          (R.src = i));
      }));
    function J(i, s, u, p) {
      (i.addEventListener(s, u, p),
        ci.push(() => {
          i.removeEventListener(s, u, p);
        }));
    }
    function _() {
      pe === null &&
        (pe = requestAnimationFrame((i) => {
          pe = null;
          let s = z.isMobileLike && e.viewer.cataractLevel > 0 ? 34 : 0,
            u =
              typeof i == "number"
                ? i
                : typeof window != "undefined" && window.performance
                  ? window.performance.now()
                  : Date.now();
          if (s > 0 && u - li < s) {
            _();
            return;
          }
          ((li = u), cn());
        }));
    }
    function ui(i, s, u = 0.25) {
      if (be !== "holo-bio") return;
      let p = Math.hypot(i, s);
      p > 0.5 && (Lt = Math.atan2(s, i));
      let f = Math.min(1, p / 70),
        b = Math.min(1, u * 0.35 + f * 0.8);
      Ie = Math.max(Ie * 0.7, b);
    }
    function Va() {
      Ie <= 0 ||
        ((Ie *= e.viewer.shiftInProgress ? 0.9 : 0.84), Ie < 0.025 && (Ie = 0));
    }
    function $a() {
      var s;
      let i =
        ((s = D[0]) == null ? void 0 : s.getAttribute("data-condition")) ||
        e.viewer.activeCondition ||
        "normal";
      ((e.viewer.activeImageSrc = E),
        (e.viewer.conditionImageSrc = E),
        (e.viewer.activeCondition = i),
        (e.viewer.isRightEye = !0),
        (e.viewer.isDiscVisible = !0),
        (e.viewer.cataractLevel = 0),
        (e.viewer.nystagmusEnabled = !!e.viewer.nystagmusEnabled),
        (e.viewer.nystagmusDirection = ut(e.viewer.nystagmusDirection)),
        (e.viewer.nystagmusRate = pt(e.viewer.nystagmusRate)),
        (e.viewer.shiftInProgress = !1),
        (be = e.mode || fe),
        (F = { ...re }),
        (Le = { ...Ye }),
        hi(),
        (a.value = String(B().defaultIndex)),
        ($e = yi(Re())),
        kt(i),
        Tt(i),
        Xe(E),
        fi(),
        Nt(),
        Pt(),
        Wa(),
        Fa());
    }
    function Wa() {
      let i = () => {
        wi(Rt());
      };
      (J(a, "input", i),
        J(a, "change", i),
        J(d, "change", () => {
          ((e.viewer.isRightEye = !d.checked), gt(), Nt());
        }),
        J(g, "input", () => {
          ((e.viewer.cataractLevel = Number(g.value)), Pt(), _());
        }),
        D.forEach((p) => {
          J(p, "click", () => {
            if (p.disabled) return;
            let b = p.getAttribute("data-condition") || "normal",
              A = p.getAttribute("data-image") || E;
            (kt(b),
              (e.viewer.activeCondition = b),
              (e.viewer.conditionImageSrc = A),
              (e.viewer.isDiscVisible = !0),
              Xe(A),
              Tt(b),
              $ == null || $({ condition: b, imagePath: A }));
          });
        }));
    }
    function kt(i) {
      D.forEach((s) => {
        let p = (s.getAttribute("data-condition") || "normal") === i;
        (s.classList.toggle("active", p),
          s.setAttribute("aria-pressed", p ? "true" : "false"));
      });
    }
    function Fa() {
      (J(t, "pointerdown", za),
        J(t, "pointermove", Ya),
        J(t, "pointerup", dt),
        J(t, "pointercancel", dt),
        J(t, "pointerleave", (s) => {
          s.pointerType === "mouse" && dt(s);
        }),
        J(window, "pointerup", dt),
        typeof document != "undefined" && J(document, "visibilitychange", Ba));
    }
    function Ba() {
      if (typeof document != "undefined") {
        if (document.hidden) {
          (H !== null && (cancelAnimationFrame(H), (H = null)),
            pe !== null && (cancelAnimationFrame(pe), (pe = null)),
            ie !== null && (cancelAnimationFrame(ie), (ie = null)));
          return;
        }
        (R.complete && H === null && (H = requestAnimationFrame(Ke)), _());
      }
    }
    function za(i) {
      (i.button !== void 0 && i.button !== 0) ||
        ((ue = !0),
        (lt = i.pointerId),
        (ae = 0),
        (ne = 0),
        t.setPointerCapture(i.pointerId),
        (t.style.cursor = "none"),
        pi(i),
        on());
    }
    function Ya(i) {
      !ue || i.pointerId !== lt || pi(i);
    }
    function dt(i) {
      ue &&
        ((typeof i.pointerId == "number" && i.pointerId !== lt) ||
          (typeof i.pointerId == "number" &&
            t.hasPointerCapture(i.pointerId) &&
            t.releasePointerCapture(i.pointerId),
          (ue = !1),
          (lt = null),
          (t.style.cursor = "crosshair"),
          ln()));
    }
    function pi(i) {
      let s = t.getBoundingClientRect();
      if (s.width === 0 || s.height === 0) return;
      let u = t.width / s.width,
        p = t.height / s.height,
        f = (i.clientX - s.left) * u,
        b = (i.clientY - s.top) * p,
        A = Ga(),
        L = Math.max(18, Math.min(64, A * 0.12)),
        x = U,
        P = j;
      ((U = f), (j = b - A - L), ui(U - x, j - P, 0.55), Je(), _());
    }
    function Ga() {
      if (!R.naturalHeight || t.height <= 0) return $e * je;
      let i = t.height / R.naturalHeight;
      return $e * je * i;
    }
    function Xe(i) {
      let s = qn(i, di);
      e.viewer.activeImageSrc = s;
      let u = Gi(R.src),
        p = Gi(s);
      if (R.complete && R.naturalWidth > 0 && u === p) {
        gt();
        return;
      }
      ((Mt = !0),
        (X.hidden = !1),
        (X.disabled = !0),
        (X.textContent = "Loading image\u2026"),
        c.clearRect(0, 0, t.width, t.height),
        (R.src = s));
    }
    function Ua({ condition: i, imagePath: s, imageScale: u } = {}) {
      let p = i || e.viewer.activeCondition || "normal",
        f = s || E,
        b = Number(u);
      (kt(p),
        (e.viewer.activeCondition = p),
        (e.viewer.conditionImageSrc = f),
        (e.viewer.caseImageScale = Number.isFinite(b) && b > 0 ? b : 1),
        (e.viewer.isDiscVisible = !0),
        Xe(f),
        Tt(p),
        $ == null ||
          $({
            condition: p,
            imagePath: f,
            imageScale: e.viewer.caseImageScale,
          }));
    }
    function ja(i) {
      let s = F.panXRatio * i.scaledWidth,
        u = F.panYRatio * i.scaledHeight,
        p = i.offsetXPos + s,
        f = i.offsetYPos + u;
      return {
        offsetXPos: p,
        offsetYPos: f,
        scaledWidth: i.scaledWidth,
        scaledHeight: i.scaledHeight,
        centreX: p + i.scaledWidth / 2,
        centreY: f + i.scaledHeight / 2,
      };
    }
    function mi(i) {
      let s = (F.rotateDegrees * Math.PI) / 180,
        u = F.flipVertical === !0;
      if (!(s === 0 && F.scale === 1 && !u)) {
        if (
          (c.translate(i.centreX, i.centreY),
          s !== 0 && c.rotate(s),
          F.scale !== 1 || u)
        ) {
          let p = u ? F.scale * -1 : F.scale;
          c.scale(F.scale, p);
        }
        c.translate(-i.centreX, -i.centreY);
      }
    }
    function Ha(i) {
      let s = i.brightness * F.brightness,
        u = i.contrast * F.contrast,
        p = i.saturation * F.saturation;
      return `blur(${Math.max(0, Math.min(6, i.blurPx))}px) brightness(${s}) contrast(${u}) saturate(${p})`;
    }
    function Xa(i) {
      F = Vn(i);
    }
    function Qa() {
      F = { ...re };
    }
    function Ka(i) {
      Le = $n(i);
    }
    function Ja() {
      Le = { ...Ye };
    }
    function Tt(i) {
      y && (y.innerHTML = I[i] || I.normal);
    }
    function B() {
      return de[be] || de[fe];
    }
    function hi() {
      let i = B().levels;
      ((a.min = "0"),
        (a.max = String(Math.max(0, i.length - 1))),
        (a.step = "1"));
    }
    function Dt() {
      return B().dilatedDegrees;
    }
    function Qe() {
      return B().undilatedDegrees;
    }
    function gi() {
      let i = Number.isFinite(e.viewer.caseImageScale)
        ? e.viewer.caseImageScale
        : 1;
      return Oa * i * (B().backgroundImageScale || 1);
    }
    function ut(i) {
      return On.includes(i) ? i : Yi.direction;
    }
    function pt(i) {
      return Object.prototype.hasOwnProperty.call(zi, i) ? i : Yi.rate;
    }
    function fi() {
      let i = Rt(),
        s = B().levels;
      (n &&
        (n.classList.toggle("active", i === 0),
        (n.textContent = s.length > 2 ? "Small" : "")),
        (l.textContent = s.length > 2 ? "Norm" : "Undilated"),
        (r.textContent = "Dilated"),
        l.classList.toggle("active", s.length > 2 ? i === 1 : i === 0),
        r.classList.toggle("active", s.length > 2 ? i === 2 : i === 1),
        a.setAttribute("aria-valuetext", `${Re()} degrees`),
        Ot());
    }
    function bi(i) {
      let s = B().levels,
        u = Number(i);
      return Number.isFinite(u)
        ? Math.max(0, Math.min(s.length - 1, Math.round(u)))
        : B().defaultIndex;
    }
    function Rt() {
      return bi(a.value);
    }
    function Re() {
      let i = B();
      return i.levels[Rt()] || i.undilatedDegrees;
    }
    function Za(i) {
      let s = Number(i);
      if (!Number.isFinite(s)) return B().defaultIndex;
      let u = B().defaultIndex,
        p = 1 / 0;
      return (
        B().levels.forEach((f, b) => {
          let A = Math.abs(f - s);
          A < p && ((p = A), (u = b));
        }),
        u
      );
    }
    function yi(i) {
      return (i / ce) * te;
    }
    function wi(i) {
      let s = bi(i),
        u = B().levels[s] || Qe();
      ((a.value = String(s)),
        ($e = yi(u)),
        Je(),
        _(),
        fi(),
        T == null || T(ft(), Re()));
    }
    function mt(i) {
      wi(Za(i));
    }
    function en() {
      return Re();
    }
    function Nt() {
      (h.classList.toggle("active", e.viewer.isRightEye),
        v.classList.toggle("active", !e.viewer.isRightEye),
        Ot());
    }
    function Pt() {
      let i = k.length - 1,
        s = Math.max(0, Math.min(i, Number(g.value) || 0));
      ((e.viewer.cataractLevel = s), (g.value = String(s)));
      let u = k[e.viewer.cataractLevel];
      (g.setAttribute("aria-valuetext", u.label),
        w.forEach((p, f) => {
          p.classList.toggle("active", f === s);
        }),
        Ot());
    }
    function Ot() {
      if (!S) return;
      let i = e.viewer.isRightEye ? "RE" : "LE",
        s = Re(),
        u = B().labels[s] || `${s} degrees`,
        p = k[e.viewer.cataractLevel] || k[0],
        f = p.label === "None" ? "No cataract" : p.label,
        b = `${i} - ${u} - ${f}`;
      ((S.textContent = b),
        S.setAttribute("aria-label", `Current viewing setup: ${b}`));
    }
    function _t(i, s) {
      let u = i === 3,
        p = i === 3 ? 2 : i,
        f = O[p];
      if (!f || f.length === 0) return null;
      let b = Math.max(0.2, Math.min(1, z.occlusionSpotRatio)),
        A = Math.max(1, Math.round(f.length * b)),
        L = b >= 1 ? f : f.slice(0, A);
      return {
        isDenseLevel: u,
        patchProfileLevel: p,
        spotsToRender: L,
        minDimension: s,
        levelBoost: [1, 1.3, 1.75][p] || 1,
        blurMultiplier: [1, 1, 0.68][p] || 1,
        blurCap: [14, 14, 11][p] || 14,
        outerAlphaCap: [0.72, 0.76, 0.8][p] || 0.72,
        coreAlphaCap: [0.8, 0.84, 0.88][p] || 0.8,
        coreBoost: [1.7, 1.9, 2.25][p] || 1.7,
        hardCoreStrengthBase: [0, 0, 0.36][p] || 0,
        hardCoreRadiusX: [0, 0, 0.3][p] || 0,
        hardCoreRadiusY: [0, 0, 0.2][p] || 0,
        coreBlurMultiplier: [0.45, 0.45, 0.28][p] || 0.45,
      };
    }
    function qt(i, s, u, p, f, b) {
      let A = s.radiusBoost || 1,
        L =
          typeof s.occlusionBlurScaleOverride == "number"
            ? s.occlusionBlurScaleOverride
            : z.occlusionBlurScale;
      s.spotsToRender.forEach((x) => {
        let P = u + (0.5 + x.x * 0.5) * f,
          Q = p + (0.5 + x.y * 0.5) * b,
          se = s.isDenseLevel ? 2 : 1,
          q = x.r * s.minDimension * 0.3 * se * A,
          bt = x.stretchX || 1,
          $t = x.stretchY || 1,
          Wt = x.angle || 0,
          Ze = x.blur * (s.minDimension / 900) * s.blurMultiplier * L,
          et = Math.max(0.45, Math.min(s.blurCap, Ze)),
          he = Math.min(s.outerAlphaCap, x.alpha * s.levelBoost),
          we = Math.min(
            s.coreAlphaCap,
            x.coreAlpha * s.levelBoost * s.coreBoost,
          );
        (i.save(),
          i.translate(P, Q),
          i.rotate(Wt),
          i.scale(bt, $t),
          (i.filter = `blur(${et}px)`));
        let V = i.createRadialGradient(0, 0, 0, 0, 0, q);
        if (
          (V.addColorStop(0, `rgba(4, 3, 2, ${he})`),
          V.addColorStop(0.55, `rgba(8, 6, 4, ${he * 0.82})`),
          V.addColorStop(1, "rgba(12, 8, 5, 0)"),
          (i.fillStyle = V),
          i.beginPath(),
          i.arc(0, 0, q, 0, 2 * Math.PI),
          i.fill(),
          we > 0)
        ) {
          let N = i.createRadialGradient(0, 0, 0, 0, 0, q * 0.46);
          (N.addColorStop(0, `rgba(0, 0, 0, ${we})`),
            N.addColorStop(0.8, `rgba(6, 4, 2, ${we * 0.46})`),
            N.addColorStop(1, "rgba(8, 5, 2, 0)"),
            (i.fillStyle = N),
            i.beginPath(),
            i.arc(0, 0, q * 0.46, 0, 2 * Math.PI),
            i.fill(),
            (i.filter = `blur(${Math.max(0.1, et * s.coreBlurMultiplier)}px)`),
            (i.fillStyle = `rgba(0, 0, 0, ${Math.min(0.88, we * 0.95)})`),
            i.beginPath(),
            i.ellipse(0, 0, q * 0.26, q * 0.16, 0, 0, 2 * Math.PI),
            i.fill());
          let Ne = z.isMobileLike
            ? s.hardCoreStrengthBase * 0.55
            : s.hardCoreStrengthBase;
          Ne > 0 &&
            ((i.filter = "none"),
            (i.fillStyle = `rgba(0, 0, 0, ${Math.min(Ne, we * 1.4)})`),
            i.beginPath(),
            i.ellipse(
              0,
              0,
              q * s.hardCoreRadiusX,
              q * s.hardCoreRadiusY,
              0,
              0,
              2 * Math.PI,
            ),
            i.fill());
        }
        i.restore();
      });
    }
    function tn(i) {
      if (!z.isMobileLike || i <= 0) return null;
      if (Te.has(i)) return Te.get(i);
      if (
        typeof document == "undefined" ||
        typeof document.createElement != "function"
      )
        return (Te.set(i, null), null);
      let s = _t(i, He);
      if (!s) return (Te.set(i, null), null);
      let u = document.createElement("canvas");
      ((u.width = He), (u.height = He));
      let p = u.getContext("2d");
      return p
        ? (p.save(),
          (p.globalCompositeOperation = "source-over"),
          qt(p, s, 0, 0, He, He),
          (p.filter = "none"),
          p.restore(),
          Te.set(i, u),
          u)
        : (Te.set(i, null), null);
    }
    function an(i, s) {
      if (!z.isMobileLike || i <= 0 || t.width <= 0 || t.height <= 0)
        return null;
      let u = `${i}:${t.width}x${t.height}`;
      if (De.has(u)) return De.get(u);
      if (
        typeof document == "undefined" ||
        typeof document.createElement != "function"
      )
        return (De.set(u, null), null);
      let p = document.createElement("canvas");
      ((p.width = t.width), (p.height = t.height));
      let f = p.getContext("2d");
      if (!f) return (De.set(u, null), null);
      (s.yellowTint > 0 &&
        ((f.fillStyle = `rgba(226, 188, 92, ${s.yellowTint})`),
        f.fillRect(0, 0, p.width, p.height)),
        s.darkTint > 0 &&
          ((f.fillStyle = `rgba(35, 24, 5, ${s.darkTint})`),
          f.fillRect(0, 0, p.width, p.height)),
        s.hazeTint > 0 &&
          ((f.fillStyle = `rgba(250, 236, 208, ${s.hazeTint})`),
          f.fillRect(0, 0, p.width, p.height)));
      let b = je * 1.12,
        A = p.width * b,
        L = p.height * b,
        x = (p.width - A) / 2,
        P = (p.height - L) / 2,
        Q = _t(i, Math.max(1, Math.min(A, L)));
      return (
        Q &&
          ((Q.radiusBoost = 1.08),
          (Q.occlusionBlurScaleOverride = 0.92),
          qt(f, Q, x, P, A, L),
          (f.filter = "none")),
        De.set(u, p),
        p
      );
    }
    function nn(i, s) {
      let u = an(i, s);
      u &&
        (c.save(),
        (c.globalCompositeOperation = "source-over"),
        c.drawImage(u, 0, 0, t.width, t.height),
        c.restore());
    }
    function sn(i, s, u, p, f) {
      let b = tn(f);
      if (b) {
        (c.save(),
          (c.globalCompositeOperation = "source-over"),
          c.drawImage(b, i, s, u, p),
          c.restore());
        return;
      }
      let A = Math.min(u, p),
        L = _t(f, A);
      L &&
        (c.save(),
        (c.globalCompositeOperation = "source-over"),
        qt(c, L, i, s, u, p),
        (c.filter = "none"),
        c.restore());
    }
    function ht() {
      return me.x === 0 && me.y === 0 ? !1 : ((me = { x: 0, y: 0 }), !0);
    }
    function vi(i) {
      if (!e.viewer.nystagmusEnabled) return ((ke = 0), ht());
      ke === 0 && (ke = i);
      let s = ut(e.viewer.nystagmusDirection),
        u = pt(e.viewer.nystagmusRate),
        f = (((i - ke) / 1e3) * zi[u]) % 1,
        b = Math.max(10, Math.min(42, t.width * 0.018)),
        A = b * 0.55,
        L =
          f < 0.75
            ? -b + (f / 0.75) * (2 * b)
            : b - ((f - 0.75) / 0.25) * (2 * b),
        x = {
          x: s === "vertical" ? 0 : L,
          y: s === "horizontal" ? 0 : s === "vertical" ? L : L >= 0 ? A : -A,
        };
      return Math.abs(me.x - x.x) < 0.02 && Math.abs(me.y - x.y) < 0.02
        ? !1
        : ((me = {
            x: parseFloat(x.x.toFixed(2)),
            y: parseFloat(x.y.toFixed(2)),
          }),
          !0);
    }
    function Si() {
      if (Me !== null) return;
      let i = (s) => {
        if (((Me = null), !e.viewer.nystagmusEnabled)) {
          ht() && _();
          return;
        }
        (vi(s), _(), (Me = requestAnimationFrame(i)));
      };
      Me = requestAnimationFrame(i);
    }
    function Ci() {
      Me !== null && (cancelAnimationFrame(Me), (Me = null));
    }
    function Ke(i) {
      let s =
          typeof i == "number"
            ? i
            : typeof window != "undefined" && window.performance
              ? window.performance.now()
              : Date.now(),
        u = z.isMobileLike && e.viewer.cataractLevel > 0,
        p = u ? z.cataractJitterIntervalMs : z.baseJitterIntervalMs;
      if (u && ue) {
        H = requestAnimationFrame(Ke);
        return;
      }
      if (s - oi < p) {
        H = requestAnimationFrame(Ke);
        return;
      }
      oi = s;
      let f = u ? 0.58 : 1,
        b = qa * Le.jitterMultiplier * f,
        A = Math.max(0.72, 0.85 - (Le.jitterMultiplier - 1) * 0.04),
        L = (Math.random() - 0.5) * b,
        x = (Math.random() - 0.5) * b;
      ((ae += L),
        (ne += x),
        (ae *= A),
        (ne *= A),
        (We += ae),
        (Fe += ne),
        vi(s),
        Je(),
        _(),
        (H = requestAnimationFrame(Ke)));
    }
    function rn(i = {}) {
      e.viewer.shiftInProgress = !0;
      let s = ue,
        u = ae,
        p = ne;
      ((ue = !1), (ae = 0), (ne = 0));
      let f = We,
        b = Fe,
        A = Z(i.distanceMultiplier, 0.25, 4, 1) * Le.shiftDistanceMultiplier,
        L = _a * A,
        x = Z(
          i.returnDelayMs,
          Se.shiftDurationMs.min,
          Se.shiftDurationMs.max,
          Le.shiftDurationMs,
        ),
        P = Math.random() * 2 * Math.PI;
      ((We += L * Math.cos(P)),
        (Fe += L * Math.sin(P)),
        ui(Math.cos(P), Math.sin(P), 0.7),
        Je(),
        _(),
        ye !== null && (clearTimeout(ye), (ye = null)),
        (ye = setTimeout(() => {
          ((We = f),
            (Fe = b),
            Je(),
            _(),
            (ue = s),
            (ae = u),
            (ne = p),
            (e.viewer.shiftInProgress = !1),
            (ye = null));
        }, x)));
    }
    function on() {
      if (z.isMobileLike || ie !== null) return;
      let i = () => {
        (ue
          ? (ct = {
              x: (Math.random() - 0.5) * 100,
              y: (Math.random() - 0.5) * 100,
            })
          : (ct = { x: 0, y: 0 }),
          (Ee.x += (ct.x - Ee.x) * 0.1),
          (Ee.y += (ct.y - Ee.y) * 0.1),
          _(),
          (ie = requestAnimationFrame(i)));
      };
      i();
    }
    function ln() {
      (ie !== null && (cancelAnimationFrame(ie), (ie = null)),
        (Ee = { x: 0, y: 0 }),
        _());
    }
    function gt() {
      if (!R.naturalWidth || !R.naturalHeight) return;
      let i = Math.max(0.45, Math.min(1, z.canvasScale));
      ((t.width = Math.max(1, Math.round(R.naturalWidth * i))),
        (t.height = Math.max(1, Math.round(R.naturalHeight * i))),
        (c.imageSmoothingEnabled = !0),
        (c.imageSmoothingQuality = z.isMobileLike ? "medium" : "high"),
        (U = t.width / 2),
        (j = t.height / 2),
        (ae = 0),
        (ne = 0),
        (We = 0),
        (Fe = 0),
        (me = { x: 0, y: 0 }),
        (ke = 0),
        De.clear(),
        Be.clear(),
        _());
    }
    function cn() {
      if (Mt || !R.naturalWidth || !R.naturalHeight) return;
      c.clearRect(0, 0, t.width, t.height);
      let i = $i({
          canvasWidth: t.width,
          canvasHeight: t.height,
          imageNaturalWidth: R.naturalWidth,
          imageNaturalHeight: R.naturalHeight,
          imageScale: gi(),
          zoomFactor: je,
          bgOffsetX: We + me.x,
          bgOffsetY: Fe + me.y,
          circleRadius: $e,
          circleX: U,
          isRightEye: e.viewer.isRightEye,
        }),
        s = k[e.viewer.cataractLevel] || k[0];
      (dn(i, s), hn(i), pn(i, s), fn(i), bn(), Va());
    }
    function Vt(i, s, u) {
      (c.beginPath(),
        c.arc(i, s, u, 0, 2 * Math.PI, !0),
        c.closePath(),
        c.clip());
    }
    function dn(i, s) {
      if (
        (c.save(),
        e.viewer.isRightEye || (c.translate(t.width, 0), c.scale(-1, 1)),
        Vt(i.flippedCircleX, j, i.effectiveCircleRadius),
        e.viewer.isDiscVisible)
      ) {
        let u = ja(i);
        (c.save(),
          be === "holo-bio" &&
            (c.translate(u.centreX, u.centreY),
            c.rotate(Math.PI),
            c.translate(-u.centreX, -u.centreY)),
          mi(u),
          (c.filter = Ha(s)),
          c.drawImage(
            R,
            0,
            0,
            R.naturalWidth,
            R.naturalHeight,
            u.offsetXPos,
            u.offsetYPos,
            u.scaledWidth,
            u.scaledHeight,
          ),
          (c.filter = "none"),
          c.restore(),
          z.isMobileLike && e.viewer.cataractLevel > 0
            ? nn(e.viewer.cataractLevel, s)
            : (un(s),
              c.save(),
              mi(u),
              sn(
                u.offsetXPos,
                u.offsetYPos,
                u.scaledWidth,
                u.scaledHeight,
                e.viewer.cataractLevel,
              ),
              c.restore()));
      } else ((c.fillStyle = "black"), c.fillRect(0, 0, t.width, t.height));
      c.restore();
    }
    function un(i) {
      (i.yellowTint > 0 &&
        ((c.fillStyle = `rgba(226, 188, 92, ${i.yellowTint})`),
        c.fillRect(0, 0, t.width, t.height)),
        i.darkTint > 0 &&
          ((c.fillStyle = `rgba(35, 24, 5, ${i.darkTint})`),
          c.fillRect(0, 0, t.width, t.height)),
        i.hazeTint > 0 &&
          ((c.fillStyle = `rgba(250, 236, 208, ${i.hazeTint})`),
          c.fillRect(0, 0, t.width, t.height)));
    }
    function pn(i, s) {
      B().showCornealReflex &&
        (c.save(),
        Vt(U, j, i.effectiveCircleRadius),
        e.viewer.isDiscVisible && mn(i.effectiveCircleRadius, s),
        c.restore());
    }
    function mn(i, s) {
      let u = Bi({
          cataractLevel: e.viewer.cataractLevel,
          darkTint: s.darkTint,
          yellowTint: s.yellowTint,
        }),
        f =
          375 *
          (R.naturalHeight > 0
            ? Math.max(0.45, Math.min(1, t.height / R.naturalHeight))
            : 1),
        b = 1.3,
        A = 0.6 * f * b,
        L = 0.5 * f * b,
        x = 0.7,
        P = A * x,
        Q = L * x,
        se = U + Ee.x,
        q = j + 0.3 * i + Ee.y;
      (c.save(),
        c.translate(se, q),
        c.scale(1, -1),
        c.translate(-se, -q),
        Ai(se, q, A, L, 0.5 * u),
        Ai(se, q, P, Q, u),
        c.restore());
    }
    function Ai(i, s, u, p, f) {
      let b = u / 2,
        A = p / 2,
        L = A * 0.6;
      (c.beginPath(),
        c.ellipse(i, s, b, A, 0, Math.PI, 2 * Math.PI, !1),
        c.ellipse(i, s, b, L, 0, 0, Math.PI, !1),
        c.closePath(),
        (c.fillStyle = `rgba(255,255,255,${f})`),
        c.fill());
    }
    function hn(i) {
      if (be !== "holo-bio" || !e.viewer.isDiscVisible) return;
      let s = Math.max(0.45, 1 - e.viewer.cataractLevel * 0.16),
        u = Math.min(0.96, Ie * 1.25 * s);
      if (u < 0.03) return;
      let p = i.effectiveCircleRadius,
        f = U,
        b = j,
        A = Math.max(-0.06, Math.min(0.06, Math.sin(Lt) * 0.06)),
        L =
          typeof window != "undefined" && window.performance
            ? window.performance.now()
            : Date.now(),
        x = 0.88 + 0.16 * Math.sin(L * 0.011 + Lt * 2),
        P = gn(p);
      P &&
        (c.save(),
        Vt(f, b, p),
        (c.globalCompositeOperation = "source-over"),
        (c.globalAlpha = Math.max(0, Math.min(0.96, u * x))),
        c.translate(f, b),
        c.rotate(A),
        c.drawImage(P.canvas, -P.centre, -P.centre),
        c.restore());
    }
    function gn(i) {
      if (typeof document == "undefined") return null;
      let s = Math.max(1, Math.round(i)),
        u = z.isMobileLike,
        p = `${u ? "m" : "d"}-${s}`;
      if (Be.has(p)) return Be.get(p);
      let f = Math.ceil(s * 0.38),
        b = s + f,
        A = Math.ceil(b * 2),
        L = document.createElement("canvas");
      ((L.width = A), (L.height = A));
      let x = L.getContext("2d");
      if (!x) return (Be.set(p, null), null);
      let P = -0.78,
        Q = 1.22,
        se = P + Math.PI,
        q = Q + Math.PI,
        bt = s * 0.87,
        $t = Math.max(14, s * 0.38),
        Wt = Math.max(5, s * 0.13),
        Ze = u ? 40 : 28,
        et = u ? 0.018 : 0.012,
        he = ({
          arcRadius: V,
          lineWidth: N,
          start: Ne,
          end: xi,
          colourAt: Rn,
        }) => {
          for (let yt = 0; yt < Ze; yt += 1) {
            let Ei = yt / Ze,
              Ii = (yt + 1) / Ze,
              Li = (Ei + Ii) / 2,
              Mi = Math.pow(Math.sin(Math.PI * Li), 1.15);
            if (Mi <= 0) continue;
            let Nn = Ne + (xi - Ne) * Math.max(0, Ei - et),
              Pn = Ne + (xi - Ne) * Math.min(1, Ii + et);
            ((x.strokeStyle = Rn(Li, Mi)),
              (x.lineWidth = N),
              x.beginPath(),
              x.arc(b, b, V, Nn, Pn),
              x.stroke());
          }
        };
      ((x.imageSmoothingEnabled = !0),
        (x.imageSmoothingQuality = u ? "medium" : "high"),
        (x.globalCompositeOperation = "source-over"),
        (x.filter = u ? "none" : `blur(${Math.max(1.8, s * 0.014)}px)`),
        (x.lineCap = "round"),
        (x.lineJoin = "round"),
        he({
          arcRadius: bt,
          lineWidth: $t,
          start: P,
          end: Q,
          colourAt: (V, N) =>
            V > 0.76
              ? `rgba(91, 207, 255, ${0.62 * N})`
              : V > 0.58
                ? `rgba(255, 172, 52, ${0.76 * N})`
                : `rgba(255, 223, 112, ${0.98 * N})`,
        }),
        he({
          arcRadius: s * 0.94,
          lineWidth: Math.max(7, s * 0.16),
          start: 0.08,
          end: Q,
          colourAt: (V, N) =>
            V < 0.28
              ? "rgba(255, 255, 255, 0)"
              : `rgba(43, 124, 255, ${0.76 * N})`,
        }),
        he({
          arcRadius: bt,
          lineWidth: Wt,
          start: se,
          end: q,
          colourAt: (V, N) =>
            V > 0.7
              ? `rgba(87, 196, 255, ${0.25 * N})`
              : V > 0.52
                ? `rgba(255, 177, 58, ${0.24 * N})`
                : `rgba(255, 228, 128, ${0.32 * N})`,
        }),
        he({
          arcRadius: s * 0.94,
          lineWidth: Math.max(2, s * 0.042),
          start: se + 0.18,
          end: q - 0.08,
          colourAt: (V, N) => `rgba(78, 163, 255, ${0.2 * N})`,
        }),
        (x.filter = "none"),
        he({
          arcRadius: s * 0.985,
          lineWidth: Math.max(1, s * 0.012),
          start: P + 0.08,
          end: Q - 0.08,
          colourAt: (V, N) => `rgba(255, 255, 255, ${0.22 * N})`,
        }),
        he({
          arcRadius: s * 0.985,
          lineWidth: Math.max(1, s * 0.007),
          start: se + 0.16,
          end: q - 0.16,
          colourAt: (V, N) => `rgba(255, 255, 255, ${0.08 * N})`,
        }));
      let we = { canvas: L, centre: b };
      return (Be.set(p, we), we);
    }
    function fn(i) {
      let s = 18 * i.windowScale * i.scaleFactor;
      (c.save(),
        c.beginPath(),
        c.arc(U, j, i.effectiveCircleRadius, 0, 2 * Math.PI, !0),
        (c.strokeStyle = "rgba(255, 255, 255, 0.24)"),
        (c.lineWidth = s * 2),
        c.stroke(),
        c.beginPath(),
        c.arc(U, j, i.effectiveCircleRadius, 0, 2 * Math.PI, !0),
        (c.strokeStyle = "rgba(255, 255, 255, 0.66)"),
        (c.lineWidth = s),
        c.stroke(),
        c.beginPath(),
        c.arc(U, j, i.effectiveCircleRadius, 0, 2 * Math.PI, !0),
        (c.strokeStyle = "rgba(255, 255, 255, 0.92)"),
        (c.lineWidth = Math.max(2, s * 0.5)),
        c.stroke(),
        c.restore());
    }
    function bn() {
      let i = Math.max(1, t.clientWidth || t.width),
        s = Math.max(1, t.clientHeight || t.height),
        u = t.width / i,
        p = t.height / s,
        f = Math.max(10, Math.min(16, i * 0.02)),
        b = Math.max(10, Math.min(13, i * 0.011)),
        A = f * u,
        L = s * 0.5 * p,
        x = b * u;
      (c.save(),
        (c.fillStyle = "rgba(148, 163, 184, 0.82)"),
        (c.font = `600 ${x}px 'Inter', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif`),
        (c.textAlign = "center"),
        (c.textBaseline = "middle"),
        e.viewer.isRightEye !== (be === "holo-bio")
          ? (c.save(),
            c.translate(A, L),
            c.rotate(-Math.PI / 2),
            c.fillText("Temporal", 0, 0),
            c.restore(),
            c.save(),
            c.translate(t.width - A, L),
            c.rotate(Math.PI / 2),
            c.fillText("Nasal", 0, 0),
            c.restore())
          : (c.save(),
            c.translate(A, L),
            c.rotate(-Math.PI / 2),
            c.fillText("Nasal", 0, 0),
            c.restore(),
            c.save(),
            c.translate(t.width - A, L),
            c.rotate(Math.PI / 2),
            c.fillText("Temporal", 0, 0),
            c.restore()),
        c.restore());
    }
    function Je() {
      if (!R.naturalWidth || !R.naturalHeight) return;
      let i = Wi({
          canvasWidth: t.width,
          canvasHeight: t.height,
          imageNaturalWidth: R.naturalWidth,
          imageNaturalHeight: R.naturalHeight,
          imageScale: gi(),
          circleRadius: $e,
          zoomFactor: je,
        }),
        s = Fi({
          circleX: U,
          circleY: j,
          velocityX: ae,
          velocityY: ne,
          bounds: i,
        });
      ((U = s.circleX),
        (j = s.circleY),
        (ae = s.velocityX),
        (ne = s.velocityY));
    }
    function yn() {
      Re() !== Qe() && mt(Qe());
    }
    function wn(i) {
      let s = !!i;
      ft() !== s && mt(s ? Dt() : Qe());
    }
    function ft() {
      return Re() === Dt();
    }
    function vn(i) {
      let s = de[i] ? i : fe;
      if (be === s) return;
      let u = ft();
      ((be = s), hi(), mt(u ? Dt() : Qe()), _());
    }
    function Sn(i) {
      let s = !!i;
      e.viewer.isRightEye !== s &&
        ((d.checked = !s), (e.viewer.isRightEye = s), gt(), Nt());
    }
    function Cn() {
      return e.viewer.isRightEye;
    }
    function An(i) {
      let s = k.length - 1,
        u = Math.max(0, Math.min(s, Number(i) || 0));
      Number(g.value) !== u && ((g.value = String(u)), Pt(), _());
    }
    function xn() {
      return Number(g.value) || 0;
    }
    function En(i) {
      let s = !!i;
      e.viewer.nystagmusEnabled !== s &&
        ((e.viewer.nystagmusEnabled = s),
        (ke = 0),
        s ? Si() : (Ci(), ht()),
        _());
    }
    function In({ direction: i, rate: s } = {}) {
      ((e.viewer.nystagmusDirection = ut(i || e.viewer.nystagmusDirection)),
        (e.viewer.nystagmusRate = pt(s || e.viewer.nystagmusRate)),
        (ke = 0),
        e.viewer.nystagmusEnabled && Si(),
        _());
    }
    function Ln() {
      return {
        enabled: !!e.viewer.nystagmusEnabled,
        direction: ut(e.viewer.nystagmusDirection),
        rate: pt(e.viewer.nystagmusRate),
      };
    }
    function Mn(i) {
      ((e.viewer.isDiscVisible = i), _());
    }
    function kn(i) {
      (D.forEach((s) => {
        s.disabled = i;
      }),
        (a.disabled = i),
        (d.disabled = i),
        (g.disabled = i));
    }
    function Tn() {
      return e.viewer.conditionImageSrc || E;
    }
    function Dn() {
      (X.remove(),
        ci.splice(0).forEach((i) => {
          i();
        }),
        H !== null && (cancelAnimationFrame(H), (H = null)),
        pe !== null && (cancelAnimationFrame(pe), (pe = null)),
        ie !== null && (cancelAnimationFrame(ie), (ie = null)),
        ye !== null && (clearTimeout(ye), (ye = null)),
        Ci(),
        ht(),
        (e.viewer.shiftInProgress = !1),
        Te.clear(),
        De.clear(),
        Be.clear());
    }
    return {
      initialize: $a,
      doGazeShift: rn,
      setDiscVisible: Mn,
      setImageSource: Xe,
      setViewerCase: Ua,
      setViewerMode: vn,
      setViewerControlsDisabled: kn,
      ensureUndilated: yn,
      setDilated: wn,
      getIsDilated: ft,
      setRightEye: Sn,
      getIsRightEye: Cn,
      setCataractLevel: An,
      getCataractLevel: xn,
      setNystagmusEnabled: En,
      setNystagmusConfig: In,
      getNystagmusConfig: Ln,
      setTimedAugmentation: Xa,
      clearTimedAugmentation: Qa,
      setTimedMotionProfile: Ka,
      clearTimedMotionProfile: Ja,
      setFovDegrees: mt,
      getFovDegrees: en,
      getActiveConditionImagePath: Tn,
      destroy: Dn,
    };
  }
  var ee = Object.freeze([
      {
        id: "case-01",
        label: "1",
        title: "Case 1",
        summary: "Normal disc",
        description: [
          "Clear margins, healthy rim and small physiological cup.",
          "Fine vessels and nerve fibre layer remain visible around the disc.",
          "Use this as the general comparison image.",
        ],
        src: "assets/images/discs/case-01.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-01_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-01_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-02",
        label: "2",
        title: "Case 2",
        summary: "Disc swelling",
        description: [
          "Blurred disc margin, raised nerve head or obscured vessels suggest swelling.",
          "Check symptoms, VA, pupils and both discs carefully.",
          "True swelling or uncertainty should trigger urgent clinical review.",
        ],
        src: "assets/images/discs/case-02.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-02_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-02_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-03",
        label: "3",
        title: "Case 3",
        summary: "Diffuse atrophy",
        description: [
          "Diffuse optic disc pallor or atrophy.",
          "Compare rim colour, vessel calibre and the fellow eye.",
          "Reduced VA, field loss or abnormal pupil increases concern.",
        ],
        src: "assets/images/discs/case-03.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-03_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-03_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-04",
        label: "4",
        title: "Case 4",
        summary: "Cupped disc",
        description: [
          "Cupped disc for glaucoma-pattern recognition.",
          "Judge rim thickness, disc size, asymmetry and cup/disc ratio together.",
          "Look for notch, splinter haemorrhage, vessel change and field context.",
        ],
        src: "assets/images/discs/case-04.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-04_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-04_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-05",
        label: "5",
        title: "Case 5",
        summary: "Temporal atrophy",
        description: [
          "Temporal pallor, peripapillary atrophy or tilted-disc pattern.",
          "Compare both eyes, refraction and previous records where available.",
          "Myopia and tilt can make the cup and margin look misleading.",
        ],
        src: "assets/images/discs/case-05.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-05_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-05_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-06",
        label: "6",
        title: "Case 6",
        summary: "Disc drusen",
        description: [
          "Disc drusen or pseudo-swelling pattern.",
          "Lumpy elevation can mimic true disc swelling.",
          "If symptoms, abnormal pupils or uncertainty are present, manage as swelling.",
        ],
        src: "assets/images/discs/case-06.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-06_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-06_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-07",
        label: "7",
        title: "Case 7",
        summary: "Hypoplasia",
        description: [
          "Small or hypoplastic disc appearance.",
          "Disc size changes how cup/disc ratio should be interpreted.",
          "Record VA, pupils, field concerns and whether the appearance is longstanding.",
        ],
        src: "assets/images/discs/case-07.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-07_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-07_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-08",
        label: "8",
        title: "Case 8",
        summary: "Morning glory",
        description: [
          "Congenital anomalous disc appearance such as morning glory.",
          "Look for excavation, radial vessels and surrounding pigment change.",
          "Do not treat as glaucoma cupping; arrange specialist review if new or uncertain.",
        ],
        src: "assets/images/discs/case-08.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-08_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-08_dark.webp?v=20260531-casesets",
      },
      {
        id: "case-09",
        label: "9",
        title: "Case 9",
        summary: "Myelination",
        description: [
          "Myelinated nerve fibre layer around the disc.",
          "White feathery nerve fibre change can obscure vessels.",
          "Record extent and avoid confusing it with swelling or exudate.",
        ],
        src: "assets/images/discs/case-09.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/case-09_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/case-09_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-01",
        label: "10",
        title: "Case 10",
        summary: "C/D 0.1 disc",
        description: [
          "Very small physiological cup with broad rim.",
          "Useful calibration image for rim width and cup estimation.",
          "A small cup alone does not exclude other disc disease.",
        ],
        src: "assets/images/discs/phys-01.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-01_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-01_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-03",
        label: "11",
        title: "Case 11",
        summary: "C/D 0.3 disc",
        description: [
          "Small physiological cup with a continuous rim.",
          "Compare the cup contour with the neuroretinal rim.",
          "Cup estimate should be interpreted with disc size and field context.",
        ],
        src: "assets/images/discs/phys-03.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-03_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-03_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-05",
        label: "12",
        title: "Case 12",
        summary: "C/D 0.5 disc",
        description: [
          "Moderate physiological cupping example.",
          "Assess rim thickness, symmetry and vessel course.",
          "Compare with the fellow eye and previous records where available.",
        ],
        src: "assets/images/discs/phys-05.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-05_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-05_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-07",
        label: "13",
        title: "Case 13",
        summary: "C/D 0.7 disc",
        description: [
          "Large physiological cup can still be normal when the rim is healthy.",
          "Check for focal rim thinning, asymmetry, notch or disc haemorrhage.",
          "Disc size, IOP, fields and previous records decide how suspicious this is.",
        ],
        src: "assets/images/discs/phys-07.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-07_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-07_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-a",
        label: "14",
        title: "Case 14",
        summary: "Normal baseline",
        description: [
          "Small physiological cup with broad continuous rim.",
          "Fine radial nerve fibre layer striations remain visible.",
          "Healthy comparison: no vessel displacement, lamina dots or true peripapillary atrophy.",
        ],
        src: "assets/images/discs/phys-a.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-a_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-a_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-b",
        label: "15",
        title: "Case 15",
        summary: "Early cupping",
        description: [
          "Temporal cup enlargement with first fine lamina dots.",
          "Rim starts to thin, but no clear nerve fibre defect is seen.",
          "Slight vessel bending only; do not overcall bayoneting.",
        ],
        src: "assets/images/discs/phys-b.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-b_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-b_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-c",
        label: "16",
        title: "Case 16",
        summary: "Moderate asymmetric glaucoma",
        description: [
          "Asymmetric temporal cup with sectoral rim notch.",
          "Local nerve fibre loss and superotemporal splinter haemorrhage.",
          "Vessels begin to kink; lamina pores become obvious.",
        ],
        src: "assets/images/discs/phys-c.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-c_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-c_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-d",
        label: "17",
        title: "Case 17",
        summary: "Advanced glaucoma loss",
        description: [
          "Deep steep cup with superior and inferior rim thinning.",
          "Two nerve fibre layer defects match arcuate damage zones.",
          "Exposed lamina and nasalised vessels with clear bayoneting.",
        ],
        src: "assets/images/discs/phys-d.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-d_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-d_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-e",
        label: "18",
        title: "Case 18",
        summary: "Very advanced cupping",
        description: [
          "Giant cup with severe rim loss, mainly nasal rim left.",
          "Only nasal nerve fibre layer remains clearly visible.",
          "Strong temporal atrophy, pigment crescent and choroidal show-through.",
        ],
        src: "assets/images/discs/phys-e.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-e_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-e_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-f",
        label: "19",
        title: "Case 19",
        summary: "End-stage cupping",
        description: [
          "Near-total excavation with minimal residual rim.",
          "No meaningful visible nerve fibre layer remains.",
          "Maximal lamina exposure, severe vessel displacement and bayoneting.",
        ],
        src: "assets/images/discs/phys-f.webp?v=20260531-casesets",
        thumbSrc: "assets/images/discs/phys-f_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-f_dark.webp?v=20260531-casesets",
      },
      {
        id: "phys-tilt",
        label: "20",
        title: "Case 20",
        summary: "Tilted normal disc",
        description: [
          "Tilted disc appearance can be a normal variant.",
          "Tilt and peripapillary atrophy can make cup/disc judgement harder.",
          "Compare both eyes and avoid over-calling glaucoma from tilt alone.",
        ],
        src: "assets/images/discs/phys-tilt.webp?v=20260531-casesets",
        thumbSrc:
          "assets/images/discs/phys-tilt_thumb.webp?v=20260531-casesets",
        darkSrc: "assets/images/discs/phys-tilt_dark.webp?v=20260531-casesets",
      },
    ]),
    tt = Object.freeze([
      {
        id: "neurology",
        label: "General discs",
        shortLabel: "General",
        caseIds: [
          "case-01",
          "case-02",
          "case-03",
          "case-04",
          "case-05",
          "case-06",
          "case-07",
          "case-08",
          "case-09",
        ],
      },
      {
        id: "normal-cups",
        label: "Normal cups",
        shortLabel: "Normal",
        caseIds: ["phys-01", "phys-03", "phys-05", "phys-07", "phys-tilt"],
      },
      {
        id: "glaucoma-loss",
        label: "Glaucoma sequence",
        shortLabel: "Progression",
        caseIds: ["phys-a", "phys-b", "phys-c", "phys-d", "phys-e", "phys-f"],
      },
    ]),
    Hi = ee[0].src,
    Xi = Object.freeze({
      "case-01":
        "<p>Use the viewing window to scan the image, then record View and Findings.</p>",
      normal:
        "<p>Use the viewing window to scan the image, then record View and Findings.</p>",
    }),
    Qi = [
      {
        label: "None",
        blurPx: 0,
        brightness: 1,
        contrast: 1,
        saturation: 1,
        yellowTint: 0,
        darkTint: 0,
        hazeTint: 0,
      },
      {
        label: "Slight",
        blurPx: 0.45,
        brightness: 0.92,
        contrast: 0.95,
        saturation: 0.9,
        yellowTint: 0.05,
        darkTint: 0.06,
        hazeTint: 0.015,
      },
      {
        label: "Med",
        blurPx: 1.65,
        brightness: 0.7,
        contrast: 0.76,
        saturation: 0.58,
        yellowTint: 0.2,
        darkTint: 0.24,
        hazeTint: 0.05,
      },
      {
        label: "Dense",
        blurPx: 3.2,
        brightness: 0.56,
        contrast: 0.66,
        saturation: 0.46,
        yellowTint: 0.34,
        darkTint: 0.4,
        hazeTint: 0.14,
      },
    ],
    Ki = [
      [],
      [
        {
          x: -0.34,
          y: -0.2,
          r: 0.2,
          alpha: 0.13,
          blur: 0.95,
          coreAlpha: 0.05,
          stretchX: 1.45,
          stretchY: 0.8,
          angle: -0.45,
        },
        {
          x: 0.4,
          y: 0.22,
          r: 0.16,
          alpha: 0.11,
          blur: 0.9,
          coreAlpha: 0.04,
          stretchX: 1.35,
          stretchY: 0.82,
          angle: 0.35,
        },
        {
          x: 0.06,
          y: 0.34,
          r: 0.13,
          alpha: 0.09,
          blur: 0.82,
          coreAlpha: 0.03,
          stretchX: 1.3,
          stretchY: 0.9,
          angle: -0.1,
        },
      ],
      [
        {
          x: -0.46,
          y: -0.3,
          r: 0.28,
          alpha: 0.26,
          blur: 1.2,
          coreAlpha: 0.1,
          stretchX: 1.75,
          stretchY: 0.74,
          angle: -0.62,
        },
        {
          x: 0.4,
          y: -0.16,
          r: 0.24,
          alpha: 0.23,
          blur: 1.12,
          coreAlpha: 0.09,
          stretchX: 1.6,
          stretchY: 0.78,
          angle: 0.52,
        },
        {
          x: 0.08,
          y: 0.34,
          r: 0.22,
          alpha: 0.21,
          blur: 1.08,
          coreAlpha: 0.08,
          stretchX: 1.55,
          stretchY: 0.8,
          angle: -0.22,
        },
        {
          x: -0.18,
          y: 0.02,
          r: 0.19,
          alpha: 0.18,
          blur: 1,
          coreAlpha: 0.07,
          stretchX: 1.5,
          stretchY: 0.85,
          angle: 0.12,
        },
        {
          x: 0.26,
          y: 0.1,
          r: 0.16,
          alpha: 0.16,
          blur: 0.94,
          coreAlpha: 0.06,
          stretchX: 1.4,
          stretchY: 0.88,
          angle: -0.35,
        },
      ],
      [
        {
          x: -0.5,
          y: -0.34,
          r: 0.34,
          alpha: 0.42,
          blur: 1.55,
          coreAlpha: 0.18,
          stretchX: 2,
          stretchY: 0.66,
          angle: -0.72,
        },
        {
          x: 0.42,
          y: -0.22,
          r: 0.31,
          alpha: 0.39,
          blur: 1.46,
          coreAlpha: 0.17,
          stretchX: 1.9,
          stretchY: 0.68,
          angle: 0.58,
        },
        {
          x: 0.14,
          y: 0.4,
          r: 0.29,
          alpha: 0.37,
          blur: 1.4,
          coreAlpha: 0.16,
          stretchX: 1.82,
          stretchY: 0.7,
          angle: -0.26,
        },
        {
          x: -0.1,
          y: 0.04,
          r: 0.27,
          alpha: 0.34,
          blur: 1.34,
          coreAlpha: 0.15,
          stretchX: 1.75,
          stretchY: 0.74,
          angle: 0.08,
        },
        {
          x: 0.32,
          y: 0.18,
          r: 0.24,
          alpha: 0.31,
          blur: 1.28,
          coreAlpha: 0.14,
          stretchX: 1.7,
          stretchY: 0.78,
          angle: -0.42,
        },
        {
          x: -0.3,
          y: 0.24,
          r: 0.21,
          alpha: 0.28,
          blur: 1.2,
          coreAlpha: 0.12,
          stretchX: 1.62,
          stretchY: 0.82,
          angle: 0.44,
        },
      ],
    ];
  function Ji() {
    return { distanceVA: "", viewQuality: "", areaSeen: "", findings: _i() };
  }
  function Ut() {
    return {
      mode: "arclight-do",
      dilation: "",
      systemicChecks: { bp: !1, lipids: !1, hba1c: !1 },
      viewer: {
        activeImageSrc: "",
        conditionImageSrc: "",
        activeCondition: "case-01",
        pigmentation: "light",
        isRightEye: !0,
        isDiscVisible: !0,
        cataractLevel: 0,
        caseImageScale: 1,
        nystagmusEnabled: !1,
        nystagmusDirection: "horizontal",
        nystagmusRate: "slow",
        shiftInProgress: !1,
      },
      eyes: { right: Ji(), left: Ji() },
    };
  }
  function Zi(e) {
    let t = Ut();
    return (
      (e.eyes = t.eyes),
      (e.systemicChecks = t.systemicChecks),
      (e.dilation = t.dilation),
      (e.mode = t.mode),
      e
    );
  }
  function ea(e, t) {
    ((e.mode = t),
      Object.keys(e.eyes).forEach((a) => {
        let n = e.eyes[a];
        Ft[t].some((l) => l.value === n.areaSeen) || (n.areaSeen = "");
      }));
  }
  function ta(e, t) {
    e.dilation = t;
  }
  function ia(e, t, a) {
    e.systemicChecks[t] = a;
  }
  function jt(e, t, a) {
    e.eyes[t].distanceVA = a;
  }
  function Ht(e, t, a, n) {
    e.eyes[t][a] = n;
  }
  var Wn = [
    ["smallDisc", "mediumDisc", "largeDisc"],
    ["cupDisc03", "cupDisc06", "cupDisc09"],
  ];
  function aa(e, t, a, n) {
    let l = e.eyes[t].findings;
    if (a === "noReferableSignsSeen") {
      ((l.noReferableSignsSeen = n),
        n &&
          Ri.forEach((r) => {
            l[r] = !1;
          }));
      return;
    }
    if (n) {
      let r = Wn.find((d) => d.includes(a));
      r == null ||
        r.forEach((d) => {
          l[d] = !1;
        });
    }
    ((l[a] = n), n && (l.noReferableSignsSeen = !1));
  }
  var W = {
      incomplete: 0,
      routineScreen: 1,
      ungradable: 2,
      routineReferral: 3,
      referSoon: 4,
      fastGlaucoma: 5,
      urgent: 6,
    },
    St = {
      incomplete: {
        title: "Record both eyes",
        next: "Complete R/L VA, view and findings.",
        tone: "neutral",
      },
      routineScreen: {
        title: "Routine disc check",
        next: "Continue local review pathway.",
        tone: "green",
      },
      ungradable: {
        title: "Ungradable (repeat)",
        next: "Repeat dilated view/photo. Refer if still poor.",
        tone: "orange",
      },
      routineReferral: {
        title: "Routine review",
        next: "Refer routinely when possible.",
        tone: "green",
      },
      referSoon: {
        title: "Soon",
        next: "Specialist review soon; escalate if acute symptoms, pupil or field concern.",
        tone: "orange",
      },
      fastGlaucoma: {
        title: "Fast glaucoma review",
        next: "Arrange rapid glaucoma or eye review.",
        tone: "red",
      },
      urgent: {
        title: "Urgent",
        next: "Same-day or rapid eye referral.",
        tone: "red",
      },
    },
    Fn = new Set(["6/36", "6/60", "HM", "fix_follow_poor"]),
    Bn = new Set(["unable_test"]),
    zn = new Set(["6/12", "fix_follow_good"]);
  function it(e, t) {
    return t.filter((a) => !!e[a]);
  }
  function at(e) {
    return e
      .map((t) => {
        var a, n;
        return (
          ((a = zt[t]) == null ? void 0 : a.shortLabel) ||
          ((n = zt[t]) == null ? void 0 : n.label)
        );
      })
      .filter(Boolean);
  }
  function Yn(e) {
    return Fn.has(e)
      ? "reduced"
      : Bn.has(e)
        ? "untestable"
        : zn.has(e)
          ? "mild"
          : "none";
  }
  function Gn(e) {
    return e.viewQuality === "clear" && e.areaSeen && e.areaSeen !== "limited";
  }
  function Un(e) {
    return (
      e.viewQuality === "ungradable" ||
      e.viewQuality === "partial" ||
      e.viewQuality === "hazy" ||
      e.areaSeen === "limited"
    );
  }
  function jn(e) {
    return !!(
      e.distanceVA ||
      e.viewQuality ||
      e.areaSeen ||
      Object.values(e.findings).some(Boolean)
    );
  }
  function Hn(e, t, a) {
    let n = wt[e],
      l = t.findings,
      r = it(l, Yt),
      d = it(l, Gt),
      h = it(l, Pi),
      v = it(l, Ni),
      g = it(l, Oi),
      S = [...r, ...d, ...h, ...v].length > 0,
      y = Yn(t.distanceVA),
      D = y === "reduced" || y === "untestable",
      E = h.length > 0 || (D && S),
      I = Un(t),
      k = Gn(t),
      O = jn(t),
      T = {
        eyeKey: e,
        eyeLabel: n,
        viewAdequate: k,
        viewLimited: I,
        selectedFindings: ze(l),
        vaRisk: y,
        priority: W.incomplete,
        actionKey: "incomplete",
        reasons: [],
        limitations: [],
        summary: "Not recorded",
      };
    if (r.length > 0)
      return {
        ...T,
        priority: W.urgent,
        actionKey: "urgent",
        reasons: at(r),
        limitations: I ? ["limited view"] : [],
        summary: "Urgent",
      };
    if (d.length > 0)
      return {
        ...T,
        priority: W.fastGlaucoma,
        actionKey: "fastGlaucoma",
        reasons: at(d),
        limitations: I ? ["limited view"] : [],
        summary: "Fast glaucoma review",
      };
    if (E) {
      let $ = at(h);
      return (
        D &&
          $.push(
            `${Pe(t.distanceVA)} VA${h.length === 0 ? " with disc signs" : ""}`,
          ),
        {
          ...T,
          priority: W.referSoon,
          actionKey: "referSoon",
          reasons: $,
          limitations: I ? ["limited view"] : [],
          summary: "Refer soon",
        }
      );
    }
    return v.length > 0
      ? {
          ...T,
          priority: W.routineReferral,
          actionKey: "routineReferral",
          reasons: at(v),
          limitations: I ? ["limited view"] : [],
          summary: "Routine referral",
        }
      : I
        ? {
            ...T,
            priority: W.ungradable,
            actionKey: "ungradable",
            reasons: [
              t.viewQuality === "ungradable"
                ? "Ungradable view"
                : "Limited view",
            ],
            limitations: ["not reassuring"],
            summary: "Ungradable",
          }
        : D
          ? {
              ...T,
              priority: W.referSoon,
              actionKey: "referSoon",
              reasons: [`${Pe(t.distanceVA)} VA without disc signs`],
              summary: "Review VA",
            }
          : l.cupDisc03 && k && t.distanceVA
            ? {
                ...T,
                priority: W.routineScreen,
                actionKey: "routineScreen",
                reasons: at(g),
                summary: "Cup context only",
              }
            : k && l.noReferableSignsSeen && t.distanceVA
              ? {
                  ...T,
                  priority: W.routineScreen,
                  actionKey: "routineScreen",
                  reasons: ["No disc signs in view"],
                  summary: "No referable signs",
                }
              : O
                ? {
                    ...T,
                    reasons: [
                      t.distanceVA
                        ? "Select no signs or disc findings"
                        : "VA not recorded",
                    ],
                    summary: "Incomplete",
                  }
                : T;
  }
  function Xn(e, t) {
    return e.priority !== t.priority
      ? t.priority - e.priority
      : e.eyeKey === "right"
        ? -1
        : t.eyeKey === "right"
          ? 1
          : 0;
  }
  function Qn(e) {
    let t = [];
    return (
      e.mode === "holo-bio" &&
        e.dilation !== "yes" &&
        t.push(
          e.dilation
            ? "Holo view not dilated."
            : "Dilation not recorded for Holo view.",
        ),
      t
    );
  }
  function Kn(e) {
    return e.length <= 1
      ? e[0] || ""
      : `${e.slice(0, -1).join(", ")} and ${e[e.length - 1]}`;
  }
  function Jn(e) {
    let t = [],
      a = [];
    return (
      Object.entries(e.systemicChecks).forEach(([n, l]) => {
        let r =
          n === "hba1c" ? "high myopia" : n === "bp" ? "IOP" : "family history";
        l ? t.push(r) : a.push(r);
      }),
      { checked: t, unchecked: a }
    );
  }
  function na(e) {
    let t = ["Check symptoms, pupils, fields and local pathway."];
    return (
      e.unchecked.length > 0 && t.push(`Add context: ${Kn(e.unchecked)}.`),
      t
    );
  }
  function Xt(e) {
    let t = Object.entries(e.eyes).map(([S, y]) => Hn(S, y, e)),
      a = [...t].sort(Xn),
      n = a[0],
      l = St[n.actionKey],
      r = n.priority === W.incomplete ? [] : Qn(e),
      d = Jn(e),
      h = t.filter((S) => S.actionKey === "incomplete"),
      v = t.filter((S) => S.viewLimited),
      g = [],
      w = [];
    if (
      (Object.entries(e.eyes).forEach(([S, y]) => {
        (y.findings.discDrusen &&
          w.push(`${wt[S]}: if symptomatic or uncertain, manage as swelling.`),
          y.findings.visibleLaminaCribrosa &&
            w.push(`${wt[S]}: interpret lamina with rim loss and fields.`));
      }),
      n.priority === W.incomplete)
    )
      g.push("R/L recording incomplete.");
    else if (n.priority === W.routineScreen)
      if (t.every((y) => y.actionKey === "routineScreen"))
        t.filter((D) => D.reasons.some((E) => E !== "No disc signs in view"))
          .length > 0
          ? t.forEach((D) => {
              let E = D.reasons.some((I) => I !== "No disc signs in view")
                ? D.reasons.join(", ")
                : "no referable disc signs";
              g.push(`${D.eyeLabel}: ${E}.`);
            })
          : g.push(
              "Both eyes have adequate views and no referable signs selected.",
            );
      else {
        if (t.find((E) => E.viewLimited)) return Zn(e, t, r, d);
        if (t.find((E) => E.actionKey === "incomplete")) return es(t, r, d);
      }
    else
      a.filter(
        (y) => y.priority === n.priority && y.priority > W.incomplete,
      ).forEach((y) => {
        g.push(
          `${y.eyeLabel}: ${y.reasons.join(", ") || St[y.actionKey].title}.`,
        );
      });
    return (
      v.forEach((S) => {
        w.push(`${S.eyeLabel}: limited view.`);
      }),
      h
        .filter((S) => n.priority > W.incomplete)
        .forEach((S) => w.push(`${S.eyeLabel}: incomplete.`)),
      r.forEach((S) => w.push(S)),
      {
        actionKey: n.actionKey,
        priority: n.priority,
        title: l.title,
        tone: l.tone,
        reasons: g,
        limitations: w,
        next: l.next,
        safety: na(d),
        systemic: d,
        eyes: t,
      }
    );
  }
  function Zn(e, t, a, n) {
    let l = St.ungradable,
      r = [];
    return (
      t
        .filter((d) => d.viewLimited)
        .forEach((d) =>
          r.push(`${d.eyeLabel}: ${d.reasons.join(", ") || "not assessable"}.`),
        ),
      a.forEach((d) => r.push(d)),
      {
        actionKey: "ungradable",
        priority: W.ungradable,
        title: l.title,
        tone: l.tone,
        reasons: ["One eye not assessable."],
        limitations: r,
        next: l.next,
        safety: [
          "Repeat dilated view/photo if possible.",
          "Disc assessment still needs clinical context.",
        ],
        systemic: n,
        eyes: t,
      }
    );
  }
  function es(e, t, a) {
    let n = St.incomplete,
      l = [];
    return (
      e
        .filter((r) => r.actionKey === "incomplete")
        .forEach((r) => l.push(`${r.eyeLabel}: incomplete.`)),
      t.forEach((r) => l.push(r)),
      {
        actionKey: "incomplete",
        priority: W.incomplete,
        title: n.title,
        tone: n.tone,
        reasons: ["R/L recording incomplete."],
        limitations: l,
        next: n.next,
        safety: na(a),
        systemic: a,
        eyes: e,
      }
    );
  }
  function ts(e) {
    let t = ze(e.findings);
    return t.length > 0 ? t.join(", ") : "not recorded";
  }
  function is(e) {
    let t = { bp: "IOP", lipids: "family history", hba1c: "high myopia" },
      a = Ti.filter((n) => e.systemicChecks[n.key]).map(
        (n) => t[n.key] || n.label.replace(/\s+checked$/i, ""),
      );
    return a.length > 0 ? a.join(", ") : "none recorded";
  }
  function sa(e, t, a) {
    let n = [
        `VA ${Pe(t.distanceVA)}`,
        `view ${t.viewQuality || "not recorded"}`,
        `findings: ${ts(t)}`,
      ],
      l = qi(a, t.areaSeen);
    return (
      l !== "Not recorded" && n.splice(2, 0, l),
      `${e}: ${n.join("; ")}.`
    );
  }
  function ra(e, t) {
    let a = [];
    (a.push(`Optic disc triage: ${t.title}.`),
      a.push(`Mode: ${ki[e.mode]}. Dilated: ${e.dilation || "not recorded"}.`),
      a.push(sa("RE", e.eyes.right, e.mode)),
      a.push(sa("LE", e.eyes.left, e.mode)));
    let n = [...t.reasons, ...t.limitations];
    return (
      n.length > 0 && a.push(`Reason: ${n.join(" ")}`),
      a.push(`Plan: ${t.next}`),
      a.push(`Context: ${is(e)}.`),
      a.push("Compare with symptoms, pupils, fields and local pathway."),
      a.join(`
`)
    );
  }
  var as = ee.length,
    oa = ee.map((e, t) => ({
      id: e.id,
      level: t === 0 ? "primary" : t < 4 ? "intermediate" : "advanced",
      title: `Case ${t + 1}`,
      imageLabel: `${t + 1}/${as}`,
      imageSrc: e.thumbSrc || e.src,
      prompt: e.summary,
      answer: e.description || [],
    }));
  var Qt = {
      primary: {
        title: "Primary",
        passMark: 3,
        questionCount: 5,
        targetBankSize: 16,
      },
      intermediate: {
        title: "Intermediate",
        passMark: 4,
        questionCount: 6,
        targetBankSize: 24,
      },
      advanced: {
        title: "Advanced",
        passMark: 6,
        questionCount: 8,
        targetBankSize: 24,
      },
    },
    ns = {
      primary: [
        {
          question: "What does \u201Cno referable disc signs\u201D mean?",
          options: [
            "None seen in the view obtained",
            "Both optic nerves have been fully assessed",
            "No further pupil examination is needed",
            "The visual fields are normal",
          ],
          answer: 0,
          topic: "safety-copy",
        },
        {
          question: "Which finding can mimic papilloedema?",
          options: [
            "Disc drusen",
            "A rim notch",
            "A pigment crescent",
            "A shallow cup",
          ],
          answer: 0,
          topic: "drusen",
        },
        {
          question: "Which sign should raise concern for glaucoma?",
          options: [
            "Thin rim",
            "Clear disc margin",
            "Normal vessels",
            "Symmetric small cups",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "You cannot rule out true disc swelling. What is the priority?",
          options: [
            "Urgent clinical review",
            "Routine comparison",
            "Refraction first",
            "A photograph at the next screening",
          ],
          answer: 0,
          topic: "urgent",
        },
        {
          question: "What is the neuroretinal rim?",
          options: [
            "Neural tissue around the cup",
            "The cup centre",
            "The pigment crescent",
            "Sclera outside the disc",
          ],
          answer: 0,
          topic: "rim-anatomy",
        },
        {
          question: "Why compare disc size before interpreting the cup?",
          options: [
            "Larger discs can have larger cups",
            "A large disc establishes high pressure",
            "Small discs exclude rim loss",
            "Disc size predicts the field defect",
          ],
          answer: 0,
          topic: "disc-size",
        },
        {
          question: "Which finding can be a clue to glaucoma?",
          options: [
            "Splinter haemorrhage",
            "A broad rim",
            "Central vessel entry",
            "A sharp temporal margin",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Which set of details is most useful when assessing glaucoma risk?",
          options: [
            "IOP, family history and high myopia",
            "VA, pupil diameter and reading addition",
            "Lens grade, iris colour and near VA",
            "Refraction, tear film and lid position",
          ],
          answer: 0,
          topic: "context",
        },
        {
          question: "What does optic-disc pallor describe?",
          options: [
            "Loss of the rim\u2019s normal pink colour",
            "A wider pale cup with preserved pink rim",
            "A hazy view of the overlying vessels",
            "A crescent outside the disc margin",
          ],
          answer: 0,
          topic: "pallor",
        },
        {
          question: "What does an ungradable disc view mean?",
          options: [
            "Cannot assess safely",
            "Normal disc",
            "No referral possible",
            "Glaucoma excluded",
          ],
          answer: 0,
          topic: "view-quality",
        },
        {
          question: "Why should the two optic discs be compared?",
          options: [
            "Asymmetry may reveal a change",
            "Equal cups exclude damage",
            "Disc size predicts IOP",
            "One disc can establish the other\u2019s field",
          ],
          answer: 0,
          topic: "comparison",
        },
        {
          question:
            "Which symptom context increases concern with disc swelling?",
          options: [
            "Headache or acute visual loss",
            "Longstanding difficulty reading small print",
            "Old spectacles only",
            "A stable refractive error",
          ],
          answer: 0,
          topic: "urgent",
        },
        {
          question:
            "Which disc-swelling feature can make vessels harder to follow at the margin?",
          options: [
            "Swelling hides parts of vessels",
            "A broad cup with a continuous rim",
            "A temporal crescent outside the disc",
            "A sharp, flat superior margin",
          ],
          answer: 0,
          topic: "papilloedema-sign",
        },
        {
          question:
            "Why should right-eye and left-eye findings be recorded separately?",
          options: [
            "The two eyes can differ",
            "Field defects match",
            "Only the larger cup counts",
            "Better-eye findings take priority",
          ],
          answer: 0,
          topic: "comparison",
        },
        {
          question:
            "Which is a general disc appearance rather than a cup or rim measurement?",
          options: [
            "Myelinated nerve fibre layer",
            "Vertical cup-to-disc ratio",
            "Inferior neuroretinal rim thickness",
            "Horizontal disc diameter",
          ],
          answer: 0,
          topic: "general-discs",
        },
        {
          question:
            "Which finding suggests a congenital or anatomical variant?",
          options: [
            "Tilted disc",
            "Confirmed glaucoma",
            "Lens opacity",
            "Macula oedema",
          ],
          answer: 0,
          topic: "disc-variant",
        },
      ],
      intermediate: [
        {
          question:
            "Two eyes both have a C/D of 0.6. Which disc size makes that ratio more suspicious, all else equal?",
          options: [
            "The smaller disc",
            "The larger disc",
            "Both to the same extent",
            "Neither until the ratio reaches 0.9",
          ],
          answer: 0,
          topic: "cup-disc",
        },
        {
          question: "Disc pallor may suggest:",
          options: [
            "Optic nerve damage",
            "Confirmed cataract",
            "Normal ageing only",
            "No need for VA",
          ],
          answer: 0,
          topic: "pallor",
        },
        {
          question: "A rim notch is important because it suggests:",
          options: [
            "Focal rim loss",
            "Disc widening",
            "Lens opacity",
            "A wider pigment crescent",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Which examination assesses whether the anterior chamber angle is open or closed?",
          options: [
            "Gonioscopy",
            "Non-contact tonometry",
            "Automated perimetry",
            "Central pachymetry",
          ],
          answer: 0,
          topic: "gonioscopy",
        },
        {
          question: "Which combination should push urgency?",
          options: [
            "Swollen disc and abnormal pupil",
            "Large cup with intact rim",
            "Tilt and stable pigment",
            "Symmetric pink rims",
          ],
          answer: 0,
          topic: "urgent",
        },
        {
          question:
            "Two disc photos taken a year apart differ slightly in scale. What is the strongest evidence of progression?",
          options: [
            "New focal rim or fibre loss",
            "Larger undated cup",
            "Brighter exposure",
            "Increased magnification",
          ],
          answer: 0,
          topic: "serial-change",
        },
        {
          question: "Peripapillary atrophy is often linked with:",
          options: [
            "Myopia or disc margin change",
            "An isolated change in lens density",
            "A new central corneal scar",
            "Acute iris inflammation",
          ],
          answer: 0,
          topic: "ppa",
        },
        {
          question:
            "A patient has a new disc splinter haemorrhage on follow-up. What might this signal?",
          options: [
            "Possible progression",
            "Normal vessel crossing",
            "Disc diameter",
            "Current pressure level",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "The eyes have different findings. Which should guide the overall action?",
          options: [
            "The higher-risk finding",
            "The eye with better acuity",
            "The first eye examined",
            "The eye with the larger disc",
          ],
          answer: 0,
          topic: "priority",
        },
        {
          question:
            "Which conclusion should be avoided from an isolated disc photograph?",
          options: [
            "A definite glaucoma diagnosis",
            "A description of the visible rim",
            "A comment on image quality",
            "A comparison of cup shapes",
          ],
          answer: 0,
          topic: "scope",
        },
        {
          question: "Why can a tilted disc complicate cup/disc assessment?",
          options: [
            "The disc margin can be hard to define",
            "Tilt makes the disc circular",
            "Tilt measures cup depth",
            "Vessel count determines cup size",
          ],
          answer: 0,
          topic: "disc-variant",
        },
        {
          question:
            "Which feature favours physiological rather than glaucomatous cupping?",
          options: [
            "Intact rim and fibre layer",
            "Notch and fibre loss",
            "New rim haemorrhage",
            "Progressive rim thinning",
          ],
          answer: 0,
          topic: "normal-cups",
        },
        {
          question:
            "Which vessel appearance is least convincing for bayoneting?",
          options: [
            "Gentle bending without a sudden drop",
            "An abrupt drop",
            "A sharp turn over the wall",
            "A double bend at the rim",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Which approach is most useful when buried optic-disc drusen and true oedema are difficult to distinguish?",
          options: [
            "Combined clinical assessment and imaging",
            "One estimate of vertical C/D",
            "Central VA in isolation",
            "Lens photography alone",
          ],
          answer: 0,
          topic: "drusen-imaging",
        },
        {
          question:
            "Which associated finding makes optic-disc pallor more concerning?",
          options: [
            "A relative afferent pupil defect",
            "A similar cup size in the other eye",
            "A sharp temporal disc border",
            "An unchanged refractive error",
          ],
          answer: 0,
          topic: "pallor",
        },
        {
          question: "What remains true after a wide-field fundus view?",
          options: [
            "Only the visible areas can be assessed",
            "A single clear view excludes optic nerve disease",
            "A broad field replaces formal field testing",
            "A wider image resolves poor focus",
          ],
          answer: 0,
          topic: "viewing",
        },
        {
          question:
            "Why is stereoscopic assessment useful when disc elevation is suspected?",
          options: [
            "It shows surface contour and depth",
            "It directly measures intraocular pressure",
            "It maps peripheral light sensitivity",
            "It measures the refractive error",
          ],
          answer: 0,
          topic: "viewing",
        },
        {
          question:
            "Disc drusen are possible but true swelling remains uncertain. What is safest?",
          options: [
            "Act on possible swelling",
            "Assume drusen",
            "Wait for VA loss",
            "Use cup size alone",
          ],
          answer: 0,
          topic: "drusen",
        },
        {
          question:
            "Why is central corneal thickness recorded in a glaucoma assessment?",
          options: [
            "To interpret IOP and risk",
            "To measure cup width",
            "To measure angle width",
            "To map fibre loss",
          ],
          answer: 0,
          topic: "cct",
        },
        {
          question: "Which sign suggests nerve fibre layer loss?",
          options: [
            "Wedge-shaped RNFL defect",
            "A pigment crescent",
            "Gentle vessel bending",
            "Symmetric cupping",
          ],
          answer: 0,
          topic: "rnfl",
        },
        {
          question:
            "A patient has stable oblique disc insertion but no rim or fibre loss. Which example fits best?",
          options: [
            "Tilted normal disc",
            "End-stage cupping",
            "Rim notch with haemorrhage",
            "C/D 0.9 with little rim",
          ],
          answer: 0,
          topic: "disc-variant",
        },
        {
          question: "What does a disc haemorrhage near a notch suggest?",
          options: [
            "Possible progression",
            "A vessel crossing",
            "A stable crescent",
            "A sign of refractive change",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question: "Why are dated comparable disc images useful?",
          options: [
            "To detect structural change",
            "To estimate previous IOP",
            "To compare image size alone",
            "To replace a visual field baseline",
          ],
          answer: 0,
          topic: "serial-change",
        },
        {
          question:
            "Which finding belongs in fast glaucoma review rather than general normal variation?",
          options: [
            "Severe cupping with little rim",
            "A large disc with a continuous broad rim",
            "Stable bilateral small cups",
            "A flat tilted disc without rim loss",
          ],
          answer: 0,
          topic: "glaucoma",
        },
      ],
      advanced: [
        {
          question: "C/D 0.9 with little rim should usually be treated as:",
          options: [
            "High-risk severe cupping",
            "Normal if VA is good",
            "A refractive sign",
            "Low risk if painless",
          ],
          answer: 0,
          topic: "cup-disc",
        },
        {
          question:
            "Which factor can make a cup/disc estimate less dependable from a single two-dimensional image?",
          options: [
            "Tilt with an indistinct margin",
            "A clear stereo view",
            "Matched magnification",
            "A sharp disc photograph",
          ],
          answer: 0,
          topic: "disc-variant",
        },
        {
          question:
            "Which imaging finding is most characteristic of superficial optic-disc drusen?",
          options: [
            "Autofluorescent disc deposits",
            "A dark crescent outside the temporal margin",
            "Uniformly increased cup depth",
            "A wedge of reduced fibre reflectance",
          ],
          answer: 0,
          topic: "drusen-imaging",
        },
        {
          question:
            "Which finding should not be dismissed because the fellow eye looks normal?",
          options: [
            "Swollen disc",
            "A clear media view",
            "A small symmetric cup",
            "A sharp disc margin",
          ],
          answer: 0,
          topic: "priority",
        },
        {
          question:
            "A patient has reduced visual acuity (VA) as well as an abnormal disc. Why record the VA?",
          options: [
            "Reduced VA can increase concern",
            "It replaces pupil testing",
            "It measures cup size",
            "It confirms the diagnosis",
          ],
          answer: 0,
          topic: "va",
        },
        {
          question: "Which sign supports advanced cupping?",
          options: [
            "Vessel bayoneting",
            "Normal vessel entry",
            "Clear red reflex",
            "No symptoms",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Swollen disc with headache, acute visual loss or abnormal pupils should trigger:",
          options: [
            "Urgent review",
            "Annual review only",
            "No action",
            "Spectacles only",
          ],
          answer: 0,
          topic: "urgent",
        },
        {
          question:
            "Why should optic-disc contour be assessed stereoscopically where possible?",
          options: [
            "It distinguishes cupping from elevation",
            "It maps field sensitivity",
            "It estimates IOP",
            "It replaces serial imaging",
          ],
          answer: 0,
          topic: "viewing",
        },
        {
          question:
            "A patient has C/D 0.6, a thin rim and field symptoms. Which response fits?",
          options: [
            "Prompt review guided by context",
            "Routine review by C/D",
            "Refraction first",
            "Wait for central VA loss",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Why does gonioscopy matter before classifying glaucoma management?",
          options: [
            "It distinguishes angle mechanisms",
            "It measures the thickness of the central cornea",
            "It gives a baseline visual field",
            "It determines the vertical cup ratio",
          ],
          answer: 0,
          topic: "gonioscopy",
        },
        {
          question:
            "Which combination supports asymmetric glaucomatous damage?",
          options: [
            "A notch with matching fibre loss",
            "Proportionate large cup",
            "Tilt with a stable margin",
            "Isolated vessel variation",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Which combination is compatible with advanced glaucomatous damage?",
          options: [
            "Deep cup with rim and fibre loss",
            "Large cup with full rim",
            "Small cup with visible fibres",
            "Gentle vessel bend",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Which finding is most concerning in very advanced cupping?",
          options: [
            "Little rim left and marked bayoneting",
            "Large cup with a continuous healthy rim",
            "A small cup with even radial striations",
            "Tilt with a stable pigment crescent",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question: "End-stage cupping means:",
          options: [
            "Almost all cup with little rim",
            "A large cup with a preserved rim",
            "A shallow cup in a tilted disc",
            "A sharp margin with a small central cup",
          ],
          answer: 0,
          topic: "glaucoma-sequence",
        },
        {
          question:
            "Which paired findings strengthen concern for focal glaucomatous damage?",
          options: [
            "A splinter bleed beside a notch",
            "A pigment crescent and an intact rim",
            "Disc tilt with stable vessels",
            "Large discs and symmetric cups",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Baring of circumlinear vessels means vessels look exposed because:",
          options: [
            "Underlying rim loss",
            "Macular change",
            "Pupil dilation",
            "Increased lens opacity",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Which change is compatible with moderate or more advanced glaucomatous damage?",
          options: [
            "An asymmetric cup with a focal rim notch",
            "A stable symmetric cup with broad intact rims",
            "A gentle bend without rim loss",
            "A full rim around a small cup",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question: "What does loss of the ISNT pattern describe?",
          options: [
            "A change in the usual rim thickness order",
            "A reversal of the positions of nasal and temporal vessels",
            "Loss of the macular reflex",
            "A change in cup colour",
          ],
          answer: 0,
          topic: "glaucoma",
        },
        {
          question:
            "Which longitudinal finding carries more weight than a single cup/disc ratio?",
          options: [
            "Repeatable rim or fibre loss",
            "A larger second image",
            "A blurred photograph",
            "A different illumination setting",
          ],
          answer: 0,
          topic: "serial-change",
        },
        {
          question:
            "Which principle helps avoid over-referral for physiological cupping?",
          options: [
            "Assess disc size, rim and symmetry together",
            "Use the same cup threshold for discs of every size",
            "Classify by the absolute size of the cup alone",
            "Base the decision on central vision alone",
          ],
          answer: 0,
          topic: "normal-cups",
        },
        {
          question:
            "What should happen if one eye is ungradable and the other has high-risk cupping?",
          options: [
            "Act on the high-risk eye and note the limited view",
            "Repeat the poor view before acting on either eye",
            "Use the estimated risk of the ungradable eye alone",
            "Report the better image without the limitation",
          ],
          answer: 0,
          topic: "priority",
        },
        {
          question:
            "What should happen before two images are used to judge progression?",
          options: [
            "Check focus, scale, orientation and view",
            "Compare cup width alone",
            "Choose the brighter baseline",
            "Treat projection change as loss",
          ],
          answer: 0,
          topic: "serial-change",
        },
        {
          question:
            "Which wider assessment best complements a suspicious glaucoma-pattern disc?",
          options: [
            "IOP, gonioscopy, corneal thickness and visual fields",
            "Repeat estimates of the same cup by the same examiner without additional tests",
            "Refraction, colour and near VA",
            "Lens grade, pupil size and near vision",
          ],
          answer: 0,
          topic: "context",
        },
        {
          question:
            "Which examination detail helps the receiving clinician interpret the disc view?",
          options: [
            "Whether the pupils were dilated",
            "The date of the next refraction",
            "The reading addition used",
            "The brand of distance chart",
          ],
          answer: 0,
          topic: "referral-note",
        },
      ],
    },
    Ys = Object.freeze({
      "NICE-NG81": Object.freeze({
        title: "NICE NG81: Glaucoma diagnosis and management",
        url: "https://www.nice.org.uk/guidance/ng81/chapter/Recommendations",
      }),
      "EGS-5": Object.freeze({
        title:
          "European Glaucoma Society Terminology and Guidelines, fifth edition",
        url: "https://bjo.bmj.com/content/105/Suppl_1/1",
      }),
      "ODD-IMAGING-2021": Object.freeze({
        title:
          "Updates on imaging features of optic disc drusen, papilloedema and optic disc oedema",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7813448/",
      }),
      "IIH-CONSENSUS-2018": Object.freeze({
        title:
          "Idiopathic intracranial hypertension: consensus guidelines on management",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6166610/",
      }),
    }),
    ss = "Independent clinical sign-off pending",
    rs = Object.freeze({
      "safety-copy":
        "Describe only what was seen and the quality of the view; absence of a recorded sign does not exclude optic-nerve disease.",
      drusen:
        "Optic-disc drusen can mimic true swelling, so uncertainty requires clinical correlation and appropriate imaging rather than reassurance from appearance alone.",
      glaucoma:
        "Glaucomatous concern is strengthened by characteristic rim, retinal nerve fibre layer, vessel and visual-field findings rather than cup size alone.",
      urgent:
        "True or uncertain disc swelling can represent sight-threatening or neurological disease and should be assessed promptly in its clinical context.",
      "cup-disc":
        "Cup-to-disc ratio must be interpreted with disc size, rim integrity, symmetry and other structural and functional findings.",
      "disc-size":
        "Large discs may have larger physiological cups while the same ratio in a small disc can be more suspicious.",
      context:
        "Disc interpretation is safer when combined with intraocular pressure, visual fields, family history, refractive context and comparison over time.",
      "view-quality":
        "An inadequate view is a limitation, not a normal result; obtain an adequate assessment or refer according to the clinical context.",
      viewing:
        "A wider view still supports only structures that were adequately visualised and does not replace the wider glaucoma assessment.",
      scope:
        "Optic-disc appearance supports assessment but cannot establish a definitive diagnosis or treatment plan in isolation.",
      "general-discs":
        "Congenital and anatomical disc appearances should be described and distinguished from acquired optic-nerve disease.",
      "disc-variant":
        "Tilt and other anatomical variants can alter apparent disc shape, so diagnosis should not rest on appearance alone.",
      "normal-cups":
        "Physiological cupping is judged from the whole disc and rim pattern, not a single cup ratio.",
      pallor:
        "Disc pallor with reduced visual function or an afferent pupil defect raises concern for optic neuropathy and needs clinical correlation.",
      priority:
        "The highest-risk finding drives action while limitations in the fellow eye remain explicitly recorded.",
      ppa: "Peripapillary atrophy can accompany myopia and disc-margin change but is not diagnostic by itself.",
      rnfl: "A wedge-shaped retinal nerve fibre layer defect is a structural clue that should be correlated with rim and field findings.",
      va: "Visual acuity helps describe optic-nerve function and can increase concern when reduced, but it does not identify the cause alone.",
      "referral-note":
        "Recording examination conditions such as dilation and view quality helps the receiving clinician interpret the observation.",
      "glaucoma-sequence":
        "Increasing rim and nerve fibre loss, excavation and vessel change are compatible with more advanced glaucomatous damage.",
      "rim-anatomy":
        "The neuroretinal rim is the remaining neural tissue between the optic cup and the disc margin; its integrity matters more than a cup number alone.",
      comparison:
        "Comparing separately recorded eyes can reveal asymmetry or unilateral acquired change, but interpretation still needs the wider assessment.",
      "papilloedema-sign":
        "True disc oedema can blur the margin and obscure vessel segments as they cross swollen tissue.",
      gonioscopy:
        "Gonioscopy identifies anterior chamber angle configuration and is part of the wider glaucoma assessment.",
      "serial-change":
        "Progression requires comparable observations; repeatable rim or retinal nerve fibre layer change is more meaningful than image or scale variation.",
      "drusen-imaging":
        "Buried optic-disc drusen and true oedema may overlap in appearance, so multimodal imaging and clinical correlation are safer than inspection alone.",
      cct: "Central corneal thickness contributes to interpretation of applanation intraocular pressure and glaucoma risk.",
    }),
    os = Object.freeze({
      drusen: ["ODD-IMAGING-2021", "IIH-CONSENSUS-2018"],
      urgent: ["IIH-CONSENSUS-2018"],
      "view-quality": ["NICE-NG81", "IIH-CONSENSUS-2018"],
      pallor: ["IIH-CONSENSUS-2018"],
      scope: ["NICE-NG81"],
      viewing: ["NICE-NG81", "IIH-CONSENSUS-2018"],
      "papilloedema-sign": ["IIH-CONSENSUS-2018"],
      gonioscopy: ["NICE-NG81", "EGS-5"],
      "serial-change": ["NICE-NG81", "EGS-5"],
      "drusen-imaging": ["ODD-IMAGING-2021", "IIH-CONSENSUS-2018"],
      cct: ["NICE-NG81", "EGS-5"],
    }),
    Kt = Object.freeze(
      Object.fromEntries(
        Object.entries(ns).map(([e, t]) => [
          e,
          Object.freeze(
            t.map((a, n) =>
              Object.freeze({
                ...a,
                id: `discs-${e}-${String(n + 1).padStart(2, "0")}`,
                explanation:
                  rs[a.topic] ||
                  "Use the best-supported observation and interpret it with the wider clinical assessment.",
                sourceIds: Object.freeze(os[a.topic] || ["NICE-NG81", "EGS-5"]),
                reviewStatus: ss,
              }),
            ),
          ),
        ]),
      ),
    );
  var Jt = new Set(),
    Ge = new WeakMap(),
    la = new WeakMap();
  function ls(e) {
    return [
      ...e.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((t) => !t.hidden && t.getAttribute("aria-hidden") !== "true");
  }
  function ca() {
    var t;
    let e = Jt.size > 0;
    (document.documentElement.classList.toggle("is-scroll-locked", e),
      (t = document.body) == null || t.classList.toggle("is-scroll-locked", e));
  }
  function nt(e) {
    (Jt.add(e), ca());
  }
  function Oe(e) {
    (Jt.delete(e), ca());
  }
  function da({ menuButton: e, closeButton: t, drawer: a, overlay: n }) {
    function l() {
      (Ge.set(a, document.activeElement),
        (n.hidden = !1),
        a.classList.add("is-open"),
        n.classList.add("is-visible"),
        (a.inert = !1),
        a.removeAttribute("inert"),
        a.setAttribute("aria-hidden", "false"),
        e.setAttribute("aria-expanded", "true"),
        nt("drawer"),
        t.focus());
    }
    function r() {
      var d, h;
      a.classList.contains("is-open") &&
        (a.classList.remove("is-open"),
        n.classList.remove("is-visible"),
        (n.hidden = !0),
        (a.inert = !0),
        a.setAttribute("inert", ""),
        a.setAttribute("aria-hidden", "true"),
        e.setAttribute("aria-expanded", "false"),
        Oe("drawer"),
        (h = (d = Ge.get(a)) == null ? void 0 : d.focus) == null || h.call(d));
    }
    return (
      e.addEventListener("click", l),
      t.addEventListener("click", r),
      n.addEventListener("click", r),
      document.addEventListener("keydown", (d) => {
        d.key === "Escape" && r();
      }),
      { open: l, close: r }
    );
  }
  function ua({ button: e, popup: t, closeButton: a }) {
    function n() {
      (Ge.set(t, document.activeElement),
        (t.hidden = !1),
        t.setAttribute("aria-hidden", "false"),
        e.setAttribute("aria-expanded", "true"),
        nt("info-popup"),
        t.focus());
    }
    function l() {
      var r, d;
      t.hidden ||
        ((t.hidden = !0),
        t.setAttribute("aria-hidden", "true"),
        e.setAttribute("aria-expanded", "false"),
        Oe("info-popup"),
        (d = (r = Ge.get(t)) == null ? void 0 : r.focus) == null || d.call(r));
    }
    return (
      e.addEventListener("click", () => {
        t.hidden ? n() : l();
      }),
      a.addEventListener("click", l),
      document.addEventListener("pointerdown", (r) => {
        !t.hidden && !t.contains(r.target) && r.target !== e && l();
      }),
      document.addEventListener("keydown", (r) => {
        r.key === "Escape" && l();
      }),
      { open: n, close: l }
    );
  }
  function pa({ tabs: e, panels: t = [], onChange: a }) {
    let n = [...e],
      l = [...t];
    function r(h) {
      let v = h.dataset.tabTarget;
      (n.forEach((g) => {
        let w = g === h;
        (g.classList.toggle("active", w),
          g.setAttribute("aria-selected", String(w)),
          (g.tabIndex = w ? 0 : -1));
      }),
        l.forEach((g) => {
          let w = g.id === v;
          (g.classList.toggle("active", w), (g.hidden = !w));
        }),
        a == null || a(h.dataset.mode));
    }
    function d(h) {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(h.key)) return;
      h.preventDefault();
      let g = n.indexOf(h.currentTarget),
        w = g;
      (h.key === "ArrowRight"
        ? (w = (g + 1) % n.length)
        : h.key === "ArrowLeft"
          ? (w = (g - 1 + n.length) % n.length)
          : h.key === "Home"
            ? (w = 0)
            : h.key === "End" && (w = n.length - 1),
        n[w].focus(),
        r(n[w]));
    }
    n.forEach((h) => {
      (h.addEventListener("click", () => r(h)),
        h.addEventListener("keydown", d));
    });
  }
  function Ue(e, t) {
    (Ge.set(e, document.activeElement),
      (e.hidden = !1),
      e.setAttribute("aria-hidden", "false"),
      nt(e.id || "modal"),
      t == null || t.focus());
    let a = (n) => {
      if (n.key !== "Tab") return;
      let l = ls(t || e);
      if (!l.length) {
        (n.preventDefault(), t == null || t.focus());
        return;
      }
      let r = l[0],
        d = l[l.length - 1];
      n.shiftKey && document.activeElement === r
        ? (n.preventDefault(), d.focus())
        : !n.shiftKey &&
          document.activeElement === d &&
          (n.preventDefault(), r.focus());
    };
    (la.set(e, a), e.addEventListener("keydown", a));
  }
  function Ce(e) {
    var a, n;
    if (e.hidden) return;
    ((e.hidden = !0),
      e.setAttribute("aria-hidden", "true"),
      Oe(e.id || "modal"));
    let t = la.get(e);
    (t && e.removeEventListener("keydown", t),
      (n = (a = Ge.get(e)) == null ? void 0 : a.focus) == null || n.call(a));
  }
  function ma(e) {
    let t = [...e];
    for (let a = t.length - 1; a > 0; a -= 1) {
      let n = Math.floor(Math.random() * (a + 1));
      [t[a], t[n]] = [t[n], t[a]];
    }
    return t;
  }
  function cs(e) {
    let t = e.options.map((n, l) => ({ label: n, originalIndex: l })),
      a = ma(t);
    return {
      ...e,
      options: a,
      answer: a.findIndex((n) => n.originalIndex === e.answer),
    };
  }
  function ge(e, t, a) {
    let n = document.createElement(e);
    return (t && (n.className = t), a && (n.textContent = a), n);
  }
  function ha() {
    return Object.entries(Qt).map(([e, t]) => {
      let a = Kt[e] || [],
        n = a.filter(
          (r) =>
            !Array.isArray(r.options) ||
            r.answer < 0 ||
            r.answer >= r.options.length,
        ),
        l = a.filter(
          (r) =>
            !r.id ||
            !r.explanation ||
            !Array.isArray(r.sourceIds) ||
            r.sourceIds.length === 0 ||
            !r.reviewStatus,
        );
      return {
        level: e,
        expected: t.targetBankSize,
        actual: a.length,
        invalidAnswers: n.length,
        invalidMetadata: l.length,
      };
    });
  }
  function ds(e, t, a) {
    let n = Array.isArray(t) ? t : [],
      l =
        e.length > 0 &&
        n.length === e.length &&
        e.every((d, h) => {
          let v = n[h];
          return (
            Number.isInteger(v) &&
            v >= 0 &&
            (!d.options || v < d.options.length)
          );
        }),
      r = e.reduce((d, h, v) => d + (n[v] === h.answer ? 1 : 0), 0);
    return {
      isComplete: l,
      score: r,
      passed: l && r >= a,
      missedTopics: e.filter((d, h) => n[h] !== d.answer).map((d) => d.topic),
    };
  }
  function ga(e) {
    let t = [],
      a = null,
      n = null;
    function l() {
      Ce(e.modal);
    }
    function r(w, S) {
      let y = ge("fieldset", "mcq-question");
      y.dataset.questionId = w.id;
      let D = ge("legend", "mcq-question-title", `${S + 1}. ${w.question}`);
      (y.append(D),
        w.options.forEach((I, k) => {
          let O = ge("label", "mcq-option"),
            T = document.createElement("input");
          ((T.type = "radio"), (T.name = `mcq_${w.id}`), (T.value = String(k)));
          let $ = ge("span", "", I.label);
          (O.append(T, $), y.append(O));
        }));
      let E = ge("p", "mcq-question-feedback");
      return ((E.hidden = !0), y.append(E), y);
    }
    function d(w, S = !1) {
      var E;
      let y = Qt[w],
        D = Kt[w];
      !y ||
        !D ||
        ((n = w),
        (a = y),
        (t = ma(D).slice(0, y.questionCount).map(cs)),
        (e.title.textContent = `${y.title} MCQ`),
        (e.intro.textContent = `${y.questionCount} questions. Pass mark ${y.passMark}.`),
        (e.result.textContent = ""),
        (e.result.className = "mcq-result"),
        (e.submit.disabled = !1),
        (e.submit.hidden = !1),
        (e.restart.hidden = !0),
        e.container.replaceChildren(...t.map(r)),
        (e.container.scrollTop = 0),
        S && ((E = e.container.querySelector("input")) == null || E.focus()));
    }
    function h(w) {
      (d(w), Ue(e.modal, e.modalContent));
    }
    function v() {
      var E;
      if (!a) return;
      let w = t.map((I) => {
          let k = e.container.querySelector(
            `input[name="mcq_${I.id}"]:checked`,
          );
          return k ? Number(k.value) : null;
        }),
        S = ds(t, w, a.passMark);
      if (!S.isComplete) {
        ((e.result.textContent =
          "Please answer all questions before submitting."),
          (e.result.className = "mcq-result is-review"));
        let I = w.findIndex((k) => !Number.isInteger(k));
        (E = e.container.querySelector(`input[name="mcq_${t[I].id}"]`)) ==
          null || E.focus();
        return;
      }
      t.forEach((I, k) => {
        let O = w[k],
          T = e.container.querySelector(`[data-question-id="${I.id}"]`);
        T.querySelectorAll(`input[name="mcq_${I.id}"]`).forEach((te) => {
          te.disabled = !0;
          let de = te.closest(".mcq-option");
          de.classList.remove("is-correct", "is-wrong");
          let fe = Number(te.value);
          (fe === I.answer && de.classList.add("is-correct"),
            fe === O && fe !== I.answer && de.classList.add("is-wrong"));
        });
        let c = T.querySelector(".mcq-question-feedback"),
          ce = O === I.answer;
        ((c.hidden = !1),
          c.replaceChildren(
            ge("strong", "", ce ? "Correct. " : "Incorrect. "),
            document.createTextNode(I.explanation),
          ));
      });
      let y = ge(
          "strong",
          "mcq-result-heading",
          S.passed ? "Pass" : "Review and retry",
        ),
        D = ge(
          "span",
          "mcq-result-score",
          `Score ${S.score}/${a.questionCount}.`,
        );
      if ((e.result.replaceChildren(y, D), S.missedTopics.length > 0)) {
        let I = t.flatMap((O, T) => (O.answer === w[T] ? [] : [T + 1])),
          k = ge("p", "mcq-topics", `Review questions: ${I.join(", ")}.`);
        e.result.append(k);
      }
      (e.result.classList.toggle("is-pass", S.passed),
        e.result.classList.toggle("is-review", !S.passed),
        S.passed &&
          n === "advanced" &&
          document.dispatchEvent(new Event("arclight:advanced-pass")),
        (e.container.scrollTop = 0),
        e.result.focus({ preventScroll: !0 }),
        (e.submit.disabled = !0),
        (e.submit.hidden = !0),
        (e.restart.hidden = !1));
    }
    function g() {
      n && d(n, !0);
    }
    return (
      e.close.addEventListener("click", l),
      e.submit.addEventListener("click", v),
      e.restart.addEventListener("click", g),
      { open: h, close: l, restart: g }
    );
  }
  var M = Ut(),
    G = Xt(M),
    K = !1,
    le = !1,
    Zt = "general",
    fa = 0,
    m = (e) => document.querySelector(e),
    Ae = (e) => Array.from(document.querySelectorAll(e)),
    o = {
      canvas: m("#fundusCanvas"),
      fovToggle: m("#fovToggle"),
      fovLabelSmall: m("#fovLabelSmall"),
      fovLabelLeft: m("#fovLabelLeft"),
      fovLabelRight: m("#fovLabelRight"),
      eyeToggle: m("#eyeToggle"),
      eyeLabelRight: m("#eyeLabelRight"),
      eyeLabelLeft: m("#eyeLabelLeft"),
      cataractSlider: m("#cataractSlider"),
      cataractStops: Ae(".cataract-stop"),
      viewerDilationToggle: m("#viewerDilationToggle"),
      gazeMoveToggle: m("#gazeMoveToggle"),
      viewerPigmentationToggle: m("#viewerPigmentationToggle"),
      viewerPigmentationText: m("#viewerPigmentationText"),
      viewerExplanation: m("#viewerExplanation"),
      previousCaseButton: m("#previousCaseButton"),
      nextCaseButton: m("#nextCaseButton"),
      viewerCaseLabel: m("#viewerCaseLabel"),
      viewerCaseShortLabel: m("#viewerCaseShortLabel"),
      viewerCaseSummaryToggle: m("#viewerCaseSummaryToggle"),
      viewerCaseDescription: m("#viewerCaseDescription"),
      viewerCaseDescriptionTitle: m("#viewerCaseDescriptionTitle"),
      viewerCaseDescriptionBody: m("#viewerCaseDescriptionBody"),
      rightDistanceVA: m("#rightDistanceVA"),
      leftDistanceVA: m("#leftDistanceVA"),
      rightViewStatusSelect: m("#rightViewStatusSelect"),
      leftViewStatusSelect: m("#leftViewStatusSelect"),
      findingsContainer: m("#findingsContainer"),
      recordingSystemPanel: m(".recording-system-panel"),
      recordingSystemContent: m("#recordingSystemContent"),
      recordingSystemToggle: m("#recordingSystemToggle"),
      actionPanel: m(".action-panel"),
      actionDetails: m("#actionDetails"),
      actionToggle: m("#actionToggle"),
      actionCard: m("#actionCard"),
      actionTone: m("#actionTone"),
      actionTitle: m("#actionTitle"),
      actionReasons: m("#actionReasons"),
      actionLimitations: m("#actionLimitations"),
      actionNext: m("#actionNext"),
      actionSafety: m("#actionSafety"),
      referralModal: m("#referralModal"),
      referralModalContent: m("#referralModalContent"),
      referralText: m("#referralText"),
      copyStatus: m("#copyStatus"),
      shareReferralButton: m("#shareReferralButton"),
      practiceModal: m("#practiceModal"),
      practiceModalContent: m("#practiceModalContent"),
      practiceCases: m("#practiceCases"),
      caseSetButtons: Ae(".case-set-button"),
      guideModal: m("#guideModal"),
      guideModalContent: m("#guideModalContent"),
      guideTitle: m("#guideTitle"),
      guideContent: m("#guideContent"),
      findingModeTabs: Ae(".finding-mode-tab"),
    };
  function us() {
    (Zi(M),
      (K = !1),
      (le = !1),
      (o.referralText.value = ""),
      (o.copyStatus.textContent = ""),
      Ae("[data-systemic]").forEach((e) => {
        e.checked = !1;
      }),
      Oe("action-panel"),
      oe());
  }
  var _e = 0,
    ka,
    Ve = ((ka = tt[0]) == null ? void 0 : ka.id) || "neurology",
    Ct = null,
    xe = !1,
    ba = new Map(),
    ps = ee.map((e, t) => t),
    ms = new Map(ee.map((e, t) => [e.id, t]));
  function ti(e) {
    return (M.viewer.pigmentation === "dark" && e.darkSrc) || e.src;
  }
  function Ta(e) {
    return Number.isFinite(e.viewScale) ? e.viewScale : 1;
  }
  function Et(e) {
    return tt.find((t) => t.id === e) || tt[0];
  }
  function ii(e = Ve) {
    let t = Et(e),
      a = ((t == null ? void 0 : t.caseIds) || [])
        .map((n) => ms.get(n))
        .filter(Number.isInteger);
    return a.length ? a : ps;
  }
  function ai() {
    return Et(Ve);
  }
  function ot() {
    return ii(Ve);
  }
  function At() {
    let t = ot().indexOf(_e);
    return t >= 0 ? t : 0;
  }
  function Da(e) {
    return tt.find((t) => ii(t.id).includes(e)) || ai();
  }
  var qe = ji({
      state: M,
      canvas: o.canvas,
      fovToggleCheckbox: o.fovToggle,
      fovLabelSmall: o.fovLabelSmall,
      fovLabelLeft: o.fovLabelLeft,
      fovLabelRight: o.fovLabelRight,
      eyeToggleCheckbox: o.eyeToggle,
      eyeLabelRight: o.eyeLabelRight,
      eyeLabelLeft: o.eyeLabelLeft,
      cataractSlider: o.cataractSlider,
      cataractStops: o.cataractStops,
      explanation: o.viewerExplanation,
      conditionButtons: [],
      defaultImageSrc: Hi,
      explanationTemplates: Xi,
      cataractPresets: Qi,
      cataractOcclusionSpots: Ki,
      onDilationChange: (e) => {
        o.viewerDilationToggle.checked = e;
      },
    }),
    ya = {
      cases: {
        label: "Practice cases",
        intro:
          "Use the 20 disc cases for recognition practice, then record the clinical exam below.",
        cues: [
          ["Set", "choose the teaching group"],
          ["Cases", "< / > changes case"],
          ["Skin", "light or dark fundus"],
          ["Eye", "R/L orientation"],
        ],
        detailTitle: "How to use",
        details: [
          [
            "Sets",
            "General shows disc swelling, pallor and variants. Normal cups shows healthy cupping range. Glaucoma shows baseline to end-stage progression.",
          ],
          ["Cases", "Use < and > to move through the selected image set."],
          [
            "Skin",
            "Switches between light and dark pigmentation versions of each case.",
          ],
          [
            "R/L",
            "Changes viewing orientation only. Record RE and LE separately below.",
          ],
        ],
        footer: [
          "The image case is practice material. The Exam box is the record.",
        ],
      },
      viewing: {
        label: "Viewing controls",
        intro:
          "Choose the viewing method, then make the simulated view match what was obtained.",
        cues: [
          ["DO", "small direct view"],
          ["BIO", "wider lens view"],
          ["Cat", "cataract blur"],
        ],
        detailTitle: "Controls",
        details: [
          [
            "Arclight",
            "Small direct view for disc and posterior pole glimpses.",
          ],
          [
            "Holo",
            "Wider BIO-style lens view. Dilated increases the field when dilation is recorded.",
          ],
          [
            "Gaze",
            "Moves the viewing window. Cataract adds slight, medium or dense blur.",
          ],
        ],
        footer: [
          "The controls are for viewing difficulty, not for changing the clinical finding.",
        ],
      },
      recording: {
        label: "Recording",
        intro:
          "Record each eye separately before relying on the Action wording.",
        cues: [
          ["VA", "vision level"],
          ["View", "quality and area"],
          ["Findings", "signs by eye"],
        ],
        detailTitle: "Exam fields",
        details: [
          ["VA", "Record VA separately for RE and LE."],
          [
            "View",
            "Use Disc+mac, Post pole, Limited, Hazy or Ungradable to describe the view.",
          ],
          [
            "Findings",
            "Record findings by eye. Complete both eyes where possible.",
          ],
        ],
        footer: [
          "Blank fields mean incomplete recording, not a normal result.",
        ],
      },
      findings: {
        label: "Findings",
        intro:
          "Use the finding groups to separate general disc appearances, cup context, glaucoma-pattern signs and urgent swelling.",
        cues: [
          ["General", "swollen, pale, drusen"],
          ["Context", "C/D and disc size"],
          ["Fast", "notch, haem or C/D 0.9"],
        ],
        detailTitle: "Finding groups",
        details: [
          [
            "General discs",
            "Disc swelling, pallor, drusen, anomalous discs, myelination and peripapillary change.",
          ],
          [
            "Cup context",
            "C/D 0.3 and disc size help interpret the disc but should not trigger referral by themselves.",
          ],
          [
            "Glaucoma discs",
            "Thin rim, rim notch, splinter haemorrhage, visible lamina, C/D 0.9 and vessel changes need fast glaucoma review.",
          ],
          [
            "Urgent swelling",
            "True disc swelling, acute visual loss or abnormal pupils should trigger urgent review.",
          ],
        ],
        footer: [
          "Use the small chevrons beside each finding for short explanations.",
        ],
      },
      action: {
        label: "Action",
        intro:
          "Action combines the highest-risk finding with view quality, VA and whether both eyes are recorded.",
        cues: [
          ["Routine", "local pathway"],
          ["Soon", "disc concern"],
          ["Fast", "glaucoma signs"],
        ],
        detailTitle: "Priority rules",
        details: [
          [
            "Routine",
            "No referable signs, normal cup context or stable disc variants without other concerning features.",
          ],
          [
            "Soon",
            "Disc pallor, suspicious C/D 0.6 or thin rim without immediate red flags.",
          ],
          [
            "Fast glaucoma",
            "C/D 0.9, rim notch, splinter haemorrhage, exposed lamina or bayoneting need rapid glaucoma or eye review.",
          ],
          [
            "Urgent",
            "True disc swelling with symptoms, acute visual loss or abnormal pupils is urgent.",
          ],
        ],
        footer: [
          "Limited, ungradable or incomplete fellow-eye recording is kept as a limitation.",
        ],
      },
      about: {
        label: "Safety",
        intro:
          "This app supports teaching and triage. It does not replace clinical eye assessment.",
        cues: [
          ["Scope", "teaching aid"],
          ["No signs", "view obtained only"],
          ["Pathway", "local rules"],
        ],
        detailTitle: "Safety wording",
        details: [
          [
            "Scope",
            "Use as a teaching and triage aid, not as a clinical assessment replacement.",
          ],
          [
            "No signs",
            "Means no referable disc signs were seen in the view obtained.",
          ],
          [
            "Referral",
            "Adapt referral wording to local pathways and clinical judgement.",
          ],
        ],
        footer: [
          "Symptoms, pupils, fields, IOP and local pathways still matter.",
        ],
      },
    },
    wa = {
      "arclight-do": [
        { value: "", label: "", viewQuality: "", areaSeen: "" },
        {
          value: "disc-macula-clear",
          label: "Disc+mac",
          viewQuality: "clear",
          areaSeen: "disc-macula",
        },
        {
          value: "posterior-pole-clear",
          label: "Post pole",
          viewQuality: "clear",
          areaSeen: "posterior-pole",
        },
        {
          value: "limited",
          label: "Limited",
          viewQuality: "partial",
          areaSeen: "limited",
        },
        {
          value: "hazy",
          label: "Hazy",
          viewQuality: "hazy",
          areaSeen: "limited",
        },
        {
          value: "ungradable",
          label: "Ungradable",
          viewQuality: "ungradable",
          areaSeen: "limited",
        },
      ],
      "holo-bio": [
        { value: "", label: "", viewQuality: "", areaSeen: "" },
        {
          value: "four-quadrants-clear",
          label: "4 quad",
          viewQuality: "clear",
          areaSeen: "four-quadrants",
        },
        {
          value: "disc-macula-clear",
          label: "Disc+mac",
          viewQuality: "clear",
          areaSeen: "disc-macula",
        },
        {
          value: "posterior-pole-clear",
          label: "Post pole",
          viewQuality: "clear",
          areaSeen: "posterior-pole",
        },
        {
          value: "limited",
          label: "Limited",
          viewQuality: "partial",
          areaSeen: "limited",
        },
        {
          value: "hazy",
          label: "Hazy",
          viewQuality: "hazy",
          areaSeen: "limited",
        },
        {
          value: "ungradable",
          label: "Ungradable",
          viewQuality: "ungradable",
          areaSeen: "limited",
        },
      ],
    };
  function st(e) {
    return wa[e] || wa["arclight-do"];
  }
  function va(e, t) {
    let n = st(e).find(
      (l) => l.viewQuality === t.viewQuality && l.areaSeen === t.areaSeen,
    );
    return n
      ? n.value
      : t.viewQuality === "ungradable"
        ? "ungradable"
        : t.viewQuality === "hazy"
          ? "hazy"
          : t.viewQuality === "partial" || t.areaSeen === "limited"
            ? "limited"
            : "";
  }
  function Sa(e, t) {
    let a = st(M.mode).find((n) => n.value === t) || st(M.mode)[0];
    (Ht(M, e, "viewQuality", a.viewQuality), Ht(M, e, "areaSeen", a.areaSeen));
  }
  function Ca(e) {
    let t = M.eyes[e].findings,
      a = vt.flatMap((n) => n.findings).filter((n) => !!t[n.key]);
    return t.noReferableSignsSeen
      ? "No signs"
      : a.length === 0
        ? "Not recorded"
        : a.length <= 2
          ? a.map((n) => n.shortLabel || n.label).join(", ")
          : `${a
              .slice(0, 2)
              .map((n) => n.shortLabel || n.label)
              .join(", ")} +${a.length - 2}`;
  }
  function C(e, t, a) {
    let n = document.createElement(e);
    return (t && (n.className = t), a !== void 0 && (n.textContent = a), n);
  }
  function Aa(e) {
    e.replaceChildren(
      ...Bt.map((t) => {
        let a = document.createElement("option");
        return ((a.value = t.value), (a.textContent = t.label), a);
      }),
    );
  }
  function xa(e, t, a) {
    (e.replaceChildren(
      ...t.map((n) => {
        let l = document.createElement("option");
        return (
          (l.value = n.value),
          (l.textContent = n.shortLabel || n.label),
          (l.title = n.label),
          l
        );
      }),
    ),
      (e.value = a || ""));
  }
  function ei(e, t) {
    let a = document.getElementById(e.getAttribute("aria-controls") || ""),
      n = e.closest(".finding-detail-item"),
      l = e.dataset.findingLabel || "finding";
    (e.setAttribute("aria-expanded", String(t)),
      e.setAttribute("aria-label", `${t ? "Hide" : "Show"} ${l} explanation`),
      a == null || a.toggleAttribute("hidden", !t),
      n == null || n.classList.toggle("is-open", t));
  }
  function hs(e) {
    let t = e.getAttribute("aria-expanded") !== "true";
    (o.findingsContainer
      .querySelectorAll('.finding-detail-toggle[aria-expanded="true"]')
      .forEach((a) => {
        a !== e && ei(a, !1);
      }),
      ei(e, t));
  }
  function Ra() {
    let e = C("div", "findings-dropdowns"),
      t = vt
        .filter((a) => !a.modes || a.modes.includes(Zt))
        .map((a) => ({
          ...a,
          findings: a.findings.filter((n) => !n.modes || n.modes.includes(Zt)),
        }))
        .filter((a) => a.findings.length > 0);
    (["right", "left"].forEach((a) => {
      let n = C("details", "finding-dropdown");
      ((n.dataset.eye = a), n.setAttribute("name", "eye-findings"));
      let l = C("summary", "finding-dropdown-summary");
      l.append(
        C("span", "finding-dropdown-title", "Findings"),
        C("span", "finding-dropdown-value", Ca(a)),
      );
      let r = C("div", "finding-dropdown-menu");
      (t.forEach((d) => {
        let h = C(
          "section",
          `finding-dropdown-group finding-dropdown-group--${d.tone}`,
        );
        h.append(C("h3", "", d.title));
        let v = C("div", "finding-dropdown-options");
        (d.findings.forEach((g) => {
          let w = `findingDetail-${a}-${g.key}`,
            S = C("div", "finding-detail-item"),
            y = C("div", "finding-detail-summary"),
            D = C("label", "finding-dropdown-option"),
            E = document.createElement("input");
          ((E.type = "checkbox"),
            (E.name = `finding-${a}`),
            (E.value = g.key),
            E.setAttribute(
              "aria-label",
              `${a === "right" ? "Right" : "Left"} ${g.label}`,
            ),
            (E.checked = !!M.eyes[a].findings[g.key]),
            (D.title = g.label),
            D.classList.toggle("is-selected", E.checked),
            E.addEventListener("change", () => {
              (aa(M, a, g.key, E.checked),
                n.querySelectorAll('input[type="checkbox"]').forEach((T) => {
                  ((T.checked = !!M.eyes[a].findings[T.value]),
                    T.closest("label").classList.toggle(
                      "is-selected",
                      T.checked,
                    ));
                }),
                (l.querySelector(".finding-dropdown-value").textContent =
                  Ca(a)),
                xt());
            }),
            D.append(E, C("span", "", g.shortLabel || g.label)));
          let I = C("button", "finding-detail-toggle");
          ((I.type = "button"),
            (I.dataset.findingLabel = g.shortLabel || g.label),
            I.setAttribute("aria-expanded", "false"),
            I.setAttribute("aria-controls", w),
            I.setAttribute(
              "aria-label",
              `Show ${g.shortLabel || g.label} explanation`,
            ),
            I.append(C("span", "finding-detail-toggle-icon", "\u2304")),
            I.addEventListener("click", () => hs(I)));
          let k = C("div", "finding-detail-panel");
          ((k.id = w), (k.hidden = !0));
          let O = C("p");
          (O.append(C("strong", "", `${g.label}.`), ` ${g.detail || g.label}`),
            k.append(O),
            y.append(D, I),
            S.append(y, k),
            v.append(S));
        }),
          h.append(v),
          r.append(h));
      }),
        n.addEventListener("toggle", () => {
          n.isConnected &&
            (n.open
              ? e.querySelectorAll(".finding-dropdown[open]").forEach((d) => {
                  d !== n && (d.open = !1);
                })
              : n
                  .querySelectorAll(
                    '.finding-detail-toggle[aria-expanded="true"]',
                  )
                  .forEach((d) => ei(d, !1)));
        }),
        n.append(l, r),
        e.append(n));
    }),
      o.findingsContainer.replaceChildren(e));
  }
  function gs() {
    (xa(o.rightViewStatusSelect, st(M.mode), va(M.mode, M.eyes.right)),
      xa(o.leftViewStatusSelect, st(M.mode), va(M.mode, M.eyes.left)));
  }
  function Ea(e, t, a = "") {
    let n =
      t.length > 0 ? t.map((l) => C("p", "", l)) : a ? [C("p", "", a)] : [];
    e.replaceChildren(...n);
  }
  function xt() {
    ((G = Xt(M)),
      (o.actionTitle.textContent = G.title),
      (o.actionTone.textContent = G.title),
      (o.actionTone.className = `action-tone tone-${G.tone}`),
      (o.actionCard.className = `action-card tone-${G.tone}`),
      o.actionPanel.classList.toggle("is-collapsed", !K),
      o.actionPanel.classList.toggle("is-expanded", K),
      (o.actionDetails.hidden = !K),
      o.actionDetails.setAttribute("aria-hidden", String(!K)),
      (o.actionToggle.textContent = K ? "\xD7" : "+"),
      o.actionToggle.setAttribute(
        "aria-label",
        K ? "Close action details" : "Show action details",
      ),
      o.actionToggle.setAttribute("aria-expanded", String(K)),
      Ea(o.actionReasons, G.reasons, "No reason recorded yet."),
      Ea(o.actionLimitations, G.limitations),
      (o.actionNext.textContent = G.next),
      (o.actionSafety.textContent = G.safety.join(" ")));
  }
  function Na() {
    (o.recordingSystemPanel.classList.toggle("is-collapsed", !le),
      (o.recordingSystemContent.hidden = !le),
      o.recordingSystemContent.setAttribute("aria-hidden", String(!le)),
      (o.recordingSystemToggle.textContent = le ? "-" : "+"),
      o.recordingSystemToggle.setAttribute("aria-expanded", String(le)),
      o.recordingSystemToggle.setAttribute(
        "aria-label",
        le ? "Collapse Exam" : "Expand Exam",
      ));
  }
  function ni() {
    o.caseSetButtons.forEach((e) => {
      let t = e.dataset.caseSet === Ve;
      (e.classList.toggle("active", t),
        e.setAttribute("aria-pressed", String(t)));
    });
  }
  function rt() {
    let e = ai(),
      t = ot(),
      a = At() + 1,
      n = t.length,
      l = ee[_e],
      r = l.summary || `Case ${a}`,
      d = l.description || [];
    if (
      ((o.viewerCaseLabel.textContent = `${a}/${n}`),
      o.viewerCaseLabel.setAttribute(
        "aria-label",
        `${e.label} case ${a} of ${n}`,
      ),
      (o.viewerCaseShortLabel.textContent = "Case information"),
      o.viewerCaseSummaryToggle.setAttribute("aria-expanded", String(xe)),
      o.viewerCaseSummaryToggle.setAttribute(
        "aria-label",
        xe
          ? `Info: hide case ${a} description, ${r}`
          : `Info: show case ${a} description`,
      ),
      (o.viewerCaseDescription.hidden = !xe),
      o.viewerCaseDescription.setAttribute("aria-hidden", String(!xe)),
      (o.viewerCaseDescriptionTitle.textContent = `${e.shortLabel || e.label} ${a}/${n}: ${r}`),
      d.length)
    ) {
      let h = C("ul", "viewer-case-description-list");
      (h.append(...d.map((v) => C("li", "", v))),
        o.viewerCaseDescriptionBody.replaceChildren(h));
    } else o.viewerCaseDescriptionBody.replaceChildren();
  }
  function si(e, t = {}) {
    let a = ee.length;
    ((_e = (e + a) % a),
      (Ve = (t.caseSetId ? Et(t.caseSetId) : Da(_e)).id),
      (xe = !1));
    let l = ee[_e];
    (qe.setViewerCase({ condition: l.id, imagePath: ti(l), imageScale: Ta(l) }),
      ni(),
      rt(),
      o.practiceModal && !o.practiceModal.hidden && ri(),
      It());
  }
  function Ia(e) {
    let t = ot(),
      a = t.length;
    if (!a) return;
    let n = (e + a) % a;
    si(t[n], { caseSetId: Ve });
  }
  function fs(e) {
    let t = Et(e);
    if (!t) return;
    let a = ii(t.id);
    if (
      ((Ve = t.id),
      ni(),
      o.practiceModal && !o.practiceModal.hidden && ri(),
      a.includes(_e))
    ) {
      (rt(), It());
      return;
    }
    si(a[0] || 0, { caseSetId: t.id });
  }
  function bs(e) {
    (Ct !== null && (window.clearInterval(Ct), (Ct = null)),
      (o.gazeMoveToggle.checked = !!e),
      e &&
        (qe.doGazeShift(),
        (Ct = window.setInterval(() => {
          M.viewer.shiftInProgress || qe.doGazeShift();
        }, 3600))));
  }
  function ys() {
    ((m("#clinicalDilation").value = M.dilation),
      (m("#clinicalMode").value = M.mode));
  }
  function Pa() {
    let e = M.viewer.pigmentation === "dark";
    ((o.viewerPigmentationToggle.disabled = !1),
      (o.viewerPigmentationToggle.checked = e),
      (o.viewerPigmentationText.textContent = e ? "Dark" : "Light"));
  }
  function ws() {
    ((o.rightDistanceVA.value = M.eyes.right.distanceVA),
      (o.leftDistanceVA.value = M.eyes.left.distanceVA));
  }
  function oe() {
    (ys(), Pa(), ws(), gs(), Ra(), xt(), Na());
  }
  function vs([e, t]) {
    let a = C("span", "info-basics-cue");
    return (a.append(C("strong", "", e), C("small", "", t)), a);
  }
  function Ss([e, t]) {
    let a = C("p");
    return (a.append(C("strong", "", `${e}:`), ` ${t}`), a);
  }
  function Cs(e) {
    let t = C("section", "info-guide-definition");
    t.append(C("p", "info-look-title", e.label), C("p", "", e.intro));
    let a = document.createElement("hr"),
      n = C("div", "info-look-guide"),
      l = C("section", "info-look-section info-look-section--basics");
    (l.append(
      C("p", "info-look-title", "Basics"),
      C("div", "info-basics-grid"),
    ),
      l.lastElementChild.append(...e.cues.map(vs)));
    let r = C("section", "info-look-section info-look-section--detail");
    (r.append(C("p", "info-look-title", e.detailTitle), ...e.details.map(Ss)),
      n.append(l, r));
    let d = document.createElement("hr"),
      h = C("div", "info-points");
    return (h.append(...e.footer.map((v) => C("p", "", v))), [t, a, n, d, h]);
  }
  function As(e) {
    let t =
        {
          cases: "Cases and skin",
          viewing: "Viewing controls",
          recording: "Record RE/LE",
          findings: "Findings guide",
          action: "Action wording",
          about: "Safety and local pathways",
        }[e] || "Guide",
      a = ya[e] || ya.about;
    ((o.guideTitle.textContent = t),
      o.guideContent.replaceChildren(...Cs(a)),
      Ue(o.guideModal, o.guideModalContent));
  }
  function ri() {
    let e = ai(),
      t = ot(),
      a = t.map((n, l) => {
        let r = oa[n],
          d = C("article", "practice-card");
        ((d.tabIndex = 0),
          d.setAttribute("role", "button"),
          d.setAttribute(
            "aria-label",
            `Open ${e.label} case ${l + 1}: ${r.prompt}`,
          ),
          (d.dataset.caseIndex = String(n)),
          (d.dataset.caseSet = e.id));
        let h = C("figure", "practice-image"),
          v = document.createElement("img");
        ((v.src = r.imageSrc),
          (v.alt = ""),
          (v.loading = "lazy"),
          (v.decoding = "async"),
          h.append(v, C("figcaption", "", `${l + 1}/${t.length}`)));
        let g = C("div", "practice-card-copy"),
          w = Array.isArray(r.answer) ? r.answer : [r.answer];
        return (
          g.append(
            C("h3", "", `Case ${l + 1}`),
            C("p", "practice-card-summary", r.prompt),
            ...w.map((S) => C("p", "", S)),
            C("span", "practice-card-action", "Open case >"),
          ),
          d.append(h, g),
          d
        );
      });
    o.practiceCases.replaceChildren(...a);
  }
  function La(e) {
    let t = Da(e);
    (si(e, { caseSetId: t.id }), Ce(o.practiceModal));
  }
  function Ma(e, t) {
    let a = ze(t.findings),
      n = {
        "disc-macula": "disc + macula",
        "posterior-pole": "posterior pole",
        "four-quadrants": "4 quadrants",
      }[t.areaSeen],
      l =
        t.viewQuality === "clear" && n
          ? "clear view of " + n
          : t.viewQuality + " view",
      r = [
        t.distanceVA ? "VA " + Pe(t.distanceVA) : "VA not recorded",
        t.viewQuality ? l : "view not recorded",
        ...a,
      ];
    return !a.length && !t.distanceVA && !t.viewQuality
      ? e + " unrecorded"
      : (a.length || r.push("findings not recorded"), e + " " + r.join(", "));
  }
  function xs() {
    ((document.getElementById("compactTrigger").onclick = () => {
      var t;
      let e = ((t = G.systemic) == null ? void 0 : t.checked) || [];
      window.ArclightNote.open([
        "Disc assessment: " + G.title,
        G.next,
        Ma("RE", M.eyes.right),
        Ma("LE", M.eyes.left),
        M.dilation && "Dilated: " + M.dilation,
        ...G.limitations.filter(
          (a) => !(M.dilation === "no" && a === "Not dilated."),
        ),
        e.length && "Context: " + e.join(", "),
      ]);
    }),
      (o.referralText.value = ra(M, G)),
      (o.copyStatus.textContent = ""),
      (o.shareReferralButton.hidden = !navigator.share),
      Ue(o.referralModal, o.referralModalContent));
  }
  async function Es() {
    o.referralText.select();
    try {
      (await navigator.clipboard.writeText(o.referralText.value),
        (o.copyStatus.textContent = "Copied."));
    } catch (e) {
      let t = !1;
      try {
        t = document.execCommand("copy");
      } catch (a) {}
      o.copyStatus.textContent = t ? "Copied." : "Select and copy the note.";
    }
  }
  async function Is() {
    if (!navigator.share) {
      o.copyStatus.textContent = "Sharing is not available here.";
      return;
    }
    try {
      (await navigator.share({
        title: "Discs referral note",
        text: o.referralText.value,
      }),
        (o.copyStatus.textContent = "Shared."));
    } catch (e) {
      (e == null ? void 0 : e.name) !== "AbortError" &&
        (o.copyStatus.textContent = "Share failed.");
    }
  }
  function It() {
    if (typeof window == "undefined" || typeof Image == "undefined") return;
    let e = ot(),
      t = At(),
      a = e.length;
    if (!a) return;
    let n = [e[t], e[(t + a - 1) % a], e[(t + 1) % a]],
      l = new Set(n.map((d) => ti(ee[d])).filter(Boolean)),
      r = () => {
        l.forEach((d) => {
          if (ba.has(d)) return;
          let h = new Image();
          ((h.decoding = "async"), ba.set(d, h), (h.src = d));
        });
      };
    typeof window.requestIdleCallback == "function"
      ? window.requestIdleCallback(r, { timeout: 1200 })
      : window.setTimeout(r, 220);
  }
  function Ls() {
    let e = () => o.findingsContainer.querySelector(".finding-dropdown[open]");
    (document.addEventListener(
      "click",
      (r) => {
        let d = e();
        d && !d.contains(r.target) && (d.open = !1);
      },
      !0,
    ),
      o.findingsContainer.addEventListener("keydown", (r) => {
        let d = e();
        d &&
          r.key === "Escape" &&
          (r.stopPropagation(),
          (d.open = !1),
          d.querySelector("summary").focus());
      }));
    let t = da({
      menuButton: m("#menuButton"),
      closeButton: m("#closeDrawerButton"),
      drawer: m("#sideMenu"),
      overlay: m("#drawerOverlay"),
    });
    (ua({
      button: m("#infoButton"),
      popup: m("#infoPopup"),
      closeButton: m("#closeInfoButton"),
    }),
      pa({
        tabs: Ae(".tab-btn[data-mode]"),
        onChange: (r) => {
          (qe.setViewerMode(r), oe());
        },
      }),
      o.findingModeTabs.forEach((r) => {
        let d = () => {
          ((Zt = r.dataset.findingMode || "general"),
            o.findingModeTabs.forEach((h) => {
              let v = h === r;
              (h.classList.toggle("active", v),
                h.setAttribute("aria-selected", String(v)),
                (h.tabIndex = v ? 0 : -1));
            }),
            o.findingsContainer.setAttribute("aria-labelledby", r.id),
            Ra());
        };
        (r.addEventListener("click", d),
          r.addEventListener("keydown", (h) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(h.key))
              return;
            h.preventDefault();
            let v = o.findingModeTabs.indexOf(r),
              g =
                h.key === "Home"
                  ? 0
                  : h.key === "End"
                    ? o.findingModeTabs.length - 1
                    : (v +
                        (h.key === "ArrowRight" ? 1 : -1) +
                        o.findingModeTabs.length) %
                      o.findingModeTabs.length;
            (o.findingModeTabs[g].focus(), o.findingModeTabs[g].click());
          }));
      }),
      o.viewerDilationToggle.addEventListener("change", () => {
        qe.setDilated(o.viewerDilationToggle.checked);
      }),
      m("#clinicalDilation").addEventListener("change", (r) => {
        (ta(M, r.target.value), oe());
      }),
      m("#clinicalMode").addEventListener("change", (r) => {
        (ea(M, r.target.value), oe());
      }),
      o.gazeMoveToggle.addEventListener("change", () => {
        bs(o.gazeMoveToggle.checked);
      }),
      o.viewerPigmentationToggle.addEventListener("change", () => {
        M.viewer.pigmentation = o.viewerPigmentationToggle.checked
          ? "dark"
          : "light";
        let r = ee[_e];
        (qe.setViewerCase({
          condition: r.id,
          imagePath: ti(r),
          imageScale: Ta(r),
        }),
          Pa(),
          It());
      }),
      o.caseSetButtons.forEach((r) => {
        r.addEventListener("click", () => {
          fs(r.dataset.caseSet);
        });
      }),
      o.previousCaseButton.addEventListener("click", () => {
        Ia(At() - 1);
      }),
      o.nextCaseButton.addEventListener("click", () => {
        Ia(At() + 1);
      }),
      o.viewerCaseSummaryToggle.addEventListener("click", () => {
        ((xe = !xe), rt());
      }),
      o.rightDistanceVA.addEventListener("change", () => {
        (jt(M, "right", o.rightDistanceVA.value), oe());
      }),
      o.leftDistanceVA.addEventListener("change", () => {
        (jt(M, "left", o.leftDistanceVA.value), oe());
      }),
      o.rightViewStatusSelect.addEventListener("change", () => {
        (Sa("right", o.rightViewStatusSelect.value), oe());
      }),
      o.leftViewStatusSelect.addEventListener("change", () => {
        (Sa("left", o.leftViewStatusSelect.value), oe());
      }),
      Ae("[data-systemic]").forEach((r) => {
        r.addEventListener("change", () => {
          (ia(M, r.dataset.systemic, r.checked), oe());
        });
      }),
      o.actionToggle.addEventListener("click", () => {
        ((K = !K), K ? nt("action-panel") : Oe("action-panel"), xt());
      }));
    let a = m("#newAssessmentButton");
    function n() {
      a.dataset.confirm === "true" &&
        (window.clearTimeout(fa),
        delete a.dataset.confirm,
        (a.querySelector("span:last-child").textContent = "New assessment"));
    }
    (window.ArclightNote.cancelOnLeave(a, n),
      a.addEventListener("click", () => {
        if (a.dataset.confirm !== "true") {
          ((a.dataset.confirm = "true"),
            (a.querySelector("span:last-child").textContent =
              "Clear assessment?"),
            (fa = window.setTimeout(n, 8e3)));
          return;
        }
        (n(), us(), t.close());
      }),
      o.recordingSystemToggle.addEventListener("click", () => {
        ((le = !le), !le && K && ((K = !1), Oe("action-panel"), xt()), Na());
      }),
      m("#referralNoteButton").addEventListener("click", xs),
      m("#closeReferralButton").addEventListener("click", () =>
        Ce(o.referralModal),
      ),
      m("#copyReferralButton").addEventListener("click", Es),
      o.shareReferralButton.addEventListener("click", Is),
      m("#closePracticeButton").addEventListener("click", () =>
        Ce(o.practiceModal),
      ),
      m("#closeGuideButton").addEventListener("click", () => Ce(o.guideModal)),
      m("[data-practice-open]").addEventListener("click", () => {
        (t.close(), ri(), Ue(o.practiceModal, o.practiceModalContent));
      }),
      o.practiceCases.addEventListener("click", (r) => {
        let d = r.target.closest(".practice-card");
        !d ||
          !o.practiceCases.contains(d) ||
          La(Number(d.dataset.caseIndex || 0));
      }),
      o.practiceCases.addEventListener("keydown", (r) => {
        if (r.key !== "Enter" && r.key !== " ") return;
        let d = r.target.closest(".practice-card");
        !d ||
          !o.practiceCases.contains(d) ||
          (r.preventDefault(), La(Number(d.dataset.caseIndex || 0)));
      }),
      Ae("[data-guide]").forEach((r) => {
        r.addEventListener("click", () => {
          (t.close(), As(r.dataset.guide));
        });
      }));
    let l = ga({
      modal: m("#mcqModal"),
      modalContent: m("#mcqModalContent"),
      title: m("#mcqTitle"),
      intro: m("#mcqIntro"),
      container: m("#mcqContainer"),
      submit: m("#submitMcqButton"),
      restart: m("#restartMcqButton"),
      result: m("#mcqResult"),
      close: m("#closeMcqButton"),
    });
    (Ae("[data-mcq-level]").forEach((r) => {
      r.addEventListener("click", () => {
        let d = r.dataset.mcqLevel;
        (t.close(), window.setTimeout(() => l.open(d), 190));
      });
    }),
      document.addEventListener("keydown", (r) => {
        r.key === "Escape" &&
          ((xe = !1),
          rt(),
          [
            o.referralModal,
            o.practiceModal,
            o.guideModal,
            m("#mcqModal"),
          ].forEach((d) => Ce(d)));
      }));
  }
  function Ms() {
    (Aa(o.rightDistanceVA), Aa(o.leftDistanceVA));
    try {
      (qe.initialize(), ni(), rt(), It());
    } catch (t) {
      console.error("Viewer initialisation failed", t);
    }
    (Ls(),
      (location.protocol === "http:" || location.protocol === "https:") &&
        window.addEventListener("load", () => {
          var t;
          return (t = navigator.serviceWorker) == null
            ? void 0
            : t.register("./service-worker.js");
        }),
      ha().forEach((t) => {
        (t.actual !== t.expected ||
          t.invalidAnswers > 0 ||
          t.invalidMetadata > 0) &&
          console.warn("MCQ validation issue", t);
      }),
      oe());
  }
  Ms();
})();
