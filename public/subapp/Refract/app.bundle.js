"use strict";
(() => {
  var Ht = [
      { min: 40, max: 43, add: 0.75 },
      { min: 44, max: 47, add: 1.25 },
      { min: 48, max: 51, add: 1.25 },
      { min: 52, max: 55, add: 1.5 },
      { min: 56, max: 59, add: 1.75 },
      { min: 60, max: 63, add: 2.25 },
      { min: 64, max: 68, add: 2.25 },
      { min: 69, max: 77, add: 2.5 },
      { min: 78, max: Number.POSITIVE_INFINITY, add: 2.75 },
    ],
    G = {
      confidence: {
        currentBase: 1,
        currentPrecise: 2,
        currentVaGood: 0.75,
        objectiveBase: 1,
        objectiveAccurate: 1.5,
        objectiveNoCurrent: 2.5,
      },
      sphere: {
        objectiveBias: 0.25,
        pullOffset: 1,
        pullScale: 4,
        quarterPull: 0.2,
        maxStep: 0.25,
      },
      cylinder: {
        objectiveReduction: 0.25,
        pullOffset: 1,
        pullScale: 2.6,
        quarterPull: 0.2,
        maxStep: 0.75,
        dropMagnitude: 0.25,
        introduceMagnitude: 0.25,
        tokenCurrentDrop: 0.25,
        corroboratedKeepGap: 8,
        corroboratedBlendGap: 20,
        lowCylHoldGap: 10,
      },
      axis: {
        lowCylRounding: 5,
        highCylCutoff: 1.75,
        pullOffset: 0,
        pullScale: 3,
        compromisePull: 0.3,
        objectiveFollowRatio: 0.5,
        nonPreciseFollowGap: 15,
      },
      add: { bands: Ht, healthBoost: 0.25, ageGate: 46 },
    };
  function k(e = {}) {
    var t, n;
    return {
      confidence: { ...G.confidence, ...e.confidence },
      sphere: { ...G.sphere, ...e.sphere },
      cylinder: { ...G.cylinder, ...e.cylinder },
      axis: { ...G.axis, ...e.axis },
      add: {
        ...G.add,
        ...e.add,
        bands:
          (n = (t = e.add) == null ? void 0 : t.bands) != null
            ? n
            : G.add.bands,
      },
    };
  }
  function he(e, t) {
    return e.toFixed(t);
  }
  var B = "+",
    C = "-";
  function R(e) {
    return ((e == null ? void 0 : e.placeholder) || "").trim().toLowerCase();
  }
  function pe(e) {
    return ((e == null ? void 0 : e.id) || "").trim().toLowerCase();
  }
  function L(e) {
    return parseFloat(e.getAttribute("step")) || 0.25;
  }
  function me(e) {
    let t = R(e),
      n = pe(e);
    return t === "axis" || n.includes("axis");
  }
  function ye(e) {
    return pe(e) === "age";
  }
  function ge(e) {
    let t = R(e),
      n = pe(e);
    return t === "add" || n.includes("add");
  }
  function Ne(e) {
    return R(e) === "cyl";
  }
  function be(e) {
    return R(e) === "sph";
  }
  function J(e, t) {
    let n = parseFloat(e) || 0,
      r = Math.round(n / t) * t;
    return t < 1 ? r.toFixed(2) : String(Math.round(r));
  }
  function Yt(e) {
    var t;
    return (t = e == null ? void 0 : e.closest(".spinner-container")) != null
      ? t
      : null;
  }
  function qe(e) {
    return ((e == null ? void 0 : e.getAttribute("placeholder")) || "").trim();
  }
  function S(e) {
    let t = Yt(e),
      n = qe(e);
    !t ||
      !n ||
      (t.classList.add("has-visual-placeholder"),
      (t.dataset.placeholder = n),
      (t.dataset.empty =
        e.value.trim() === "" && !e.validity.badInput ? "true" : "false"));
  }
  function ke(e) {
    qe(e) &&
      (S(e),
      e.addEventListener("input", () => {
        S(e);
      }),
      e.addEventListener("change", () => {
        S(e);
      }));
  }
  var He = ".field-sign";
  function Ye(e) {
    return typeof HTMLElement != "undefined" && e instanceof HTMLElement;
  }
  function Ee(e, t) {
    t && e.dispatchEvent(new Event("change"));
  }
  function Z(e) {
    return typeof e == "string" ? document.getElementById(e) : Ye(e) ? e : null;
  }
  function xe(e) {
    var n;
    if (Ye(e) && e.classList.contains("spinner-container")) return e;
    let t = Z(e);
    return (n = t == null ? void 0 : t.closest(".spinner-container")) != null
      ? n
      : null;
  }
  function je(e) {
    return e === C || e === B ? e : "";
  }
  function jt(e) {
    let t = xe(e);
    if (!t) return null;
    let n = t.querySelector(He);
    return (
      n ||
      ((n = document.createElement("span")),
      n.classList.add("field-sign"),
      n.setAttribute("aria-hidden", "true"),
      t.insertBefore(n, t.firstChild),
      n)
    );
  }
  function Ut(e) {
    let t = xe(e);
    return je((t == null ? void 0 : t.dataset.sign) || "");
  }
  function w(e, t) {
    let n = xe(e);
    if (!n) return;
    let r = je(t),
      i = n.querySelector(He);
    (r
      ? ((n.dataset.sign = r), (i = i != null ? i : jt(n)))
      : delete n.dataset.sign,
      i && (i.textContent = r));
  }
  function Ue(e, t, n = {}) {
    let { unsigned: r = !1 } = n;
    if (r || t === null || Number.isNaN(t) || t === 0) {
      w(e, "");
      return;
    }
    w(e, t > 0 ? B : C);
  }
  function H(e, t = {}) {
    let { unsigned: n = !1 } = t,
      r = Z(e);
    if (!r || !r.value.trim()) return Number.NaN;
    let i = parseFloat(r.value);
    return Number.isNaN(i) || n ? i : i * (Ut(r) === C ? -1 : 1);
  }
  function Ae(e, t = {}) {
    let { dispatch: n = !0, unsigned: r = !1 } = t,
      i = Z(e);
    i && ((i.value = ""), Ue(i, 0, { unsigned: r }), S(i), Ee(i, n));
  }
  function Y(e, t, n = {}) {
    let { dispatch: r = !0, step: i, unsigned: s = !1, formatMagnitude: a } = n,
      l = Z(e);
    if (!l) return;
    if (t === null || Number.isNaN(t)) {
      Ae(l, { dispatch: r, unsigned: s });
      return;
    }
    let c = typeof a == "function" ? a : (h) => J(h, i != null ? i : L(l));
    ((l.value = c(Math.abs(t))), Ue(l, t, { unsigned: s }), S(l), Ee(l, r));
  }
  function j(e) {
    return H(e);
  }
  function ee(e, t, n = {}) {
    Y(e, t, n);
  }
  function F(e, t, n = 2) {
    Y(e, t, { dispatch: !1, formatMagnitude: (r) => he(r, n) });
  }
  function ze(e) {
    let t = document.getElementById(e),
      n = t == null ? void 0 : t.value.trim();
    return n ? parseFloat(n) : Number.NaN;
  }
  function Qe(e, t, n = {}) {
    let { dispatch: r = !0 } = n,
      i = document.getElementById(e);
    i &&
      ((i.value = t === null || Number.isNaN(t) ? "" : String(Math.round(t))),
      S(i),
      Ee(i, r));
  }
  function te(e) {
    return e
      .getAttribute("aria-label")
      .replace("right eye", "RE")
      .replace("left eye", "LE");
  }
  function ne(e = document, t = e.getElementById("toggle-simple").checked) {
    let n = [],
      r = e.querySelectorAll('main input[type="number"]:not([readonly])');
    function i(s, a) {
      (s.setAttribute("aria-invalid", "true"),
        s.setAttribute("aria-describedby", "entry-issue"),
        n.push({ input: s, message: a }));
    }
    for (let s of r) {
      if (
        (s.removeAttribute("aria-invalid"),
        s.removeAttribute("aria-describedby"),
        !t && /-(cyl|axis)$/.test(s.id))
      )
        continue;
      let { validity: a } = s;
      if (!a.valid) {
        let l =
          s.id === "age"
            ? "enter 1 to 130 years"
            : s.id.endsWith("-axis")
              ? "enter 1 to 180 degrees"
              : s.id.endsWith("-add")
                ? "use zero or positive 0.25 D steps"
                : "use 0.25 D steps";
        i(s, te(s) + ": " + l + ".");
      }
    }
    if (t)
      for (let s of e.querySelectorAll(".top-section .rx-row")) {
        let [a, l, c] = s.querySelectorAll('input[type="number"]');
        [a, l, c].every((h) => h.validity.valid) &&
          (Number(l.value) !== 0
            ? (a.value === "" && i(a, te(a) + " required. Enter 0 for plano."),
              c.value === "" && i(c, te(c) + " required."))
            : c.value !== "" && i(l, te(l) + " required or clear the axis."));
      }
    return n;
  }
  function Se(e) {
    return typeof e == "number" && Number.isFinite(e) && e > -0.5 && e < 0.75;
  }
  function Xe(e) {
    if ([e.sph, e.cyl, e.axis].some((r) => Number.isNaN(r))) return e;
    let n = e.axis + 90;
    return (
      n > 180 && (n -= 180),
      { sph: e.sph + e.cyl, cyl: -e.cyl, axis: n }
    );
  }
  var T = 0.25,
    $e = 0.5,
    I = 0.001;
  function Re(e, t, n) {
    return Math.min(n, Math.max(t, e));
  }
  function zt(e, t) {
    let n = Math.round(e / t) * t;
    return n < 1 || n > 180 ? 180 : n;
  }
  function P(e) {
    return Math.round(e / T) * T;
  }
  function W(e, t, n) {
    let i = Math.abs(t) < n.axis.highCylCutoff ? n.axis.lowCylRounding : 1;
    return zt(e, i);
  }
  function Qt(e, t) {
    return e === null || t === null
      ? e === t
      : Number.isNaN(e) || Number.isNaN(t)
        ? !1
        : Math.abs(e - t) < I;
  }
  function Je(e, t) {
    if (Number.isNaN(e)) return Number.NaN;
    let n = Math.abs(e),
      r = Math.max(0, n - t);
    return Math.sign(e) * r;
  }
  function Xt(e, t) {
    let n = Math.abs(e - t);
    return (n > 90 && (n = 180 - n), n);
  }
  function V(e) {
    return e === 180 ? 0 : e;
  }
  function Ze(e) {
    let t = e;
    for (; t <= 0; ) t += 180;
    for (; t > 180; ) t -= 180;
    return Math.abs(t) < I ? 180 : t;
  }
  function U(e, t) {
    let n = V(e),
      r = V(t);
    return (n <= 15 && r >= 165) || (r <= 15 && n >= 165);
  }
  function Ke(e, t) {
    let n = V(e),
      i = V(t) - n;
    return (i > 90 && (i -= 180), i < -90 && (i += 180), Ze(n + i / 2));
  }
  function $t(e, t, n) {
    let r = V(e),
      s = V(t) - r;
    return (s > 90 && (s -= 180), s < -90 && (s += 180), Ze(r + s * n));
  }
  function Kt(e, t, n, r, i) {
    let s = Number.isNaN(e.sph),
      a =
        i.confidence.currentBase +
        (n ? i.confidence.currentPrecise : 0) +
        (t ? i.confidence.currentVaGood : 0),
      l =
        i.confidence.objectiveBase +
        (r ? i.confidence.objectiveAccurate : 0) +
        (s ? i.confidence.objectiveNoCurrent : 0);
    return { current: a, objective: l, signal: l - a, noCurrent: s };
  }
  function Me(e, t) {
    return Re((e + t.pullOffset) / t.pullScale, 0, 1);
  }
  function Rt(e, t, n) {
    let r = Math.abs(e);
    if (r < I) return 0;
    let i = P(r * t);
    return (
      i < T && r >= T && t >= n.quarterPull && (i = T),
      n.maxStep != null && (i = Math.min(i, n.maxStep)),
      Math.min(i, r)
    );
  }
  function ie(e, t, n, r) {
    if (Number.isNaN(e)) return Number.isNaN(t) ? Number.NaN : P(t);
    if (Number.isNaN(t)) return P(e);
    let i = t - e,
      s = Rt(i, n, r);
    return s < I ? P(e) : P(e + Math.sign(i) * s);
  }
  function Jt(e, t, n) {
    let r = !Number.isNaN(e.cyl) && !Number.isNaN(t.cyl) && Qt(e.cyl, t.cyl),
      i = Number.isNaN(t.sph)
        ? Number.NaN
        : P(
            t.sph -
              Math.sign(t.sph) *
                Math.min(Math.abs(t.sph), n.sphere.objectiveBias),
          ),
      s = r ? t.cyl : Je(t.cyl, n.cylinder.objectiveReduction),
      a = Number.isNaN(s) ? Number.NaN : P(s),
      l =
        Number.isNaN(t.axis) || Number.isNaN(a) || Math.abs(a) < I
          ? Number.NaN
          : W(t.axis, a, n);
    return { sphere: i, cyl: a, axis: l, corroboratedCylinder: r };
  }
  function re(e, t, n, r, i, s) {
    let a = k(s),
      l = Kt(e, n, r, i, a),
      c = Jt(e, t, a),
      h = Me(l.signal, a.sphere),
      m = Me(l.signal, a.cylinder),
      N = Me(l.signal, a.axis),
      u = { sph: null, cyl: null, axis: null },
      b = !Number.isNaN(t.cyl) && Math.abs(t.cyl) < I;
    if (l.noCurrent)
      return (
        (u.sph = c.sphere),
        Number.isNaN(c.cyl) || Math.abs(c.cyl) < a.cylinder.dropMagnitude
          ? ((u.cyl = null), (u.axis = null), u)
          : ((u.cyl = c.cyl), (u.axis = c.axis), u)
      );
    if (((u.sph = ie(e.sph, c.sphere, h, a.sphere)), Number.isNaN(e.cyl))) {
      let M = ie(0, c.cyl, m, a.cylinder);
      return Number.isNaN(c.cyl) || Math.abs(M) < a.cylinder.introduceMagnitude
        ? ((u.cyl = null), (u.axis = null), u)
        : ((u.cyl = M), (u.axis = c.axis), u);
    }
    if (i && !n && b && Math.abs(e.cyl) <= a.cylinder.tokenCurrentDrop)
      return (
        (u.sph = ie(
          e.sph,
          c.sphere,
          Math.max(h, a.sphere.quarterPull),
          a.sphere,
        )),
        (u.cyl = null),
        (u.axis = null),
        u
      );
    u.cyl = ie(e.cyl, c.cyl, m, a.cylinder);
    let d =
        Number.isNaN(e.sph) || Number.isNaN(t.sph)
          ? Number.POSITIVE_INFINITY
          : Math.abs(e.sph - t.sph),
      o =
        Number.isNaN(e.axis) || Number.isNaN(t.axis)
          ? Number.POSITIVE_INFINITY
          : Xt(e.axis, t.axis),
      f =
        i &&
        r &&
        c.corroboratedCylinder &&
        d <= T &&
        o < a.cylinder.corroboratedKeepGap,
      p =
        i &&
        r &&
        c.corroboratedCylinder &&
        d <= T &&
        o >= a.cylinder.corroboratedKeepGap &&
        o <= a.cylinder.corroboratedBlendGap;
    if (
      (d < I && (u.sph = e.sph),
      f
        ? (u.cyl = e.cyl)
        : p &&
          (u.cyl =
            Math.abs(e.cyl) >= 0.75 && Math.abs(e.cyl) < 1
              ? Je(e.cyl, a.cylinder.objectiveReduction)
              : e.cyl),
      u.cyl !== null &&
        !Number.isNaN(u.cyl) &&
        Math.abs(u.cyl) < a.cylinder.dropMagnitude)
    )
      return ((u.cyl = null), (u.axis = null), u);
    if (Number.isNaN(e.axis)) return ((u.axis = c.axis), u);
    if (Number.isNaN(c.axis)) return ((u.axis = e.axis), u);
    if (f) return ((u.axis = o < I ? e.axis : W(e.axis, u.cyl, a)), u);
    if (p)
      return !U(e.axis, t.axis) &&
        Math.abs(u.cyl) <= $e &&
        o >= a.cylinder.lowCylHoldGap
        ? ((u.axis = e.axis), u)
        : ((u.axis = U(e.axis, t.axis)
            ? W(t.axis, u.cyl, a)
            : W(Ke(e.axis, t.axis), u.cyl, a)),
          u);
    let g = c.axis,
      y =
        Number.isNaN(c.cyl) || Number.isNaN(e.cyl)
          ? 0
          : Math.abs(c.cyl - e.cyl),
      E =
        u.cyl === null || Number.isNaN(u.cyl)
          ? Math.abs(e.cyl)
          : Math.abs(u.cyl - e.cyl),
      A = y < I ? 0 : Re(E / y, 0, 1);
    if (
      !U(e.axis, t.axis) &&
      Math.abs(u.cyl) <= $e &&
      o >= a.cylinder.lowCylHoldGap &&
      A < a.axis.objectiveFollowRatio
    )
      return ((u.axis = e.axis), u);
    if (
      A >= a.axis.objectiveFollowRatio ||
      (!r && i && o <= a.axis.nonPreciseFollowGap)
    ) {
      let M = Math.max(N, A),
        $ = U(e.axis, t.axis) ? t.axis : $t(e.axis, g, M);
      return ((u.axis = W($, u.cyl, a)), u);
    }
    if (N >= a.axis.compromisePull && o <= a.cylinder.corroboratedBlendGap) {
      let M = U(e.axis, t.axis) ? t.axis : Ke(e.axis, g);
      return ((u.axis = W(M, u.cyl, a)), u);
    }
    return ((u.axis = e.axis), u);
  }
  function Zt(e, t, n) {
    let r = k(n),
      i = Math.floor(parseFloat(e));
    if (!Number.isFinite(i) || i < r.add.ageGate) return Number.NaN;
    let s = r.add.bands.find((a) => i >= a.min && i <= a.max);
    return s ? s.add + (t ? r.add.healthBoost : 0) : null;
  }
  function _e(e, t, n, r, i) {
    return typeof n == "number" && Number.isFinite(n)
      ? n
      : typeof r == "number" && Number.isFinite(r)
        ? r
        : Zt(e, t, i);
  }
  function et(e) {
    if ([e.sph, e.cyl, e.axis].some((r) => Number.isNaN(r))) return e;
    let n = e.axis + 90;
    return (
      n > 180 && (n -= 180),
      { sph: e.sph + e.cyl, cyl: -e.cyl, axis: n }
    );
  }
  var v = Object.freeze({
    youngerAge: 40,
    meaningfulSphereGap: 0.5,
    youngerPull: 0.5,
    ordinarySphereStep: 0.5,
    highSphere: 6,
    highSphereStep: 0.25,
    highCylinder: 1.75,
    smallAxisGap: 5,
    discordantSphere: 3,
    discordantCylinder: 2,
    discordantAxis: 60,
  });
  var en = () => ({ sph: null, cyl: null, axis: null }),
    Ie = (e) => typeof e == "number" && Number.isFinite(e);
  function se(e = {}) {
    if (!Ie(e.sph)) return en();
    let t = Ie(e.cyl) ? e.cyl : 0;
    if (Math.abs(t) < 0.001)
      return { sph: e.sph, cyl: e.cyl === 0 ? 0 : null, axis: null };
    if (!Ie(e.axis) || e.axis < 0 || e.axis > 180) return null;
    let n = { sph: e.sph, cyl: t, axis: e.axis === 0 ? 180 : e.axis };
    return t > 0 ? et(n) : n;
  }
  var rt = Object.freeze({
      qualityFloor: 5,
      qualityCeiling: 8,
      unknownQuality: 0.25,
      preciseResistance: 0.2,
      calmBonus: 0.04,
      newPatientPenalty: 0.05,
      returningBonus: 0.025,
      frailtyPenalty: 0.05,
      olderPenalty: 0.05,
      basePull: 0.4,
      qualityPull: 0.5,
      largeChangeBonus: 0.2,
      smallChangeDeadband: 0.25,
      largeChangeStart: 1.25,
      largeStepRamp: 1,
      maxSphereStep: 1.5,
      highSphereStep: 0.25,
      cylinderSignalScale: 1.5,
      cylinderPreciseResistance: 2,
      repeatEnabled: !0,
      firstSphereBias: 0.25,
      firstCylinderReduction: 0.25,
      cylinderQuarterPull: 0.25,
    }),
    tn = Object.freeze(
      [
        [
          "W0_VALIDATE",
          "Validate sphere and non-zero cylinder axis before any weighting",
        ],
        [
          "W1_LARGE_DISCREPANCY",
          "Retain both current eyes and request measurement review for a large discrepancy",
        ],
        [
          "W2_SIMPLE",
          "Project to spherical equivalent when simple mode is explicitly selected",
        ],
        [
          "W3_NO_OBJECTIVE",
          "Retain a recorded current eye when objective sphere is absent",
        ],
        [
          "W4_NO_ANCHOR",
          "With no recorded prior Rx use the existing seed provisionally, not a plano anchor",
        ],
        ["W5_GOOD_VA", "Explicit good VA retains the current eye"],
        [
          "W6_LOW_CONFIDENCE",
          "Quality at or below the floor retains an existing current eye",
        ],
        [
          "W7_WEIGHTED_COMPONENTS",
          "Grade the established sphere, cylinder and axis component policy by confidence and adaptation modifiers",
        ],
        [
          "W8_SMALL_SPHERE",
          "Retain sphere for objective changes of 0.25 D or less",
        ],
        [
          "W9_LARGE_SPHERE",
          "Above 1.25 D progressively enlarge the ordinary sphere-step allowance by the excess gap",
        ],
        [
          "W10_YOUNGER_SPHERE",
          "Otherwise retain the younger half-change seed with bounded adaptation weighting",
        ],
        [
          "W11_YOUNGER_CYLINDER",
          "Retain the established cautious younger cylinder introduction seed",
        ],
        [
          "W12_HIGH_CYLINDER_AXIS",
          "Hold a small axis change when the established high cylinder is unchanged",
        ],
        [
          "WA_ADD",
          "Entered current add precedes measured add, then existing age estimate and frailty increment",
        ],
      ].map(([e, t]) => Object.freeze({ id: e, description: t })),
    ),
    nn = {
      W0_VALIDATE:
        "Non-zero cylinder requires a finite axis within 0\u2013180\xB0; plus cylinder is transposed",
      W1_LARGE_DISCREPANCY:
        "Either eye: sphere gap \u22653 D, cylinder gap \u22652 D or axis gap \u226560\xB0 with both cylinders \u22651 D",
      W2_SIMPLE: "Simple mode explicitly selected, after the discrepancy check",
      W3_NO_OBJECTIVE: "Objective sphere missing",
      W4_NO_ANCHOR: "Current sphere missing, objective sphere recorded",
      W5_GOOD_VA:
        "Current prescription present and good VA explicitly selected",
      W6_LOW_CONFIDENCE: "Current prescription present and confidence q=0",
      W7_WEIGHTED_COMPONENTS:
        "Current and objective present, q>0; signal includes bounded adaptation modifiers",
      W8_SMALL_SPHERE: "Absolute measured sphere difference \u22640.25 D",
      W9_LARGE_SPHERE:
        "Absolute measured sphere difference \u22651.25 D; cap = ordinary step + excess above 1.25 D, subject to 1.5 D maximum",
      W10_YOUNGER_SPHERE:
        "Age <40 and sphere gap \u22650.5 D, unless the large-change branch applies",
      W11_YOUNGER_CYLINDER:
        "Age <40, no current cylinder, measured cylinder magnitude \u22650.5 D and seed omits cylinder",
      W12_HIGH_CYLINDER_AXIS:
        "Current cylinder magnitude \u22651.75 D, cylinder unchanged and axis gap \u22645\xB0",
      WA_ADD:
        "Finite current add, otherwise finite measured add, otherwise existing age bands",
    },
    Hn = Object.freeze([
      ...tn.map((e) =>
        Object.freeze([
          e.id,
          nn[e.id],
          e.description,
          e.id === "WA_ADD"
            ? "Age-only addition is a provisional estimate; near tasks and working distance remain unmeasured."
            : "Provisional decision support. Coefficients and thresholds require independent clinical review.",
        ]),
      ),
      Object.freeze([
        "RETAIN_ENTERED_ADD",
        "Finite current add supplied, including zero",
        "Retain the entered current addition.",
        "An explicit zero is not missing. Age and frailty do not override an entered addition.",
      ]),
      Object.freeze([
        "MEASURED_ADD",
        "No current add and a finite objective add supplied",
        "Use the measured objective addition.",
        "Current-add precedence is retained from the established engine.",
      ]),
      Object.freeze([
        "AGE_ESTIMATE",
        "Neither current nor objective add supplied",
        "Use the existing age bands; below the age gate leave the addition blank.",
        "Age alone cannot establish working distance, near demand or the need for a near prescription.",
      ]),
      Object.freeze([
        "FRAILTY_INCREMENT",
        "A non-blank age-derived addition and the health modifier selected",
        "Apply the existing +0.25 D frailty increment.",
        "This is an authored heuristic pending independent clinical review, not an override of a supplied addition.",
      ]),
    ]),
    x = (e) => typeof e == "number" && Number.isFinite(e),
    oe = (e, t, n) => Math.max(t, Math.min(n, e)),
    D = (e) => Math.round(e * 4) / 4,
    Ce = () => ({ sph: null, cyl: null, axis: null }),
    st = (e, t) => Math.min(Math.abs(e - t), 180 - Math.abs(e - t)),
    ae = (e) =>
      Object.fromEntries(
        Object.entries(e).map(([t, n]) => [t, n === null ? NaN : n]),
      ),
    q = (e) => (e === !0 || e === 1 ? !0 : e === !1 || e === 0 ? !1 : null);
  function tt(e, t, n = rt) {
    var d, o, f, p, g, y, E;
    let r = (d = e.context) != null ? d : {},
      i =
        (o = r[`${t}Quality`]) != null
          ? o
          : e[`quality${t === "right" ? "Right" : "Left"}`],
      s,
      a;
    if (x(i) && i >= 0 && i <= 10)
      ((s = oe(
        (i - n.qualityFloor) / (n.qualityCeiling - n.qualityFloor),
        0,
        1,
      )),
        (a = "recorded quality"));
    else {
      let A = (f = r[`${t}Accurate`]) != null ? f : r.accurate;
      ((s = A === !0 ? 1 : A === !1 ? 0 : n.unknownQuality),
        (a =
          A === !0 || A === !1 ? "accuracy flag fallback" : "quality missing"));
    }
    let l = q((p = r.precise) != null ? p : e.precise),
      c = q((g = r.calm) != null ? g : e.calm),
      h = q((y = r.health) != null ? y : e.health),
      m = q((E = r.repeat) != null ? E : e.repeat),
      N = e.age === "" || e.age == null ? NaN : Number(e.age),
      u =
        (c === !0 ? n.calmBonus : 0) -
        (h === !0 ? n.frailtyPenalty : 0) -
        (x(N) && N >= 65 ? n.olderPenalty : 0) +
        (n.repeatEnabled
          ? m === !0
            ? n.returningBonus
            : m === !1
              ? -n.newPatientPenalty
              : 0
          : 0),
      b = oe(
        n.basePull +
          s * n.qualityPull -
          (l === !0 ? n.preciseResistance : 0) +
          u,
        0,
        1,
      );
    return {
      rawQuality: x(i) ? i : null,
      quality: s,
      basis: a,
      precise: l,
      calm: c,
      health: h,
      repeat: m,
      age: N,
      modifier: u,
      pull: b,
    };
  }
  function nt(e, t) {
    var n, r, i, s;
    return !x(e.sph) || !x(t.sph)
      ? !1
      : Math.abs(e.sph - t.sph) >= v.discordantSphere ||
          Math.abs(
            ((n = e.cyl) != null ? n : 0) - ((r = t.cyl) != null ? r : 0),
          ) >= v.discordantCylinder ||
          (Math.min(
            Math.abs((i = e.cyl) != null ? i : 0),
            Math.abs((s = t.cyl) != null ? s : 0),
          ) >= 1 &&
            st(e.axis, t.axis) >= v.discordantAxis);
  }
  function it(e, t, n, r, i, s, a = {}) {
    var h, m, N, u, b, d, o, f, p, g, y;
    if (!x(t.sph)) return (s.push("W3_NO_OBJECTIVE"), { ...e });
    if (!x(e.sph))
      return (
        s.push("W4_NO_ANCHOR"),
        n.precise !== !0
          ? { ...t, sph: D(t.sph), cyl: t.cyl === null ? null : D(t.cyl) }
          : re(ae(e), ae(t), !1, !0, n.quality > 0, {
              ...a,
              sphere: { objectiveBias: i.firstSphereBias, ...a.sphere },
              cylinder: {
                objectiveReduction: i.firstCylinderReduction,
                ...a.cylinder,
              },
            })
      );
    if (r.vaGood === !0) return (s.push("W5_GOOD_VA"), { ...e });
    if (n.quality <= 0) return (s.push("W6_LOW_CONFIDENCE"), { ...e });
    s.push("W7_WEIGHTED_COMPONENTS");
    let l = re(ae(e), ae(t), !1, n.precise === !0, !0, {
        ...a,
        confidence: {
          ...a.confidence,
          objectiveAccurate:
            ((m = (h = a.confidence) == null ? void 0 : h.objectiveAccurate) !=
            null
              ? m
              : i.cylinderSignalScale) *
              n.quality +
            n.modifier,
          currentPrecise:
            (u = (N = a.confidence) == null ? void 0 : N.currentPrecise) != null
              ? u
              : i.cylinderPreciseResistance,
        },
        sphere: { maxStep: n.precise === !0 ? 0.25 : 0.5, ...a.sphere },
        cylinder: { quarterPull: i.cylinderQuarterPull, ...a.cylinder },
      }),
      c = t.sph - e.sph;
    if (Math.abs(c) <= i.smallChangeDeadband)
      ((l.sph = e.sph), s.push("W8_SMALL_SPHERE"));
    else if (Math.abs(c) >= i.largeChangeStart) {
      let E = oe((n.pull + i.largeChangeBonus) * n.quality, 0, 1),
        A = n.age < 40 || n.precise !== !0 ? 0.5 : 0.25,
        X = Math.min(
          i.maxSphereStep,
          A + Math.max(0, Math.abs(c) - i.largeChangeStart) * i.largeStepRamp,
        ),
        M =
          (d = (b = a.sphere) == null ? void 0 : b.maxStep) != null
            ? d
            : Math.max(Math.abs(e.sph), Math.abs(t.sph)) >= v.highSphere
              ? i.highSphereStep
              : X,
        $ = Math.min(Math.abs(c), M, D(Math.abs(c) * E));
      ((l.sph = D(e.sph + Math.sign(c) * $)), s.push("W9_LARGE_SPHERE"));
    } else if (n.age < 40 && Math.abs(c) >= 0.5) {
      let E =
        (f = (o = a.sphere) == null ? void 0 : o.maxStep) != null
          ? f
          : Math.max(Math.abs(e.sph), Math.abs(t.sph)) >= v.highSphere
            ? i.highSphereStep
            : 0.5;
      ((l.sph = D(
        e.sph +
          Math.sign(c) *
            Math.min(
              E,
              D(Math.abs(c) * 0.5 * n.quality * oe(1 + n.modifier, 0, 1.2)),
            ),
      )),
        s.push("W10_YOUNGER_SPHERE"));
    }
    return (
      n.age < 40 &&
        e.cyl === null &&
        Math.abs((p = t.cyl) != null ? p : 0) >= 0.5 &&
        l.cyl === null &&
        ((l.cyl = -0.25),
        (l.axis = Math.round(t.axis / 5) * 5 || 180),
        s.push("W11_YOUNGER_CYLINDER")),
      Math.abs((g = e.cyl) != null ? g : 0) >= v.highCylinder &&
        Math.abs(((y = l.cyl) != null ? y : 0) - e.cyl) < 0.001 &&
        x(t.axis) &&
        st(e.axis, t.axis) <= v.smallAxisGap &&
        ((l.axis = e.axis), s.push("W12_HIGH_CYLINDER_AXIS")),
      l
    );
  }
  function le(e, t = {}) {
    var f, p, g;
    let n = { ...rt, ...t },
      r = (f = e.context) != null ? f : {},
      i = { right: ["W0_VALIDATE"], left: ["W0_VALIDATE"], add: [] },
      s = [],
      a = [
        "currentRightEye",
        "currentLeftEye",
        "objectiveRightEye",
        "objectiveLeftEye",
      ].map((y) => se(e[y]));
    if (a.some((y) => y === null))
      return {
        rightEye: Ce(),
        leftEye: Ce(),
        readingAdd: null,
        trace: i,
        review: ["Invalid non-zero cylinder axis."],
      };
    let [l, c, h, m] = a,
      N = nt(l, h) || nt(c, m);
    if (r.simple === !0) {
      let y = (E) => {
        var A;
        return x(E.sph)
          ? {
              sph: D(E.sph + ((A = E.cyl) != null ? A : 0) / 2),
              cyl: null,
              axis: null,
            }
          : Ce();
      };
      (([l, c, h, m] = [l, c, h, m].map(y)),
        i.right.push("W2_SIMPLE"),
        i.left.push("W2_SIMPLE"));
    }
    let u = { right: tt(e, "right", n), left: tt(e, "left", n) },
      b,
      d;
    N
      ? ((b = { ...l }),
        (d = { ...c }),
        i.right.push("W1_LARGE_DISCREPANCY"),
        i.left.push("W1_LARGE_DISCREPANCY"),
        s.push(
          "Large change: verify measurements before changing the current prescription.",
        ))
      : ((b = it(l, h, u.right, r, n, i.right, e.config)),
        (d = it(c, m, u.left, r, n, i.left, e.config)));
    let o = _e(
      e.age,
      q((p = r.health) != null ? p : e.health) === !0,
      e.currentAdd,
      e.objectiveAdd,
      e.config,
    );
    return (
      x(o) || (o = null),
      i.add.push(
        "WA_ADD",
        x(e.currentAdd)
          ? "RETAIN_ENTERED_ADD"
          : x(e.objectiveAdd)
            ? "MEASURED_ADD"
            : "AGE_ESTIMATE",
      ),
      !x(e.currentAdd) &&
        !x(e.objectiveAdd) &&
        o !== null &&
        q((g = r.health) != null ? g : e.health) === !0 &&
        i.add.push("FRAILTY_INCREMENT"),
      u.right.age < 18 &&
        s.push(
          "Child: confirm the refraction and clinical context before prescribing.",
        ),
      (u.right.quality < 1 || u.left.quality < 1) &&
        s.push("Unconfirmed measurement: provisional suggestion only."),
      ((!x(l.sph) && x(h.sph)) || (!x(c.sph) && x(m.sph))) &&
        s.push(
          "No current prescription recorded: provisional suggestion without an established prescription anchor.",
        ),
      {
        rightEye: b,
        leftEye: d,
        readingAdd: o,
        trace: i,
        review: s,
        confidence: u,
      }
    );
  }
  function at({
    age: e,
    context: t,
    currentRightEye: n,
    currentLeftEye: r,
    objectiveRightEye: i,
    objectiveLeftEye: s,
    currentAdd: a,
    objectiveAdd: l,
    config: c,
  }) {
    return le({
      age: e,
      context: t,
      currentRightEye: n,
      currentLeftEye: r,
      objectiveRightEye: i,
      objectiveLeftEye: s,
      currentAdd: a,
      objectiveAdd: l,
      config: c,
    });
  }
  function ot({
    age: e,
    context: t,
    currentRightEye: n,
    currentLeftEye: r,
    objectiveRightEye: i,
    objectiveLeftEye: s,
    currentAdd: a,
    objectiveAdd: l,
    config: c,
  }) {
    return le({
      age: e,
      context: t,
      currentRightEye: n,
      currentLeftEye: r,
      objectiveRightEye: i,
      objectiveLeftEye: s,
      currentAdd: a,
      objectiveAdd: l,
      config: c,
    });
  }
  var O = Number.isFinite,
    dt = (e) => (e > 0 ? "+" : "") + e.toFixed(2),
    ft = (e) => dt(e) + " D",
    lt = (e, t) => dt(e) + " to " + ft(t),
    ve = (e, t) =>
      e.sph !== t.sph ||
      (e.cyl || 0) !== (t.cyl || 0) ||
      !!(e.cyl && e.axis !== t.axis);
  function ct(e, t) {
    let n = se(e);
    return !t || !O(n.sph)
      ? n
      : {
          sph: Math.round((n.sph + (n.cyl || 0) / 2) * 4) / 4,
          cyl: null,
          axis: null,
        };
  }
  function ut(e, t) {
    let n = [];
    return (
      t.sph !== e.sph && n.push("sphere " + lt(e.sph, t.sph)),
      (t.cyl || 0) !== (e.cyl || 0) &&
        n.push(t.cyl ? "cyl " + lt(e.cyl || 0, t.cyl) : "remove cyl"),
      t.cyl &&
        t.axis !== e.axis &&
        n.push("axis " + (e.axis ? e.axis + "\xB0 to " : "") + t.axis + "\xB0"),
      n.join(", ")
    );
  }
  function rn(e) {
    return e.rawQuality !== null
      ? "Quality " + e.rawQuality + "/10."
      : e.quality === 1
        ? "Marked reliable."
        : "Reliability not confirmed.";
  }
  function sn(e, t, n, r, i) {
    let s = (h) => r.includes(h),
      a = rn(i);
    if (s("W1_LARGE_DISCREPANCY"))
      return {
        action: O(e.sph) ? "Hold current" : "No estimate",
        reason: "Both eyes held for a measurement check.",
      };
    if (s("W3_NO_OBJECTIVE"))
      return {
        action: "Current only",
        reason: "No measured sphere to compare.",
      };
    if (s("W4_NO_ANCHOR")) {
      let h = ut(t, n);
      return {
        action: "Provisional only",
        reason:
          "No current power recorded. " +
          a +
          (h
            ? " From the measurement: " + h + "."
            : " Matches the measurement."),
      };
    }
    if (s("W5_GOOD_VA"))
      return {
        action: "Keep current",
        reason: "Good vision with current glasses is marked.",
      };
    if (s("W6_LOW_CONFIDENCE"))
      return { action: "Recheck", reason: a + " Current power held." };
    let l = ut(e, n),
      c = [a];
    return (
      ve(e, t)
        ? (s("W8_SMALL_SPHERE")
            ? c.push(
                t.sph === e.sph
                  ? "Sphere unchanged."
                  : "Only 0.25 D between spheres.",
              )
            : s("W9_LARGE_SPHERE")
              ? c.push(
                  "A larger sphere gap allows a bigger step, within limits.",
                )
              : s("W10_YOUNGER_SPHERE")
                ? c.push(
                    "Under 40: start halfway towards the measured sphere, then limit the step.",
                  )
                : c.push(
                    n.sph === e.sph
                      ? "The weighted sphere change rounds to zero."
                      : "A partial sphere change, rounded to 0.25 D.",
                  ),
          s("W11_YOUNGER_CYLINDER") &&
            c.push("A small first cylinder is included."),
          s("W12_HIGH_CYLINDER_AXIS") &&
            c.push(
              "High cylinder: keep the established axis for a small difference.",
            ),
          l &&
            e.sph === n.sph &&
            (s("W9_LARGE_SPHERE") || s("W10_YOUNGER_SPHERE")) &&
            c.push("Sphere retained."),
          l &&
            e.cyl &&
            n.cyl === e.cyl &&
            n.axis === e.axis &&
            c.push("Cylinder and axis retained."),
          !l &&
            !s("W12_HIGH_CYLINDER_AXIS") &&
            (e.cyl || t.cyl) &&
            c.push("No cylinder or axis change after weighting and rounding."))
        : c.push("Current and measured powers agree."),
      { action: l ? "Trial: " + l : "Keep current", reason: c.join(" ") }
    );
  }
  function an(e, t) {
    let n = t.readingAdd,
      r = t.trace.add;
    if (r.includes("RETAIN_ENTERED_ADD")) {
      let i = O(e.objectiveAdd) && e.objectiveAdd !== n;
      return {
        label: "Near",
        action: i ? "Check difference" : "Keep current",
        reason:
          "Current add retained" +
          (n === 0 ? " (explicit zero)" : "") +
          "." +
          (i
            ? " Measured add " +
              ft(e.objectiveAdd) +
              " differs. Check at the usual working distance."
            : ""),
      };
    }
    return r.includes("MEASURED_ADD")
      ? {
          label: "Near",
          action: "Measured add",
          reason:
            "No current add entered. Check this value at the usual working distance.",
        }
      : O(n)
        ? {
            label: "Near",
            action: "Age estimate only",
            reason:
              "Neither add was entered." +
              (r.includes("FRAILTY_INCREMENT")
                ? " Frail adds 0.25 D in this model."
                : "") +
              " Check near tasks and working distance.",
          }
        : null;
  }
  function on(e, t) {
    let n = [];
    for (let [r, i] of [
      ["precise", "Exacting"],
      ["health", "Frail"],
      ["calm", "Relaxed"],
      ["repeat", "Returning patient"],
    ]) {
      let s = e.context[r];
      if (s !== !0 && !(r === "repeat" && s === !1)) continue;
      let a = ot({ ...e, context: { ...e.context, [r]: null } }),
        l = [];
      (ve(t.rightEye, a.rightEye) && l.push("RE"),
        ve(t.leftEye, a.leftEye) && l.push("LE"),
        t.readingAdd !== a.readingAdd && l.push("near"),
        l.length &&
          n.push(
            i +
              (r === "repeat" ? (s ? " (yes)" : " (no)") : "") +
              " affects " +
              (l.length === 3 ? "both eyes and near" : l.join(" and ")) +
              ".",
          ));
    }
    return n;
  }
  function ht(e, t) {
    let n = [],
      r = [];
    if (!t.confidence) return { rows: n, warnings: t.review, notes: [] };
    let i = e.context.simple,
      s = t.trace.right.includes("W1_LARGE_DISCREPANCY"),
      a = !1,
      l = !1,
      c = !1;
    for (let [N, u, b] of [
      ["Right", "right", "RE"],
      ["Left", "left", "LE"],
    ]) {
      let d = e["current" + N + "Eye"],
        o = e["objective" + N + "Eye"],
        f = ct(d, i),
        p = ct(o, i);
      if (!O(f.sph) && !O(p.sph)) continue;
      (l || (l = !!((d != null && d.cyl) || (o != null && o.cyl))),
        c ||
          (c =
            (d == null ? void 0 : d.cyl) > 0 ||
            (o == null ? void 0 : o.cyl) > 0));
      let g = t.confidence[u];
      (O(p.sph) && g.quality < 1 && (a = !0),
        n.push({ label: b, ...sn(f, p, t[u + "Eye"], t.trace[u], g) }));
    }
    let h = an(e, t);
    if ((h && n.push(h), !n.length)) return { rows: n, warnings: r, notes: [] };
    (s
      ? r.push("Large difference: recheck both eyes before any change.")
      : a && r.push("Confirm the measurement before relying on this estimate."),
      t.confidence.right.age < 18 &&
        r.push("Child: confirm refraction and clinical context."));
    let m = on(e, t);
    return (
      i && l
        ? m.unshift(
            "Rounded spherical equivalents. The full measurements still count for the large difference check.",
          )
        : c && r.push("Changes shown in minus cylinder notation."),
      n.some((N) => N.action.startsWith("Trial:")) &&
        m.push("Compare vision and comfort with the current glasses."),
      { rows: n, warnings: r, notes: m }
    );
  }
  var pt = ["current", "objective"],
    mt = ["re", "le"];
  function ln(e, t) {
    let { rows: n, warnings: r, notes: i } = ht(e, t),
      s = document.getElementById("prescribing-review"),
      a = document.getElementById("prescribing-rules"),
      l = document.getElementById("prescribing-rule-list");
    ((s.hidden = !n.length && !r.length),
      (a.hidden = !n.length),
      s.replaceChildren(),
      l.replaceChildren());
    function c(h, m, N, u) {
      let b = document.createElement("p");
      if ((u && (b.className = u), m)) {
        let d = document.createElement("strong");
        ((d.textContent = m), b.append(d, " "));
      }
      (b.append(N), h.append(b));
    }
    for (let h of r) c(s, "", h, "estimate-warning");
    for (let { label: h, action: m, reason: N } of n)
      (c(s, h, m), c(l, h + ":", N));
    for (let h of i) c(l, "", h);
  }
  function cn(e = document) {
    return JSON.stringify(
      [...e.querySelectorAll("main input:not([readonly]), main select")].map(
        (t) => {
          var n, r, i;
          return [
            t.id,
            t.value,
            !!((n = t.validity) != null && n.badInput),
            !!t.checked,
            (i =
              (r = t.closest(".spinner-container")) == null
                ? void 0
                : r.dataset.sign) != null
              ? i
              : "",
          ];
        },
      ),
    );
  }
  function un(e = document) {
    let t = (i) => {
        var s;
        return !!((s = e.getElementById(i)) != null && s.checked);
      },
      n = (i) => {
        var a;
        let s = (a = e.getElementById(i)) == null ? void 0 : a.value;
        return s === "1" ? !0 : s === "0" ? !1 : null;
      },
      r = (i) => {
        var l;
        let s = (l = e.getElementById(i)) == null ? void 0 : l.value;
        if (s === "" || s === void 0 || s === null) return null;
        let a = Number(s);
        return Number.isInteger(a) && a >= 0 && a <= 10 ? a : null;
      };
    return {
      simple: !t("toggle-simple"),
      vaGood: t("toggle-va-good"),
      precise: t("toggle-precise"),
      accurate: t("toggle-accurate"),
      health: t("toggle-health"),
      repeat: n("context-repeat"),
      calm: n("context-calm"),
      rightQuality: r("quality-right"),
      leftQuality: r("quality-left"),
    };
  }
  function yt() {
    let e = new Map(),
      t = null;
    function n() {
      (r(), i(), m());
    }
    function r() {
      document.querySelectorAll("input, select").forEach((d) => {
        (d.tagName !== "SELECT" &&
          d.id !== "toggle-simple" &&
          d.addEventListener("input", m),
          d.addEventListener("change", m));
      });
    }
    function i() {
      let d = document.getElementById("transpose-btn");
      d &&
        d.addEventListener("click", () => {
          s();
        });
    }
    function s() {
      ne().length ||
        (pt.forEach((d) => {
          mt.forEach((o) => {
            a(d, o);
          });
        }),
        m());
    }
    function a(d, o) {
      let f = c(d, o);
      if ([f.sph, f.cyl, f.axis].some((g) => Number.isNaN(g))) return;
      let p = Xe(f);
      l(d, o, p);
    }
    function l(d, o, f) {
      (ee(`${d}-${o}-sph`, f.sph, { dispatch: !1 }),
        ee(`${d}-${o}-cyl`, f.cyl, { dispatch: !1 }),
        Qe(`${d}-${o}-axis`, f.axis, { dispatch: !1 }));
    }
    function c(d, o) {
      return {
        sph: j(`${d}-${o}-sph`),
        cyl: j(`${d}-${o}-cyl`),
        axis: ze(`${d}-${o}-axis`),
      };
    }
    function h() {
      for (let o of document.querySelectorAll(
        ".results-section input[readonly]",
      ))
        (F(o.id, null), o.classList.remove("orange-bg"));
      let d = document.getElementById("prescribing-review");
      ((d.hidden = !0),
        (d.textContent = ""),
        (document.getElementById("prescribing-rules").hidden = !0),
        document.getElementById("prescribing-rule-list").replaceChildren());
    }
    function m() {
      var Ge, Be, We;
      let d = cn();
      if (d === t) return;
      t = d;
      let o = un(),
        f = ne(),
        p = document.getElementById("entry-issue");
      ((p.textContent = f.map((K) => K.message).join(" ")),
        (p.hidden = !f.length),
        (document.getElementById("transpose-btn").disabled =
          o.simple || f.length > 0));
      let g = document.getElementById("measurement-quality-state");
      if (
        (g &&
          (g.textContent =
            o.rightQuality === null && o.leftQuality === null
              ? ""
              : `RE ${(Ge = o.rightQuality) != null ? Ge : "switch"} \xB7 LE ${(Be = o.leftQuality) != null ? Be : "switch"}`),
        f.length)
      ) {
        h();
        return;
      }
      let y = (K, Ve) => {
          let de = c(K, Ve);
          if (!o.simple) return de;
          let fe = e.get(K + "-" + Ve);
          return fe && fe.projected === de.sph
            ? fe.rx
            : { sph: de.sph, cyl: NaN, axis: NaN };
        },
        E = y("current", "re"),
        A = y("current", "le"),
        X = y("objective", "re"),
        M = y("objective", "le"),
        Oe = {
          age:
            (We = document.getElementById("age")) == null ? void 0 : We.value,
          context: o,
          currentRightEye: E,
          currentLeftEye: A,
          objectiveRightEye: X,
          objectiveLeftEye: M,
          currentAdd: j("current-le-add"),
          objectiveAdd: j("objective-le-add"),
        },
        _ = at(Oe);
      (F("output-re-sph", _.rightEye.sph),
        F("output-re-cyl", _.rightEye.cyl),
        F("output-le-sph", _.leftEye.sph),
        F("output-le-cyl", _.leftEye.cyl),
        F("output-le-add", _.readingAdd),
        N("output-re-axis", _.rightEye.axis),
        N("output-le-axis", _.leftEye.axis),
        u(_.rightEye.sph, _.leftEye.sph, o.precise),
        ln(Oe, _));
    }
    function N(d, o) {
      let f = document.getElementById(d);
      f &&
        ((f.value = o === null || Number.isNaN(o) ? "" : String(Math.round(o))),
        S(f));
    }
    function u(d, o, f) {
      let p = document.querySelectorAll(".results-section input[readonly]"),
        g = !f && Se(d) && Se(o);
      p.forEach((y) => {
        y.classList.toggle("orange-bg", g);
      });
    }
    function b(d) {
      let o = ne(document, !d);
      return o.length
        ? (o[0].input.focus(), !1)
        : (pt.forEach((f) => {
            mt.forEach((p) => {
              let g = `${f}-${p}`,
                y = c(f, p);
              if (d) {
                if (e.has(g)) {
                  let E = e.get(g),
                    A = Object.is(y.sph, E.projected) || y.sph === E.projected;
                  (l(f, p, A ? E.rx : { sph: y.sph, cyl: NaN, axis: NaN }),
                    e.delete(g));
                }
              } else {
                let E = Number.isFinite(y.sph)
                  ? Math.round(
                      (y.sph + (Number.isFinite(y.cyl) ? y.cyl / 2 : 0)) * 4,
                    ) / 4
                  : NaN;
                (e.set(g, { rx: y, projected: E }),
                  ee(`${g}-sph`, E, { dispatch: !1 }));
              }
            });
          }),
          !0);
    }
    return { init: n, recalcPrescription: m, changeEntryMode: b };
  }
  function gt() {
    let e = document.getElementById("info-icon"),
      t = document.getElementById("info-popup"),
      n = document.getElementById("close-popup"),
      r = document.getElementById("burger-icon"),
      i = document.getElementById("sideMenu"),
      s = document.getElementById("sidebar-backdrop"),
      a = document.querySelectorAll(".mcq-level-button"),
      l =
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      c = null,
      h = null;
    function m(o, f) {
      window.requestAnimationFrame(() => {
        var p;
        (p = f || (o == null ? void 0 : o.querySelector(l))) == null ||
          p.focus();
      });
    }
    function N(o) {
      o != null &&
        o.isConnected &&
        window.requestAnimationFrame(() => o.focus());
    }
    function u(o, f) {
      if (o.key !== "Tab" || !f) return;
      let p = [...f.querySelectorAll(l)].filter((E) => E.offsetParent !== null);
      if (!p.length) return;
      let g = p[0],
        y = p[p.length - 1];
      o.shiftKey && document.activeElement === g
        ? (o.preventDefault(), y.focus())
        : !o.shiftKey &&
          document.activeElement === y &&
          (o.preventDefault(), g.focus());
    }
    function b(o) {
      t &&
        (t.classList.toggle("active", o),
        t.setAttribute("aria-hidden", String(!o)),
        e && e.setAttribute("aria-expanded", String(o)),
        o
          ? ((c = document.activeElement), m(t, n))
          : c && t.contains(document.activeElement) && (N(c), (c = null)));
    }
    function d(o) {
      if (!i || !s || !r) return;
      let f = i.contains(document.activeElement);
      (i.classList.toggle("open", o),
        i.setAttribute("aria-hidden", String(!o)),
        (i.inert = !o),
        s.classList.toggle("open", o),
        r.setAttribute("aria-expanded", String(o)),
        document.body.classList.toggle("menu-open", o),
        o
          ? ((h = document.activeElement), m(i))
          : h && f && (N(h), (h = null)));
    }
    (e == null ||
      e.addEventListener("click", (o) => {
        (o.stopPropagation(),
          d(!1),
          b(!(t != null && t.classList.contains("active"))));
      }),
      n == null ||
        n.addEventListener("click", (o) => {
          (o.stopPropagation(), b(!1));
        }),
      t == null ||
        t.addEventListener("click", (o) => {
          o.stopPropagation();
        }),
      r == null ||
        r.addEventListener("click", (o) => {
          (o.stopPropagation(),
            b(!1),
            d(!(i != null && i.classList.contains("open"))));
        }),
      i == null ||
        i.addEventListener("click", (o) => {
          o.stopPropagation();
        }),
      s == null ||
        s.addEventListener("click", () => {
          d(!1);
        }),
      a.forEach((o) => {
        o.addEventListener("click", () => {
          d(!1);
        });
      }),
      document.addEventListener("click", () => {
        b(!1);
      }),
      document.addEventListener("keydown", (o) => {
        (t != null && t.classList.contains("active")
          ? u(o, t)
          : i != null && i.classList.contains("open") && u(o, i),
          o.key === "Escape" && (b(!1), d(!1)));
      }),
      d(!1),
      b(!1));
  }
  function Nt(e) {
    let t = e.parentElement;
    if (t != null && t.classList.contains("spinner-container")) return t;
    let n = document.createElement("div");
    return (
      n.classList.add("spinner-container"),
      e.parentNode.insertBefore(n, e),
      n.appendChild(e),
      n
    );
  }
  function bt(e) {
    let t = e.querySelector(".spinner-buttons");
    if (!t) {
      ((t = document.createElement("div")), t.classList.add("spinner-buttons"));
      let n = document.createElement("button");
      ((n.type = "button"),
        n.classList.add("spinner-btn", "spinner-up"),
        (n.textContent = "+"));
      let r = document.createElement("button");
      ((r.type = "button"),
        r.classList.add("spinner-btn", "spinner-down"),
        (r.textContent = "-"));
      let i = document.createElement("button");
      ((i.type = "button"),
        (i.className = "spinner-btn spinner-clear"),
        (i.textContent = "\xD7"));
      let s = e.querySelector("input"),
        a = s.getAttribute("aria-label");
      if (/-(sph|cyl)$/.test(s.id)) {
        let l = document.createElement("button");
        ((l.type = "button"),
          (l.className = "spinner-btn spinner-sign"),
          (l.textContent = "\xB1"),
          (l.tabIndex = -1),
          (l.title = "Change sign of " + a),
          l.setAttribute("aria-label", l.title),
          t.append(l));
      }
      for (let [l, c] of [
        [r, "Decrease"],
        [n, "Increase"],
        [i, "Clear"],
      ])
        (l.setAttribute("aria-label", c + " " + a),
          (l.title = c + " " + a),
          (l.tabIndex = -1));
      (t.append(r, n, i), e.appendChild(t));
    }
    return {
      container: t,
      signButton: t.querySelector(".spinner-sign"),
      clearButton: t.querySelector(".spinner-clear"),
      upButton: t.querySelector(".spinner-up"),
      downButton: t.querySelector(".spinner-down"),
    };
  }
  function Et(e) {
    let t = null;
    return function () {
      (document.querySelectorAll(".spinner-buttons").forEach((i) => {
        i !== e && (i.style.display = "none");
      }),
        (e.style.display = "flex"),
        (e.style.left = "0"));
      let r = e.getBoundingClientRect();
      ((e.style.left = Math.min(0, window.innerWidth - r.right - 10) + "px"),
        t && window.clearTimeout(t),
        (t = window.setTimeout(() => {
          e.style.display = "none";
        }, 3200)));
    };
  }
  function xt(e, t, n) {
    (e.addEventListener("focusin", n),
      e.addEventListener("mousedown", n),
      e.addEventListener("touchstart", n),
      document.addEventListener(
        "pointerdown",
        (r) => {
          e.contains(r.target) || (t.style.display = "none");
        },
        !0,
      ),
      t.addEventListener("mousedown", (r) => r.preventDefault()),
      e.addEventListener("focusout", (r) => {
        e.contains(r.relatedTarget) || (t.style.display = "none");
      }));
  }
  var At = ".field-sign";
  function St(e) {
    return typeof HTMLElement != "undefined" && e instanceof HTMLElement;
  }
  function Mt(e, t) {
    t && e.dispatchEvent(new Event("change"));
  }
  function ce(e) {
    return typeof e == "string" ? document.getElementById(e) : St(e) ? e : null;
  }
  function Le(e) {
    var n;
    if (St(e) && e.classList.contains("spinner-container")) return e;
    let t = ce(e);
    return (n = t == null ? void 0 : t.closest(".spinner-container")) != null
      ? n
      : null;
  }
  function _t(e) {
    return e === C || e === B ? e : "";
  }
  function we(e) {
    let t = Le(e);
    if (!t) return null;
    let n = t.querySelector(At);
    return (
      n ||
      ((n = document.createElement("span")),
      n.classList.add("field-sign"),
      n.setAttribute("aria-hidden", "true"),
      t.insertBefore(n, t.firstChild),
      n)
    );
  }
  function fn(e) {
    let t = Le(e);
    return _t((t == null ? void 0 : t.dataset.sign) || "");
  }
  function z(e, t) {
    let n = Le(e);
    if (!n) return;
    let r = _t(t),
      i = n.querySelector(At);
    (r
      ? ((n.dataset.sign = r), (i = i != null ? i : we(n)))
      : delete n.dataset.sign,
      i && (i.textContent = r));
  }
  function Q(e, t, n = {}) {
    let { unsigned: r = !1 } = n;
    if (r || t === null || Number.isNaN(t) || t === 0) {
      z(e, "");
      return;
    }
    z(e, t > 0 ? B : C);
  }
  function Fe(e, t = {}) {
    let { unsigned: n = !1 } = t,
      r = ce(e);
    if (!r || !r.value.trim()) return Number.NaN;
    let i = parseFloat(r.value);
    return Number.isNaN(i) || n ? i : i * (fn(r) === C ? -1 : 1);
  }
  function hn(e, t = {}) {
    let { dispatch: n = !0, unsigned: r = !1 } = t,
      i = ce(e);
    i && ((i.value = ""), Q(i, 0, { unsigned: r }), S(i), Mt(i, n));
  }
  function Pe(e, t, n = {}) {
    let { dispatch: r = !0, step: i, unsigned: s = !1, formatMagnitude: a } = n,
      l = ce(e);
    if (!l) return;
    if (t === null || Number.isNaN(t)) {
      hn(l, { dispatch: r, unsigned: s });
      return;
    }
    let c = typeof a == "function" ? a : (h) => J(h, i != null ? i : L(l));
    ((l.value = c(Math.abs(t))), Q(l, t, { unsigned: s }), S(l), Mt(l, r));
  }
  function Te(e, t) {
    let n = parseFloat(e.value) || 0;
    if (t.isAxis || t.isAge) return n;
    let r = Fe(e);
    return Number.isNaN(r) ? n : r;
  }
  function De(e, t, n, r = {}) {
    if (document.activeElement === e && (t.isSphere || t.isCylinder)) {
      (z(e, ""),
        (e.value = String(n)),
        r.dispatch !== !1 && e.dispatchEvent(new Event("change")));
      return;
    }
    Pe(e, n, { ...r, step: t.step, unsigned: t.isAxis || t.isAge });
  }
  function vt(e, t) {
    let n = parseFloat(e.value) || 0;
    return n ? ((n - 1 + t + 180) % 180) + 1 : t < 0 ? 180 : 1;
  }
  function Lt(e, t) {
    let n = parseFloat(e.value) || 0;
    return Math.max(1, Math.min(130, n + t));
  }
  function wt(e, t, n, r) {
    var s;
    function i(a, l = !1) {
      let c;
      (t.isAge
        ? (c = Lt(e, a * (l ? 5 : 1)))
        : t.isAxis
          ? (c = vt(e, a * (l ? 5 : 1)))
          : ((c = Te(e, t) + a * t.step), t.isAdd && (c = Math.max(0, c))),
        De(e, t, c, { dispatch: !0 }),
        r());
    }
    for (let [a, l] of [
      [n.upButton, 1],
      [n.downButton, -1],
    ])
      Nn(a, (c) => i(l, c));
    ((s = n.signButton) == null ||
      s.addEventListener("click", () => {
        !e.value || !e.validity.valid || (De(e, t, -Te(e, t)), r());
      }),
      n.clearButton.addEventListener("click", () => {
        (Ae(e), e.focus({ preventScroll: !0 }), r());
      }),
      e.addEventListener("keydown", (a) => {
        a.key === "ArrowUp" || a.key === "ArrowDown"
          ? (a.preventDefault(), i(a.key === "ArrowUp" ? 1 : -1))
          : (a.key === "Enter" || a.key === "Escape") && e.blur();
      }));
  }
  function Nn(e, t) {
    let n,
      r = () => window.clearTimeout(n),
      i = () => {
        (t(!0), (n = window.setTimeout(i, 100)));
      };
    e.addEventListener("pointerdown", (s) => {
      !s.isPrimary ||
        s.button !== 0 ||
        (s.preventDefault(),
        r(),
        e.setPointerCapture(s.pointerId),
        t(!1),
        (n = window.setTimeout(i, 500)));
    });
    for (let s of ["pointerup", "pointercancel", "lostpointercapture"])
      e.addEventListener(s, r);
    (window.addEventListener("blur", r),
      document.addEventListener("visibilitychange", r),
      e.addEventListener("click", (s) => {
        s.detail === 0 && t(!1);
      }));
  }
  function Ft(e) {
    return ((e == null ? void 0 : e.placeholder) || "").trim().toLowerCase();
  }
  function bn(e) {
    return ((e == null ? void 0 : e.id) || "").trim().toLowerCase();
  }
  function Pt(e) {
    let t = Ft(e),
      n = bn(e);
    return t === "axis" || n.includes("axis");
  }
  function Tt(e) {
    return Ft(e) === "cyl";
  }
  function Ot(e) {
    let t = document.getElementById("toggle-simple");
    t &&
      ((t.checked = !1),
      Dt(t.checked),
      t.addEventListener("change", () => {
        if (e && !e(t.checked)) {
          t.checked = !t.checked;
          return;
        }
        Dt(t.checked);
      }));
  }
  function Dt(e) {
    document.body.classList.toggle("advanced-mode", e);
    let t = document.getElementById("transpose-btn");
    (t && (t.disabled = !e),
      document.querySelectorAll('input[type="number"]').forEach((n) => {
        if (!Pt(n) && !Tt(n)) return;
        let r = n.closest(".spinner-container");
        r && (r.style.display = e ? "inline-flex" : "none");
      }));
  }
  function Gt(e) {
    return {
      step: L(e),
      isAxis: me(e),
      isAge: ye(e),
      isAdd: ge(e),
      isCylinder: Ne(e),
      isSphere: be(e),
    };
  }
  function Bt(e, t, n) {
    Q(e, n, { unsigned: t.isAxis || t.isAge });
  }
  function Wt(e, t) {
    let n = t.isSphere || t.isCylinder;
    function r() {
      if (!n || !e.value) return;
      let i = H(e);
      (w(e, ""), (e.value = String(i)));
    }
    (e.addEventListener("focus", r),
      e.addEventListener("beforeinput", () => {
        e.parentElement.dataset.sign && r();
      }),
      e.addEventListener("input", (i) => {
        i.isTrusted && w(e, "");
      }),
      e.addEventListener("blur", () => {
        e.value !== "" && e.validity.valid
          ? Y(e, H(e), { step: t.step, unsigned: t.isAge || t.isAxis })
          : (e.value || w(e, ""), S(e), e.dispatchEvent(new Event("change")));
      }));
  }
  function Vt(e = {}) {
    let { onModeChange: t } = e,
      n = document.querySelectorAll('input[type="number"]:not([readonly])'),
      r = document.querySelectorAll('input[type="number"]');
    (n.forEach((i) => {
      En(i);
    }),
      r.forEach((i) => {
        ke(i);
      }),
      Ot(t));
  }
  function En(e) {
    let t = Gt(e),
      n = Nt(e),
      r = bt(n),
      i = Et(r.container);
    (!t.isAxis && !t.isAge && we(e),
      (e.inputMode = t.isAge || t.isAxis ? "numeric" : "decimal"),
      Bt(e, t, 0),
      wt(e, t, r, i),
      Wt(e, t),
      xt(n, r.container, i));
  }
  function qt({
    reload: e = () => window.location.reload(),
    timeoutMs: t = 5e3,
  } = {}) {
    let n = document.getElementById("new-case-button"),
      r = document.getElementById("new-case-status");
    if (!n || !r) return null;
    let i = null;
    function s() {
      (window.clearTimeout(i),
        (n.dataset.armed = "false"),
        (n.textContent = "New case"),
        (r.textContent = ""));
    }
    return (
      n.addEventListener("click", () => {
        if (n.dataset.armed === "true") {
          (window.clearTimeout(i), e());
          return;
        }
        ((n.dataset.armed = "true"),
          (n.textContent = "Clear case?"),
          (r.textContent =
            "Press again to clear all entered prescription values and context."),
          (i = window.setTimeout(s, t)));
      }),
      document.addEventListener(
        "click",
        (a) => {
          i && !n.contains(a.target) && s();
        },
        !0,
      ),
      document.addEventListener("keydown", (a) => {
        a.key === "Escape" && s();
      }),
      document.addEventListener("visibilitychange", s),
      window.addEventListener("pagehide", s),
      { disarm: s }
    );
  }
  function kt() {
    !("serviceWorker" in navigator) ||
      !/^https?:$/.test(window.location.protocol) ||
      window.addEventListener(
        "load",
        () =>
          navigator.serviceWorker
            .register("./service-worker.js")
            .catch(() => {}),
        { once: !0 },
      );
  }
  function xn() {
    let e = yt();
    (Vt({ onModeChange: e.changeEntryMode }), e.init(), gt(), qt(), kt());
  }
  document.addEventListener("DOMContentLoaded", xn);
})();
