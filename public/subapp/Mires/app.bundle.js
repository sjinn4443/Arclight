"use strict";
(() => {
  function Xe({
    step: u,
    intervalMs: l = 100,
    requestFrame: c = (m) => window.requestAnimationFrame(m),
    cancelFrame: p = (m) => window.cancelAnimationFrame(m),
    isPaused: h = () => document.hidden,
  }) {
    let m = null,
      y = null,
      g = !1;
    function M(v) {
      g &&
        (h()
          ? (y = null)
          : y === null
            ? (y = v)
            : v - y >= l && (u(l), (y = v - ((v - y) % l))),
        (m = c(M)));
    }
    return {
      start() {
        g || ((g = !0), (y = null), (m = c(M)));
      },
      stop() {
        ((g = !1), (y = null), m !== null && p(m), (m = null));
      },
      resetClock() {
        y = null;
      },
      isRunning() {
        return g;
      },
    };
  }
  var vt = Object.freeze({ correctToleranceMmHg: 2, closeToleranceMmHg: 3 }),
    Ce = Object.freeze([
      { id: "very_below_20", label: "<16", min: 10, max: 15 },
      { id: "just_below_20", label: "16-19", min: 16, max: 19 },
      { id: "exactly_20", label: "20", min: 20, max: 20 },
      { id: "range_21_24", label: "21-24", min: 21, max: 24 },
      { id: "exactly_25", label: "25", min: 25, max: 25 },
      { id: "range_26_29", label: "26-29", min: 26, max: 29 },
      { id: "exactly_30", label: "30", min: 30, max: 30 },
      { id: "above_30_bit", label: "31-34", min: 31, max: 34 },
      { id: "well_above", label: "35+", min: 35, max: 50 },
    ]);
  function Ae(u, l, c) {
    let p = Math.max(1, Math.floor(c)),
      h = l - u + 1,
      m = Math.floor(h / p),
      y = h % p,
      g = u,
      M = [];
    for (let v = 0; v < p; v += 1) {
      let O = m + (y > 0 ? 1 : 0),
        B = g,
        j = g + O - 1;
      (M.push({ min: B, max: j }), (g = j + 1), y > 0 && (y -= 1));
    }
    return M;
  }
  function Me(u, l = Math.random) {
    let c = Math.min(...u),
      p = [];
    return (
      u.forEach((h, m) => {
        h === c && p.push(m);
      }),
      p[Math.floor(l() * p.length)]
    );
  }
  function Fe(u, l, c = Math.random) {
    let p = u.max - u.min + 1,
      h = u.min + Math.floor(c() * p);
    if (p <= 1) return h;
    for (let m = 0; m < 4 && h === l; m += 1) h = u.min + Math.floor(c() * p);
    return h;
  }
  function Je(u, l = Ce) {
    var c;
    return (c = l.find((p) => u >= p.min && u <= p.max)) != null
      ? c
      : l[l.length - 1];
  }
  function bt(u, l = Ce) {
    var c;
    return (c = l.find((p) => p.id === u)) != null ? c : null;
  }
  function It(u, l, c = Ce) {
    let p = bt(l, c);
    return p ? (u < p.min ? p.min - u : u > p.max ? u - p.max : 0) : null;
  }
  function Ze(u, l, c = vt, p = Ce) {
    let h = It(u, l, p);
    return {
      errorMmHg: h,
      isCorrect: typeof h == "number" && h <= c.correctToleranceMmHg,
      isClose: typeof h == "number" && h === c.closeToleranceMmHg,
    };
  }
  function et({
    isCentered: u,
    isInnerEdgeTouching: l,
    hasUserAdjusted: c,
    lockMs: p,
    requiredLockMs: h,
    lockDecayFactor: m,
    centerError: y,
    centerTolerancePx: g,
    centerToleranceHoldMultiplier: M,
    edgeError: v,
    innerEdgeTolerancePx: O,
    innerEdgeHoldMultiplier: B,
    dtMs: j,
  }) {
    let W = g * M,
      k = O * B,
      w = u ? y <= W : y <= g,
      E = l ? v <= k : v <= O,
      P = w && E,
      S = p,
      $ = !1;
    if (!c) S = 0;
    else if (P) ((S += j), S >= h && ((S = h), ($ = !0)));
    else {
      let F = y <= W * 1.25 && v <= k * 1.25;
      S = S > 0 && F ? Math.max(0, S - j * m) : 0;
    }
    return { isCentered: w, isInnerEdgeTouching: E, isRevealed: $, lockMs: S };
  }
  function tt() {
    let u = document.getElementById("mires"),
      l = document.getElementById("blueCircle"),
      c = document.getElementById("toggleButton"),
      p = document.querySelector(".semi-circle.top"),
      h = document.querySelector(".semi-circle.bottom"),
      m = document.getElementById("jitterSlider"),
      y = document.getElementById("jitterValue"),
      g = document.getElementById("suddenSlider"),
      M = document.getElementById("suddenValue"),
      v = document.getElementById("driftSlider"),
      O = document.getElementById("driftValue"),
      B = document.getElementById("thicknessSlider"),
      j = document.getElementById("thicknessValue"),
      W = document.getElementById("separationControlRow"),
      k = document.getElementById("separationSlider"),
      w = document.getElementById("zoomSlider"),
      E = document.getElementById("resetControlsButton"),
      P = document.getElementById("appBar"),
      S = document.getElementById("gameArea"),
      $ = document.getElementById("controlDock"),
      F = document.getElementById("advancedControls"),
      D = document.getElementById("advancedMotionButton"),
      s = document.getElementById("newtonPanelToggle"),
      K = document.getElementById("newtonPanelClose"),
      b = document.getElementById("newtonPanel"),
      H = document.getElementById("newtonStatus"),
      ne = document.getElementById("newtonResult"),
      X = Array.from(document.querySelectorAll("[data-newton-point]")),
      Q = Array.from(document.querySelectorAll("[data-newton-guess]")),
      he = document.getElementById("newtonNewCaseButton"),
      ie = document.getElementById("newtonSubmitButton"),
      R = document.getElementById("casePanelToggle"),
      J = document.getElementById("casePanelClose"),
      I = document.getElementById("casePanel"),
      N = document.getElementById("iopValue"),
      Z = document.getElementById("caseStatus"),
      ee = document.getElementById("centerStatus"),
      V = document.getElementById("edgeStatus"),
      ge = document.getElementById("caseTierGroup"),
      xe = document.getElementById("caseRangeHint"),
      de = Array.from(document.querySelectorAll("[data-case-tier]")),
      ye = document.getElementById("newCaseButton");
    if (
      !u ||
      !l ||
      !c ||
      !p ||
      !h ||
      !m ||
      !y ||
      !g ||
      !M ||
      !v ||
      !O ||
      !B ||
      !j ||
      !S ||
      !k ||
      !w ||
      !E
    )
      return;
    let f = Object.freeze({
        positionTop: 0,
        positionLeft: 0,
        separation: parseFloat(k.value),
        minSeparation: parseFloat(k.min),
        maxSeparation: parseFloat(k.max),
        isBlueLightOn: !0,
        scale: parseFloat(w.value),
        jitterFactor: parseFloat(m.value),
        suddenFactor: parseFloat(g.value),
        driftFactor: parseFloat(v.value),
        thickness: parseFloat(B.value),
      }),
      e = {
        miresPosition: { top: f.positionTop, left: f.positionLeft },
        separation: f.separation,
        minSeparation: f.minSeparation,
        maxSeparation: f.maxSeparation,
        isBlueLightOn: f.isBlueLightOn,
        scale: f.scale,
        jitterFactor: f.jitterFactor,
        suddenFactor: f.suddenFactor,
        driftFactor: f.driftFactor,
      },
      i = Object.freeze({ VARIABLE: "variable", NEWTON: "newton" }),
      r = i.VARIABLE,
      o = {
        activeTier: "primary",
        targetIop: 20,
        isRevealed: !1,
        isCentered: !1,
        isInnerEdgeTouching: !1,
        hasUserAdjusted: !1,
        pendingRevealFlash: !1,
        lockMs: 0,
        requiredLockMs: 700,
        centerToleranceRatio: 0.15,
        centerToleranceHoldMultiplier: 1.35,
        innerEdgeTolerancePx: 3.2,
        innerEdgeHoldMultiplier: 1.35,
        pxPerMmHg: 1.15,
        mireDiameterPx: 100,
        lockDecayFactor: 0.45,
      },
      a = {
        minIop: 10,
        maxIop: 50,
        targetIop: 23,
        selectedPoint: 20,
        selectedGuess: null,
        isRevealed: !1,
        lastErrorMmHg: null,
        lastIsCorrect: null,
        lastIsClose: null,
        pxPerMmHg: 2.05,
      },
      T = Object.freeze({
        primary: { label: "Primary", minIop: 10, maxIop: 30 },
        intermediate: { label: "Intermediate", minIop: 8, maxIop: 40 },
        advanced: { label: "Advanced", minIop: 8, maxIop: 60 },
      }),
      x = {
        caseUsageByTier: {
          primary: [0, 0, 0],
          intermediate: [0, 0, 0],
          advanced: [0, 0, 0],
        },
        lastCaseIopByTier: {
          primary: null,
          intermediate: null,
          advanced: null,
        },
        newtonUsage: [0, 0, 0, 0],
        lastNewtonIop: null,
      };
    function A() {
      var t;
      return (t = T[o.activeTier]) != null ? t : T.primary;
    }
    function G() {
      var le;
      let t = o.activeTier,
        n = A(),
        d = (le = x.caseUsageByTier[t]) != null ? le : [0, 0, 0],
        C = Ae(n.minIop, n.maxIop, d.length),
        L = Me(d),
        q = C[L],
        U = Fe(q, x.lastCaseIopByTier[t]);
      return (
        (d[L] += 1),
        (x.caseUsageByTier[t] = d),
        (x.lastCaseIopByTier[t] = U),
        U
      );
    }
    function oe() {
      let t = x.newtonUsage,
        n = Ae(a.minIop, a.maxIop, t.length),
        d = Me(t),
        C = n[d],
        L = Fe(C, x.lastNewtonIop);
      return ((t[d] += 1), (x.newtonUsage = t), (x.lastNewtonIop = L), L);
    }
    function z() {
      return r === i.NEWTON ? a.targetIop : o.targetIop;
    }
    function we() {
      return r === i.NEWTON ? a.selectedPoint : e.separation;
    }
    function st() {
      let t = parseFloat(B.value) || f.thickness;
      return (o.mireDiameterPx - t) / 2;
    }
    function Pe() {
      let t = we() - z(),
        n = r === i.NEWTON ? a.pxPerMmHg : o.pxPerMmHg;
      return st() + t * n;
    }
    function se(t, n) {
      t && t.textContent !== n && (t.textContent = n);
    }
    function Ne() {
      if (!(!I || !N || !Z)) {
        if (
          (I.classList.toggle("is-revealed", o.isRevealed), Se(), o.isRevealed)
        ) {
          ((N.textContent = `IOP: ${o.targetIop} mmHg`),
            o.pendingRevealFlash && (ct(), (o.pendingRevealFlash = !1)),
            ee && V
              ? (se(ee, "Case completed"),
                se(V, "IOP shown \u2014 New Case to retry"))
              : se(Z, "Solved. Tap New Case."));
          return;
        }
        if (((N.textContent = "IOP: Hidden"), ee && V)) {
          let t = o.isCentered ? "Centre OK" : "Centre adjust",
            n = o.isInnerEdgeTouching ? "Touch OK" : "Touch: adjust separation";
          (o.lockMs > 0 &&
            o.isCentered &&
            o.isInnerEdgeTouching &&
            (n = "Touch steady, hold"),
            se(ee, t),
            se(V, n));
          return;
        }
        se(Z, "Centre + touch inner edges.");
      }
    }
    function Se() {
      let t = A();
      (xe && (xe.textContent = `${t.minIop}-${t.maxIop} mmHg`),
        ge && (ge.dataset.activeTier = o.activeTier),
        de.forEach((n) => {
          let d = n.dataset.caseTier === o.activeTier;
          (n.classList.toggle("is-active", d),
            n.setAttribute("aria-pressed", String(d)));
        }));
    }
    function at(t) {
      T[t] && ((o.activeTier = t), Se(), Te());
    }
    function ke(t) {
      r = t;
      let n = r === i.NEWTON;
      (W && (W.hidden = n), (k.disabled = n), _());
    }
    function ue() {
      if (
        (X.forEach((t) => {
          let d = Number(t.dataset.newtonPoint || 20) === a.selectedPoint;
          (t.classList.toggle("is-active", d),
            t.setAttribute("aria-pressed", String(d)),
            (t.disabled = a.isRevealed),
            t.setAttribute("aria-disabled", String(a.isRevealed)));
        }),
        Q.forEach((t) => {
          let d = (t.dataset.newtonGuess || "") === a.selectedGuess;
          (t.classList.toggle("is-active", d),
            t.setAttribute("aria-pressed", String(d)),
            (t.disabled = a.isRevealed),
            t.setAttribute("aria-disabled", String(a.isRevealed)));
        }),
        ie && (ie.disabled = a.isRevealed || !a.selectedGuess),
        H && (H.textContent = "Estimate closest IOP."),
        ne)
      )
        if (a.isRevealed) {
          let t = Je(a.targetIop),
            n = "Recheck",
            d = "is-recheck";
          a.lastIsCorrect
            ? ((n = a.lastErrorMmHg === 0 ? "Correct" : "Within tolerance"),
              (d = "is-correct"))
            : a.lastIsClose && ((n = "Close"), (d = "is-close"));
          let C = document.createElement("span");
          ((C.className = `newton-outcome${d ? ` ${d}` : ""}`),
            (C.textContent = n));
          let L = document.createElement("span");
          ((L.className = "newton-result-detail"),
            (L.textContent = `Actual: ${a.targetIop} mmHg (${t.label})`),
            ne.replaceChildren(C, L));
        } else ne.replaceChildren();
    }
    function qe() {
      ((a.targetIop = oe()),
        (a.selectedGuess = null),
        (a.isRevealed = !1),
        (a.lastErrorMmHg = null),
        (a.lastIsCorrect = null),
        (a.lastIsClose = null),
        ue(),
        _());
    }
    function rt() {
      if (a.isRevealed || !a.selectedGuess || !ne) return;
      let t = Ze(a.targetIop, a.selectedGuess);
      ((a.isRevealed = !0),
        (a.lastErrorMmHg = t.errorMmHg),
        (a.lastIsCorrect = t.isCorrect),
        (a.lastIsClose = t.isClose),
        ue());
    }
    function ct() {
      N &&
        (N.classList.remove("flash-reveal"),
        N.offsetWidth,
        N.classList.add("flash-reveal"),
        N.addEventListener(
          "animationend",
          () => {
            N.classList.remove("flash-reveal");
          },
          { once: !0 },
        ));
    }
    function Te(t = null) {
      let n = A();
      (typeof t == "number"
        ? (o.targetIop = Math.max(n.minIop, Math.min(n.maxIop, Math.round(t))))
        : (o.targetIop = G()),
        (o.isRevealed = !1),
        (o.isCentered = !1),
        (o.isInnerEdgeTouching = !1),
        (o.hasUserAdjusted = !1),
        (o.pendingRevealFlash = !1),
        (o.lockMs = 0),
        N && N.classList.remove("flash-reveal"),
        _(),
        Ne());
    }
    function lt() {
      let t = l.getBoundingClientRect(),
        n = Math.min(t.width, t.height) / 2;
      return Math.max(10, n * o.centerToleranceRatio);
    }
    function dt() {
      let t = Pe(),
        n = o.mireDiameterPx - 2 * Math.abs(t),
        d = parseFloat(B.value) || f.thickness;
      return n - d;
    }
    function je(t) {
      if (r !== i.VARIABLE || o.isRevealed) return;
      let n = lt(),
        d = Math.max(
          Math.abs(e.miresPosition.left),
          Math.abs(e.miresPosition.top),
        ),
        C = dt(),
        L = Math.abs(C),
        q = et({
          isCentered: o.isCentered,
          isInnerEdgeTouching: o.isInnerEdgeTouching,
          hasUserAdjusted: o.hasUserAdjusted,
          lockMs: o.lockMs,
          requiredLockMs: o.requiredLockMs,
          lockDecayFactor: o.lockDecayFactor,
          centerError: d,
          centerTolerancePx: n,
          centerToleranceHoldMultiplier: o.centerToleranceHoldMultiplier,
          edgeError: L,
          innerEdgeTolerancePx: o.innerEdgeTolerancePx,
          innerEdgeHoldMultiplier: o.innerEdgeHoldMultiplier,
          dtMs: t,
        });
      ((o.isCentered = q.isCentered),
        (o.isInnerEdgeTouching = q.isInnerEdgeTouching),
        (o.lockMs = q.lockMs),
        q.isRevealed && ((o.isRevealed = !0), (o.pendingRevealFlash = !0)),
        Ne());
    }
    function ae() {
      u.style.transform = `translate(${e.miresPosition.left}px, ${e.miresPosition.top}px) scale(${e.scale})`;
    }
    function Y() {
      r === i.VARIABLE && (o.hasUserAdjusted = !0);
    }
    function ve(t) {
      I &&
        (t && (me(!1), ke(i.VARIABLE)),
        I.classList.toggle("is-open", t),
        R &&
          (R.classList.toggle("is-panel-open", t),
          R.setAttribute("aria-expanded", String(t))),
        $e(),
        (I.inert = !t),
        t
          ? J == null || J.focus({ preventScroll: !0 })
          : I.contains(document.activeElement) &&
            (R == null || R.focus({ preventScroll: !0 })),
        window.requestAnimationFrame(re));
    }
    function me(t) {
      b &&
        (t
          ? (I && (I.classList.remove("is-open"), (I.inert = !0)),
            R &&
              (R.classList.remove("is-panel-open"),
              R.setAttribute("aria-expanded", "false")),
            ke(i.NEWTON))
          : ke(i.VARIABLE),
        b.classList.toggle("is-open", t),
        s &&
          (s.classList.toggle("is-panel-open", t),
          s.setAttribute("aria-expanded", String(t))),
        $e(),
        (b.inert = !t),
        t
          ? K == null || K.focus({ preventScroll: !0 })
          : b.contains(document.activeElement) &&
            (s == null || s.focus({ preventScroll: !0 })),
        window.requestAnimationFrame(re));
    }
    function $e() {
      var d, C;
      let t =
          (d = I == null ? void 0 : I.classList.contains("is-open")) != null
            ? d
            : !1,
        n =
          (C = b == null ? void 0 : b.classList.contains("is-open")) != null
            ? C
            : !1;
      (R && R.classList.toggle("is-hidden-for-other-open", n),
        s && s.classList.toggle("is-hidden-for-other-open", t));
    }
    function Ge(t) {
      !F ||
        !D ||
        ((F.hidden = !t),
        D.setAttribute("aria-expanded", String(t)),
        window.requestAnimationFrame(re));
    }
    function re() {
      var Ye, Ke;
      if (!P || !S || !$) return;
      let t = P.getBoundingClientRect(),
        n = S.getBoundingClientRect(),
        d = $.getBoundingClientRect(),
        C =
          (Ye = I == null ? void 0 : I.classList.contains("is-open")) != null
            ? Ye
            : !1,
        L =
          (Ke = b == null ? void 0 : b.classList.contains("is-open")) != null
            ? Ke
            : !1,
        q = t.bottom + 30;
      (C && I && (q = Math.max(q, I.getBoundingClientRect().bottom + 14)),
        L && b && (q = Math.max(q, b.getBoundingClientRect().bottom + 14)));
      let U = (q + d.top) / 2,
        le = n.top + n.height / 2,
        Le = U - le,
        Be = Math.max(-260, Math.min(C || L ? 220 : 80, Le));
      S.style.setProperty("--field-offset-y", `${Be.toFixed(1)}px`);
    }
    function pe() {
      w.value = String(e.scale);
    }
    function Oe() {
      let t = parseFloat(B.value);
      ((j.textContent = t.toFixed(0)),
        document.querySelectorAll(".semi-circle").forEach((n) => {
          n.style.strokeWidth = String(B.value);
        }));
    }
    function He() {
      if (e.isBlueLightOn) {
        ((l.style.backgroundColor = "blue"),
          (l.style.border = "5px solid rgb(47, 255, 47)"),
          document.querySelectorAll(".semi-circle").forEach((t) => {
            ((t.style.stroke = "rgb(3, 228, 3)"),
              (t.style.fill = "rgba(3, 228, 3, 0.2)"),
              (t.style.filter = "drop-shadow(0 0 10px rgb(23, 127, 19))"));
          }),
          c.classList.remove("off"),
          c.classList.add("on"),
          (c.textContent = "Blue light + NaFl"));
        return;
      }
      ((l.style.backgroundColor = "white"),
        (l.style.border = "none"),
        document.querySelectorAll(".semi-circle").forEach((t) => {
          ((t.style.stroke = "lightgrey"),
            (t.style.fill = "rgba(211, 211, 211, 0.3)"),
            (t.style.filter = "none"));
        }),
        c.classList.remove("on"),
        c.classList.add("off"),
        (c.textContent = "Blue light + NaFl"));
    }
    function _e() {
      ((e.miresPosition.top = f.positionTop),
        (e.miresPosition.left = f.positionLeft),
        (e.separation = f.separation),
        (e.scale = f.scale),
        (e.jitterFactor = f.jitterFactor),
        (e.suddenFactor = f.suddenFactor),
        (e.driftFactor = f.driftFactor),
        (e.isBlueLightOn = f.isBlueLightOn),
        (m.value = String(f.jitterFactor)),
        (g.value = String(f.suddenFactor)),
        (v.value = String(f.driftFactor)),
        (B.value = String(f.thickness)),
        (k.value = String(f.separation)),
        (w.value = String(f.scale)),
        (y.textContent = f.jitterFactor.toFixed(1)),
        (M.textContent = f.suddenFactor.toFixed(1)),
        (O.textContent = f.driftFactor.toFixed(1)),
        (j.textContent = f.thickness.toFixed(0)),
        (te = null),
        (ce = !1),
        He(),
        Oe(),
        _(),
        be(),
        ae(),
        pe(),
        re());
    }
    function _() {
      let t = Pe();
      (p.setAttribute("transform", `translate(${t}, 0)`),
        h.setAttribute("transform", `translate(${-t}, 0)`),
        (k.value = String(e.separation)));
    }
    function be() {
      let t = l.getBoundingClientRect(),
        n = Math.min(t.width, t.height) / 2,
        d = Math.hypot(e.miresPosition.left, e.miresPosition.top);
      d > n &&
        ((e.miresPosition.left *= n / d), (e.miresPosition.top *= n / d));
    }
    function ut(t = 100) {
      r === i.VARIABLE &&
        ((e.separation += e.driftFactor * 0.2),
        e.separation > e.maxSeparation && (e.separation = e.maxSeparation),
        e.separation < e.minSeparation && (e.separation = e.minSeparation),
        _());
      let n = l.getBoundingClientRect(),
        d = Math.hypot(e.miresPosition.left, e.miresPosition.top),
        C = Math.max(1, n.width / 2),
        L = 5,
        U = L + (10 - L) * (d / C),
        le = (Math.random() - 0.5) * U * e.jitterFactor,
        Le = (Math.random() - 0.5) * U * e.jitterFactor;
      if (
        ((e.miresPosition.left += le),
        (e.miresPosition.top += Le),
        Math.random() < 0.1)
      ) {
        let ze = (Math.random() - 0.5) * U * e.suddenFactor,
          Be = (Math.random() - 0.5) * U * e.suddenFactor;
        ((e.miresPosition.left += ze), (e.miresPosition.top += Be));
      }
      (be(), ae(), je(t));
    }
    function mt(t) {
      var d;
      let n = t.target;
      return n instanceof Element
        ? !!(
            document.body.classList.contains("modal-open") ||
            ((d = document.getElementById("sideMenu")) != null &&
              d.classList.contains("open")) ||
            n.closest("input") ||
            n.closest("button") ||
            n.closest("textarea") ||
            n.closest("select") ||
            n.closest('[contenteditable="true"]')
          )
        : !1;
    }
    function pt(t) {
      var C;
      if (
        t.key === "Escape" &&
        !document.body.classList.contains("modal-open") &&
        !(
          (C = document.getElementById("sideMenu")) != null &&
          C.classList.contains("open")
        )
      ) {
        b != null && b.classList.contains("is-open")
          ? me(!1)
          : I != null && I.classList.contains("is-open") && ve(!1);
        return;
      }
      if (mt(t)) return;
      let n = t.key.toLowerCase(),
        d = 20;
      if (t.altKey)
        switch (n) {
          case "arrowup":
            ((e.jitterFactor += 0.1),
              e.jitterFactor > parseFloat(m.max) &&
                (e.jitterFactor = parseFloat(m.max)),
              (m.value = String(e.jitterFactor)),
              (y.textContent = e.jitterFactor.toFixed(1)));
            return;
          case "arrowdown":
            ((e.jitterFactor -= 0.1),
              e.jitterFactor < parseFloat(m.min) &&
                (e.jitterFactor = parseFloat(m.min)),
              (m.value = String(e.jitterFactor)),
              (y.textContent = e.jitterFactor.toFixed(1)));
            return;
          case "arrowright":
            ((e.suddenFactor += 0.1),
              e.suddenFactor > parseFloat(g.max) &&
                (e.suddenFactor = parseFloat(g.max)),
              (g.value = String(e.suddenFactor)),
              (M.textContent = e.suddenFactor.toFixed(1)));
            return;
          case "arrowleft":
            ((e.suddenFactor -= 0.1),
              e.suddenFactor < parseFloat(g.min) &&
                (e.suddenFactor = parseFloat(g.min)),
              (g.value = String(e.suddenFactor)),
              (M.textContent = e.suddenFactor.toFixed(1)));
            return;
          default:
            break;
        }
      switch (n) {
        case "arrowup":
          (Y(), (e.miresPosition.top -= d));
          break;
        case "arrowdown":
          (Y(), (e.miresPosition.top += d));
          break;
        case "arrowleft":
          (Y(), (e.miresPosition.left -= d));
          break;
        case "arrowright":
          (Y(), (e.miresPosition.left += d));
          break;
        case "r":
          if (r !== i.VARIABLE) break;
          (Y(),
            (e.separation += 5),
            e.separation > e.maxSeparation && (e.separation = e.maxSeparation),
            _());
          break;
        case "f":
          if (r !== i.VARIABLE) break;
          (Y(),
            (e.separation -= 5),
            e.separation < e.minSeparation && (e.separation = e.minSeparation),
            _());
          break;
        case "z":
          ((e.scale += 0.1),
            e.scale > parseFloat(w.max) && (e.scale = parseFloat(w.max)),
            pe());
          break;
        case "x":
          ((e.scale -= 0.1),
            e.scale < parseFloat(w.min) && (e.scale = parseFloat(w.min)),
            pe());
          break;
        default:
          return;
      }
      (be(), ae());
    }
    (m.addEventListener("input", () => {
      ((e.jitterFactor = parseFloat(m.value)),
        (y.textContent = e.jitterFactor.toFixed(1)));
    }),
      g.addEventListener("input", () => {
        ((e.suddenFactor = parseFloat(g.value)),
          (M.textContent = e.suddenFactor.toFixed(1)));
      }),
      v.addEventListener("input", () => {
        ((e.driftFactor = parseFloat(v.value)),
          (O.textContent = e.driftFactor.toFixed(1)));
      }),
      B.addEventListener("input", () => {
        (Oe(), _(), je(0));
      }),
      k.addEventListener("input", () => {
        (Y(), (e.separation = parseFloat(k.value)), _());
      }),
      w.addEventListener("input", () => {
        ((e.scale = parseFloat(w.value)), pe(), ae());
      }),
      c.addEventListener("click", () => {
        ((e.isBlueLightOn = !e.isBlueLightOn), He());
      }));
    let te = null,
      De = e.scale,
      Ie = 0,
      Ee = 0,
      ce = !1;
    function Ue(t, n) {
      return Math.hypot(t.pageX - n.pageX, t.pageY - n.pageY);
    }
    function ft(t) {
      let n = t.target;
      return !!(
        !(n instanceof Element) ||
        document.body.classList.contains("modal-open") ||
        !S.contains(n) ||
        n.closest("#controlDock") ||
        n.closest("#casePanel") ||
        n.closest("#newtonPanel") ||
        n.closest("#sideMenu") ||
        n.closest("input") ||
        n.closest("button") ||
        n.closest("textarea") ||
        n.closest("select") ||
        n.closest('[contenteditable="true"]')
      );
    }
    function ht(t) {
      if (ft(t)) {
        ((ce = !1), (te = null));
        return;
      }
      if (((ce = !0), t.touches.length === 2)) {
        ((te = Ue(t.touches[0], t.touches[1])), (De = e.scale));
        return;
      }
      t.touches.length === 1 &&
        ((Ie = t.touches[0].pageX), (Ee = t.touches[0].pageY));
    }
    function gt(t) {
      if (ce) {
        if (t.touches.length === 2 && te !== null) {
          let d = Ue(t.touches[0], t.touches[1]) - te;
          ((e.scale = De + d * 0.01),
            e.scale < parseFloat(w.min) && (e.scale = parseFloat(w.min)),
            e.scale > parseFloat(w.max) && (e.scale = parseFloat(w.max)),
            pe(),
            ae());
          return;
        }
        if (t.touches.length === 1) {
          let n = t.touches[0].pageX,
            d = t.touches[0].pageY,
            C = n - Ie,
            L = d - Ee;
          (Y(),
            (e.miresPosition.left += C),
            (e.miresPosition.top += L),
            (Ie = n),
            (Ee = d),
            be(),
            ae());
        }
      }
    }
    function xt(t) {
      (t.touches.length < 2 && (te = null),
        t.touches.length === 1 &&
          ((Ie = t.touches[0].pageX), (Ee = t.touches[0].pageY)),
        t.touches.length === 0 && (ce = !1));
    }
    function yt() {
      ((te = null), (ce = !1));
    }
    if (
      (E.addEventListener("click", _e),
      ye &&
        ye.addEventListener("click", () => {
          Te();
        }),
      R &&
        R.addEventListener("click", () => {
          let t = I == null ? void 0 : I.classList.contains("is-open");
          ve(!t);
        }),
      J &&
        J.addEventListener("click", () => {
          ve(!1);
        }),
      s &&
        s.addEventListener("click", () => {
          let t = b == null ? void 0 : b.classList.contains("is-open");
          me(!t);
        }),
      K &&
        K.addEventListener("click", () => {
          me(!1);
        }),
      X.forEach((t) => {
        t.addEventListener("click", () => {
          let n = Number(t.dataset.newtonPoint || 20);
          Number.isFinite(n) && ((a.selectedPoint = n), ue(), _());
        });
      }),
      Q.forEach((t) => {
        t.addEventListener("click", () => {
          ((a.selectedGuess = t.dataset.newtonGuess || null), ue());
        });
      }),
      he &&
        he.addEventListener("click", () => {
          qe();
        }),
      ie &&
        ie.addEventListener("click", () => {
          rt();
        }),
      de.forEach((t) => {
        t.addEventListener("click", () => {
          at(t.dataset.caseTier || "primary");
        });
      }),
      D &&
        D.addEventListener("click", () => {
          let t = D.getAttribute("aria-expanded") === "true";
          Ge(!t);
        }),
      typeof ResizeObserver == "function")
    ) {
      let t = new ResizeObserver(() => {
        re();
      });
      (P && t.observe(P), S && t.observe(S), $ && t.observe($));
    }
    (document.addEventListener("keydown", pt),
      document.addEventListener("touchstart", ht, { passive: !0 }),
      document.addEventListener("touchmove", gt, { passive: !0 }),
      document.addEventListener("touchend", xt, { passive: !0 }),
      document.addEventListener("touchcancel", yt, { passive: !0 }),
      window.addEventListener("resize", re));
    let fe = Xe({ step: ut, intervalMs: 100 }),
      We = () => fe.resetClock(),
      Qe = () => fe.stop(),
      Ve = () => fe.start();
    return (
      document.addEventListener("visibilitychange", We),
      window.addEventListener("pagehide", Qe),
      window.addEventListener("pageshow", Ve),
      Ge(!1),
      ve(!1),
      me(!1),
      _e(),
      Se(),
      ue(),
      qe(),
      Te(),
      fe.start(),
      {
        destroy() {
          (fe.stop(),
            document.removeEventListener("visibilitychange", We),
            window.removeEventListener("pagehide", Qe),
            window.removeEventListener("pageshow", Ve));
        },
      }
    );
  }
  function Re(u) {
    let l = [...u];
    for (let c = l.length - 1; c > 0; c -= 1) {
      let p = Math.floor(Math.random() * (c + 1));
      [l[c], l[p]] = [l[p], l[c]];
    }
    return l;
  }
  function Et(u) {
    let l = Math.max(0, Number(u) || 0),
      c = Math.floor(l / 60)
        .toString()
        .padStart(2, "0"),
      p = Math.floor(l % 60)
        .toString()
        .padStart(2, "0");
    return `${c}:${p}`;
  }
  function Ct() {
    (document.querySelectorAll(".modal.is-open").forEach((u) => {
      (u.classList.remove("is-open"), u.setAttribute("aria-hidden", "true"));
    }),
      document.body.classList.remove("modal-open"));
  }
  function nt({ questionBank: u, tiers: l }) {
    let c = null,
      p = 0;
    if (
      !Array.isArray(u) ||
      u.length === 0 ||
      !Array.isArray(l) ||
      l.length === 0
    )
      return;
    let h = document.getElementById("burger-icon"),
      m = document.getElementById("sideMenu"),
      y = document.getElementById("sideMenuClose"),
      g = document.getElementById("menuBackdrop"),
      M = document.getElementById("info-icon"),
      v = document.getElementById("infoModal"),
      O = document.getElementById("closeInfoModal"),
      B = document.getElementById("testModal"),
      j = document.getElementById("closeTestModal"),
      W = document.getElementById("testModalTitle"),
      k = document.getElementById("mcqTimer"),
      w = document.getElementById("mcqQuestionProgress"),
      E = document.getElementById("testContainer"),
      P = document.getElementById("submitTestButton"),
      S = document.getElementById("retryTestButton"),
      $ = document.getElementById("saveResultButton"),
      F = document.getElementById("testResult"),
      D = Array.from(document.querySelectorAll(".mcq-level-button"));
    if (
      !h ||
      !m ||
      !y ||
      !g ||
      !M ||
      !v ||
      !O ||
      !B ||
      !j ||
      !W ||
      !k ||
      !w ||
      !E ||
      !P ||
      !S ||
      !$ ||
      !F ||
      D.length === 0
    )
      return;
    let s = {
      activeTierIndex: 0,
      selectedQuestions: [],
      lastResult: null,
      timerId: null,
      secondsRemaining: 0,
    };
    function K() {
      let e = !!document.querySelector(".modal.is-open");
      document.body.classList.toggle("modal-open", e);
    }
    function b(e, i) {
      var r, o;
      if (i && !e.classList.contains("is-open")) {
        let a = document.activeElement;
        c = a instanceof Element && m.contains(a) ? h : a;
      }
      (i && (H(!1), Ct()),
        e.classList.toggle("is-open", i),
        e.setAttribute("aria-hidden", i ? "false" : "true"),
        e === v && M.setAttribute("aria-expanded", String(i)),
        i && ((r = e.querySelector(".modal-content")) == null || r.focus()),
        i || (o = c == null ? void 0 : c.focus) == null || o.call(c),
        K());
    }
    function H(e) {
      var r;
      let i = m.classList.contains("open");
      (e && (c = document.activeElement),
        m.classList.toggle("open", e),
        m.setAttribute("aria-hidden", e ? "false" : "true"),
        h.setAttribute("aria-expanded", e ? "true" : "false"),
        (g.hidden = !e),
        g.classList.toggle("is-visible", e),
        m.toggleAttribute("inert", !e),
        e && y.focus(),
        !e && i && ((r = c == null ? void 0 : c.focus) == null || r.call(c)));
    }
    function ne() {
      D.forEach((e) => {
        let i = Number(e.dataset.levelIndex),
          r = l[i];
        ((e.textContent = r.name),
          e.removeAttribute("data-locked"),
          e.setAttribute("aria-disabled", "false"),
          (e.disabled = !1));
      });
    }
    function X() {
      s.timerId !== null &&
        (window.clearInterval(s.timerId), (s.timerId = null));
    }
    function Q() {
      let e = l[s.activeTierIndex];
      if (!e || e.timeLimitSeconds <= 0 || s.lastResult) {
        ((k.hidden = !0),
          k.classList.remove("is-warning"),
          (k.textContent = ""));
        return;
      }
      ((k.hidden = !1),
        (k.textContent = `Time left: ${Et(s.secondsRemaining)}`),
        k.classList.toggle("is-warning", s.secondsRemaining <= 20));
    }
    function he() {
      X();
      let e = l[s.activeTierIndex];
      ((s.secondsRemaining = Math.max(0, Number(e.timeLimitSeconds) || 0)),
        Q(),
        !(s.secondsRemaining <= 0) &&
          (s.timerId = window.setInterval(() => {
            ((s.secondsRemaining -= 1),
              Q(),
              !(s.secondsRemaining > 0) && (X(), de({ autoSubmitted: !0 })));
          }, 1e3)));
    }
    function ie(e) {
      let i = new Set(Array.isArray(e.questionIds) ? e.questionIds : []);
      return u.filter((o) => i.has(o.id));
    }
    function R(e) {
      let i = ie(e);
      if (i.length === 0) return [];
      let r = Math.min(e.questionCount, i.length);
      return Re(i)
        .slice(0, r)
        .map((o) => {
          let a = Math.min(e.optionCount, o.choices.length),
            T = Re(o.choices).slice(0, a);
          if (!T.some((x) => x.id === o.correctId)) {
            let x = o.choices.find((A) => A.id === o.correctId);
            x && (T[T.length - 1] = x);
          }
          return { ...o, choices: Re(T) };
        });
    }
    function J() {
      ((E.scrollTop = 0),
        E.replaceChildren(),
        s.selectedQuestions.forEach((e, i) => {
          let r = document.createElement("fieldset");
          ((r.className = "question"), (r.dataset.questionId = e.id));
          let o = document.createElement("legend");
          ((o.textContent = `${i + 1}. ${e.prompt}`), r.appendChild(o));
          let a = document.createElement("div");
          ((a.className = "options"),
            e.choices.forEach((T) => {
              let x = document.createElement("label"),
                A = document.createElement("input"),
                G = document.createElement("span");
              ((A.type = "radio"),
                (A.name = `question-${i}`),
                (A.value = T.id),
                A.addEventListener("change", Z),
                (G.textContent = T.text),
                x.appendChild(A),
                x.appendChild(G),
                a.appendChild(x));
            }),
            r.appendChild(a),
            E.appendChild(r));
        }));
    }
    function I() {
      return s.selectedQuestions.reduce((e, i, r) => {
        let o = E.querySelector(`input[name="question-${r}"]:checked`);
        return e + (o ? 1 : 0);
      }, 0);
    }
    function N() {
      return (
        s.selectedQuestions.length > 0 && I() === s.selectedQuestions.length
      );
    }
    function Z() {
      let e = s.selectedQuestions.length,
        i = l[s.activeTierIndex],
        r = i ? Math.ceil(e * i.passRatio) : 0;
      ((w.textContent = `${e} questions. Pass mark ${r}.`),
        s.lastResult ||
          ((P.disabled = e === 0), (F.textContent = ""), (F.style.color = "")));
    }
    function ee(e) {
      if (e < 0 || e >= l.length) return;
      let i = l[e];
      ((s.activeTierIndex = e),
        (s.selectedQuestions = R(i)),
        (s.lastResult = null),
        (W.textContent = `${i.name} MCQ`),
        (F.textContent = ""),
        (F.style.color = ""),
        (P.hidden = !1),
        (P.disabled = !1),
        (S.hidden = !0),
        ($.hidden = !0),
        J(),
        Z(),
        he(),
        b(B, !0));
      let r = E.querySelector('input[type="radio"]');
      r instanceof HTMLInputElement && r.focus();
    }
    function V() {
      (X(),
        b(B, !1),
        E.replaceChildren(),
        (s.selectedQuestions = []),
        (s.lastResult = null),
        (w.textContent = "0 questions."),
        Q());
    }
    function ge() {
      let e = s.selectedQuestions.map((x, A) => {
          let G = E.querySelector(`input[name="question-${A}"]:checked`),
            oe = G ? G.value : null,
            z = oe === x.correctId;
          return {
            index: A,
            selectedChoiceId: oe,
            correctChoiceId: x.correctId,
            isCorrect: z,
          };
        }),
        i = e.filter((x) => x.isCorrect).length,
        r = s.selectedQuestions.length,
        o = l[s.activeTierIndex],
        a = Math.ceil(r * o.passRatio),
        T = r > 0 && e.every((x) => x.selectedChoiceId !== null) && i >= a;
      return { score: i, maxScore: r, passThreshold: a, passed: T, details: e };
    }
    function xe(e) {
      (e.details.forEach((i) => {
        var x, A, G;
        let r = s.selectedQuestions[i.index],
          o = E.children[i.index],
          a =
            i.selectedChoiceId &&
            ((x = E.querySelector(
              `input[name="question-${i.index}"][value="${i.selectedChoiceId}"]`,
            )) == null
              ? void 0
              : x.parentElement),
          T =
            (A = E.querySelector(
              `input[name="question-${i.index}"][value="${i.correctChoiceId}"]`,
            )) == null
              ? void 0
              : A.parentElement;
        if (
          (a && !i.isCorrect && a.classList.add("wrong-answer-label"),
          T && T.classList.add("correct-answer-label"),
          o instanceof HTMLElement)
        ) {
          let oe =
              ((G = r.choices.find((we) => we.id === i.correctChoiceId)) == null
                ? void 0
                : G.text) || "",
            z = document.createElement("p");
          ((z.className = `question-feedback ${i.isCorrect ? "is-correct" : "is-incorrect"}`),
            i.isCorrect
              ? (z.textContent = `Correct. Why: ${r.explanation}`)
              : (z.textContent = `Incorrect. Correct answer: ${oe}. Why: ${r.explanation}`),
            o.appendChild(z));
        }
      }),
        E.querySelectorAll('input[type="radio"]').forEach((i) => {
          i.disabled = !0;
        }));
    }
    function de({ autoSubmitted: e = !1 } = {}) {
      var T;
      if (s.selectedQuestions.length === 0 || s.lastResult) return;
      if (!e && !N()) {
        ((F.textContent = "Please answer all questions before submitting."),
          (F.style.color = "#c4171d"));
        let x = s.selectedQuestions.findIndex(
          (A, G) => !E.querySelector(`input[name="question-${G}"]:checked`),
        );
        (T = E.querySelector(`input[name="question-${x}"]`)) == null ||
          T.focus();
        return;
      }
      let i = ge();
      (xe(i), X());
      let r = l[s.activeTierIndex];
      (i.passed &&
        s.activeTierIndex === 2 &&
        document.dispatchEvent(new Event("arclight:advanced-pass")),
        (E.scrollTop = 0),
        (s.lastResult = {
          ...i,
          tierName: r.name,
          tierIndex: s.activeTierIndex,
          completedAt: new Date().toISOString(),
          timedOut: e,
        }),
        (P.hidden = !0),
        (S.hidden = !1),
        ($.hidden = !1));
      let o = document.createElement("p");
      o.className = "result-summary";
      let a = i.passed ? "Pass." : "Review and retry.";
      ((o.textContent = `${r.name}: ${i.score}/${i.maxScore}. ${e ? "Time expired. " : ""}${a}`),
        (F.style.color = s.lastResult.passed ? "#0f9644" : "#c4171d"),
        F.replaceChildren(o),
        F.focus({ preventScroll: !0 }),
        Z(),
        Q());
    }
    function ye() {
      if (!s.lastResult) return;
      let e = [
          "Mires MCQ result",
          `Tier: ${s.lastResult.tierName}`,
          `Score: ${s.lastResult.score}/${s.lastResult.maxScore}`,
          `Pass Mark: ${s.lastResult.passThreshold}`,
          `Outcome: ${s.lastResult.passed ? "Pass" : "Fail"}`,
          `Completed: ${new Date(s.lastResult.completedAt).toLocaleString()}`,
          s.lastResult.timedOut ? "Timed Out: Yes" : "Timed Out: No",
        ],
        i = new Blob(
          [
            e.join(`
`),
          ],
          { type: "text/plain" },
        ),
        r = document.createElement("a"),
        o = URL.createObjectURL(i),
        a = s.lastResult.tierName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      ((r.href = o),
        (r.download = `mires_mcq_${a}_${Date.now()}.txt`),
        document.body.appendChild(r),
        r.click(),
        document.body.removeChild(r),
        URL.revokeObjectURL(o));
    }
    (h.addEventListener("click", () => {
      H(!m.classList.contains("open"));
    }),
      y.addEventListener("click", () => {
        H(!1);
      }));
    let f = document.getElementById("newSessionButton");
    (f == null ||
      f.addEventListener("click", () => {
        if (f.dataset.confirm !== "true") {
          ((f.dataset.confirm = "true"),
            (f.textContent = "Press again to reset"),
            clearTimeout(p),
            (p = setTimeout(() => {
              (delete f.dataset.confirm,
                (f.textContent = "New training session"));
            }, 5e3)));
          return;
        }
        location.reload();
      }),
      document.addEventListener("keydown", (e) => {
        if (e.key !== "Tab") return;
        let i = document.querySelector(
          ".modal.is-open .modal-content, .side-menu.open",
        );
        if (!i) return;
        let r = [
          ...i.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ];
        if (!r.length) return;
        let o = r[0],
          a = r[r.length - 1];
        e.shiftKey && document.activeElement === o
          ? (e.preventDefault(), a.focus())
          : !e.shiftKey &&
            document.activeElement === a &&
            (e.preventDefault(), o.focus());
      }),
      g.addEventListener("click", () => {
        H(!1);
      }),
      M.addEventListener("click", () => {
        (H(!1), b(v, !v.classList.contains("is-open")));
      }),
      O.addEventListener("click", () => {
        b(v, !1);
      }),
      j.addEventListener("click", V),
      P.addEventListener("click", () => de({ autoSubmitted: !1 })),
      S.addEventListener("click", () => {
        var e;
        (ee(s.activeTierIndex),
          (e = E.querySelector('input[type="radio"]')) == null ||
            e.focus({ preventScroll: !0 }));
      }),
      $.addEventListener("click", ye),
      D.forEach((e) => {
        e.addEventListener("click", () => {
          let i = Number(e.dataset.levelIndex);
          ee(i);
        });
      }),
      document.addEventListener("click", (e) => {
        let i = e.target;
        i instanceof Element &&
          (m.classList.contains("open") &&
            !m.contains(i) &&
            !h.contains(i) &&
            H(!1),
          i === v && b(v, !1),
          i === B && V());
      }),
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (B.classList.contains("is-open")) {
            V();
            return;
          }
          if (v.classList.contains("is-open")) {
            b(v, !1);
            return;
          }
          m.classList.contains("open") && H(!1);
        }
      }),
      ne(),
      H(!1),
      Q());
  }
  var it = [
      {
        name: "Primary",
        questionCount: 5,
        optionCount: 4,
        passRatio: 0.7,
        timeLimitSeconds: 0,
        questionIds: [
          "p1",
          "p2",
          "p3",
          "p4",
          "p5",
          "p6",
          "p7",
          "p8",
          "p9",
          "p10",
        ],
      },
      {
        name: "Intermediate",
        questionCount: 6,
        optionCount: 4,
        passRatio: 0.75,
        timeLimitSeconds: 0,
        questionIds: [
          "i1",
          "i2",
          "i3",
          "i4",
          "i5",
          "i6",
          "i7",
          "i8",
          "i9",
          "i10",
        ],
      },
      {
        name: "Advanced",
        questionCount: 7,
        optionCount: 5,
        passRatio: 0.8,
        timeLimitSeconds: 150,
        questionIds: [
          "a1",
          "a2",
          "a3",
          "a4",
          "a5",
          "a6",
          "a7",
          "a8",
          "a9",
          "a10",
        ],
      },
    ],
    wt = {
      "haag-streit-at900-2025": {
        title: "Haag-Streit AT 900 instructions for use",
        url: "https://haag-streit.com/2%20Products/General%20diagnostics/Tonometers/Tonometer%20AT%20900/Instructions%20for%20use/1500%207006000%2004270_IFU_AT_900_01_en_web.pdf",
        reviewed: "2026-07-26",
        status: "primary-source-reviewed",
      },
      "egs-gat-guidance-2017": {
        title:
          "European Glaucoma Society terminology and guidelines: Goldmann applanation tonometry",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5583682/",
        reviewed: "2026-07-26",
        status: "guideline-source-reviewed",
      },
      "mires-training-scope-v1": {
        title: "Mires v1 simulator scope and Newton practice rules",
        url: null,
        reviewed: "2026-07-26",
        status: "internal-engineering-review",
      },
    },
    St = [
      {
        id: "p1",
        prompt: "Goldmann applanation tonometry mainly estimates:",
        choices: [
          { id: "a", text: "Corneal curvature only" },
          { id: "b", text: "Intraocular pressure" },
          { id: "c", text: "Axial length" },
          { id: "d", text: "Retinal thickness" },
        ],
        correctId: "b",
      },
      {
        id: "p2",
        prompt: "The standard Goldmann applanation diameter is:",
        choices: [
          { id: "a", text: "2.0 mm" },
          { id: "b", text: "2.5 mm" },
          { id: "c", text: "3.06 mm" },
          { id: "d", text: "4.0 mm" },
        ],
        correctId: "c",
      },
      {
        id: "p3",
        prompt: "Before Goldmann applanation, the usual setup is:",
        choices: [
          { id: "a", text: "No drops are needed" },
          { id: "b", text: "Cycloplegic only" },
          { id: "c", text: "Topical anaesthetic and fluorescein" },
          { id: "d", text: "Topical steroid and antibiotic ointment" },
        ],
        correctId: "c",
      },
      {
        id: "p4",
        prompt: "Excess fluorescein can make the mires:",
        choices: [
          { id: "a", text: "Thin and faint" },
          { id: "b", text: "No change to mire appearance" },
          { id: "c", text: "Too wide to judge reliably" },
          { id: "d", text: "Immediate corneal oedema" },
        ],
        correctId: "c",
      },
      {
        id: "p5",
        prompt: "Mires become too narrow as the tear film dries. What next?",
        choices: [
          { id: "a", text: "Withdraw, allow a blink and repeat" },
          { id: "b", text: "Accept the reading without repeating" },
          { id: "c", text: "No need for anaesthetic" },
          { id: "d", text: "An exact reading despite a poor endpoint" },
        ],
        correctId: "a",
      },
      {
        id: "p6",
        prompt: "At correct endpoint, the inner edges of the two mires should:",
        choices: [
          { id: "a", text: "Stay clearly apart" },
          { id: "b", text: "Just touch" },
          { id: "c", text: "Overlap by half a ring width" },
          { id: "d", text: "Disappear completely" },
        ],
        correctId: "b",
      },
      {
        id: "p7",
        prompt:
          "If the eyelids are squeezing during applanation, the best immediate action is:",
        choices: [
          { id: "a", text: "Press harder on the lid to stabilise the eye" },
          { id: "b", text: "Relax the lids and avoid globe pressure" },
          { id: "c", text: "Increase fluorescein until rings are very thick" },
          { id: "d", text: "Record the first visible endpoint" },
        ],
        correctId: "b",
      },
      {
        id: "i1",
        prompt:
          "If the mires pulsate with the ocular pulse, the reading should be taken at:",
        choices: [
          { id: "a", text: "The maximum inward overlap" },
          { id: "b", text: "The maximum outward separation" },
          { id: "c", text: "The midpoint of pulsation" },
          { id: "d", text: "Any point, it makes no difference" },
        ],
        correctId: "c",
      },
      {
        id: "i2",
        prompt:
          "For routine Goldmann technique, the prism should applanate on:",
        choices: [
          { id: "a", text: "Perpendicular to the central cornea" },
          { id: "b", text: "The limbus to avoid the pupil" },
          { id: "c", text: "The superior conjunctiva" },
          { id: "d", text: "The cornea through a soft contact lens" },
        ],
        correctId: "a",
      },
      {
        id: "i3",
        prompt:
          "Pressure on the globe from lids or fingers during applanation usually causes:",
        choices: [
          { id: "a", text: "Falsely low IOP readings" },
          { id: "b", text: "No change to IOP readings" },
          { id: "c", text: "Only mire colour change" },
          { id: "d", text: "Falsely high IOP readings" },
        ],
        correctId: "d",
      },
      {
        id: "i4",
        prompt:
          "Markedly irregular or distorted mires are commonly associated with:",
        choices: [
          { id: "a", text: "A smooth healthy tear film" },
          { id: "b", text: "Corneal surface changes" },
          { id: "c", text: "A perfectly aligned prism" },
          { id: "d", text: "A naturally low IOP" },
        ],
        correctId: "b",
      },
      {
        id: "i5",
        prompt:
          "If a single Goldmann reading looks inconsistent, best practice is to:",
        choices: [
          { id: "a", text: "Accept it without repeating" },
          { id: "b", text: "Repeat and average consistent readings" },
          { id: "c", text: "Round to the nearest 5 mmHg" },
          { id: "d", text: "Switch immediately to another instrument" },
        ],
        correctId: "b",
      },
      {
        id: "i6",
        prompt: "Before Goldmann applanation, you should:",
        choices: [
          { id: "a", text: "Leave contact lenses in place for stability" },
          { id: "b", text: "Remove contact lenses first" },
          { id: "c", text: "Instill mydriatic in all cases" },
          { id: "d", text: "Avoid fluorescein to reduce artefacts" },
        ],
        correctId: "b",
      },
      {
        id: "i7",
        prompt: "After each patient, the Goldmann prism should be:",
        choices: [
          { id: "a", text: "Reused immediately if the cornea looked clear" },
          { id: "b", text: "Disinfected as directed by local protocol" },
          { id: "c", text: "Wiped only with dry tissue" },
          { id: "d", text: "Flamed briefly and cooled" },
        ],
        correctId: "b",
      },
      {
        id: "a1",
        prompt: "Why is 3.06 mm used in Goldmann applanation?",
        choices: [
          { id: "a", text: "It maximises slit-lamp magnification" },
          { id: "b", text: "Tear tension roughly offsets corneal rigidity" },
          { id: "c", text: "It removes the need for anaesthetic" },
          { id: "d", text: "It corrects all corneal thickness errors" },
          { id: "e", text: "It converts readings directly to Pascal units" },
        ],
        correctId: "b",
      },
      {
        id: "a2",
        prompt:
          "Compared with average corneal thickness, a thicker cornea tends to make Goldmann readings:",
        choices: [
          { id: "a", text: "Falsely lower" },
          { id: "b", text: "Unchanged in all cases" },
          { id: "c", text: "Falsely higher" },
          { id: "d", text: "Random without pattern" },
          { id: "e", text: "Exactly corrected by fluorescein amount" },
        ],
        correctId: "c",
      },
      {
        id: "a3",
        prompt: "After myopic corneal refractive surgery, Goldmann often:",
        choices: [
          { id: "a", text: "Overestimates IOP markedly" },
          { id: "b", text: "Underestimates true IOP in many cases" },
          { id: "c", text: "Becomes unaffected by corneal biomechanics" },
          { id: "d", text: "Cannot be performed at all" },
          {
            id: "e",
            text: "Gives a fixed correction independent of the cornea",
          },
        ],
        correctId: "b",
      },
      {
        id: "a4",
        prompt:
          "A patient has marked regular astigmatism. Which approach accounts for this in applanation?",
        choices: [
          {
            id: "a",
            text: "Apply a single spherical correction regardless of axis",
          },
          { id: "b", text: "Subtract a fixed 3 mmHg from every reading" },
          {
            id: "c",
            text: "Orient the prism appropriately or average the two principal meridians",
          },
          { id: "d", text: "Use only non-contact tonometry" },
          { id: "e", text: "Increase fluorescein until rings overlap" },
        ],
        correctId: "c",
      },
      {
        id: "a5",
        prompt:
          "Which statement about fluorescein effect on mire appearance is correct?",
        choices: [
          { id: "a", text: "Excess fluorescein makes mires thinner" },
          { id: "b", text: "Deficiency makes mires thicker and broader" },
          { id: "c", text: "More dye thickens mires; less dye thins them" },
          {
            id: "d",
            text: "Fluorescein changes colour only, not interpretation",
          },
          { id: "e", text: "Mire width is unrelated to fluorescein amount" },
        ],
        correctId: "c",
      },
      {
        id: "a6",
        prompt:
          "When lifting lids for a difficult view, safest technique is to:",
        choices: [
          { id: "a", text: "Press directly on the superior globe" },
          { id: "b", text: "Ask the patient to squeeze eyelids harder" },
          { id: "c", text: "Support at the rim without globe pressure" },
          { id: "d", text: "Use no anaesthetic to preserve reflexes" },
          { id: "e", text: "Keep moving the prism while adjusting lids" },
        ],
        correctId: "c",
      },
      {
        id: "a7",
        prompt:
          "Which scenario is a caution for contact applanation with a Goldmann prism?",
        choices: [
          { id: "a", text: "Abrasion or infectious keratitis" },
          { id: "b", text: "A stable lens implant after cataract surgery" },
          { id: "c", text: "Mild hyperopia" },
          { id: "d", text: "Physiological anisocoria" },
          { id: "e", text: "History of presbyopia" },
        ],
        correctId: "a",
      },
      {
        id: "a8",
        prompt:
          "If repeated Goldmann readings vary by more than about 4 mmHg, best next step is to:",
        choices: [
          { id: "a", text: "Record only the lowest value" },
          { id: "b", text: "Average all values regardless of quality" },
          { id: "c", text: "Check technique and surface, then repeat" },
          { id: "d", text: "Stop measurement and accept first reading" },
          { id: "e", text: "Increase fluorescein and read immediately" },
        ],
        correctId: "c",
      },
      {
        id: "p8",
        prompt: "Goldmann intraocular pressure is recorded in:",
        choices: [
          { id: "a", text: "Millimetres of mercury (mmHg)" },
          { id: "b", text: "Dioptres" },
          { id: "c", text: "Millimetres of corneal diameter" },
          { id: "d", text: "Degrees of prism rotation" },
        ],
        correctId: "a",
      },
      {
        id: "p9",
        prompt:
          "A reading taken while the patient is squeezing should usually be:",
        choices: [
          { id: "a", text: "Repeated after the patient relaxes" },
          { id: "b", text: "Recorded as the lowest possible value" },
          { id: "c", text: "Accepted without comment" },
          { id: "d", text: "Corrected by adding a fixed amount" },
        ],
        correctId: "a",
      },
      {
        id: "p10",
        prompt: "A training score should be understood as:",
        choices: [
          { id: "a", text: "Practice feedback" },
          { id: "b", text: "A patient diagnosis" },
          { id: "c", text: "A calibrated pressure measurement" },
          { id: "d", text: "A treatment decision" },
        ],
        correctId: "a",
      },
      {
        id: "i8",
        prompt:
          "The mires are vertically displaced. What should you do before judging overlap?",
        choices: [
          { id: "a", text: "Correct the alignment" },
          { id: "b", text: "Change the dial setting" },
          { id: "c", text: "Estimate the horizontal gap" },
          { id: "d", text: "Record the current pressure" },
        ],
        correctId: "a",
      },
      {
        id: "i9",
        prompt:
          "Broken or irregular fluorescein semicircles most strongly suggest:",
        choices: [
          { id: "a", text: "Tear film or corneal irregularity" },
          { id: "b", text: "Low pressure with a smooth, stable tear film" },
          { id: "c", text: "An unusually low pressure reading" },
          { id: "d", text: "A precise applanation endpoint" },
        ],
        correctId: "a",
      },
      {
        id: "i10",
        prompt:
          "Readings vary on repeat testing. Which checks should precede another attempt?",
        choices: [
          {
            id: "a",
            text: "Review prism alignment, tear film and lid pressure",
          },
          { id: "b", text: "Average the readings without checking alignment" },
          { id: "c", text: "Average every value regardless of quality" },
          { id: "d", text: "Skip the endpoint check" },
        ],
        correctId: "a",
      },
      {
        id: "a9",
        prompt:
          "The simulator gives a repeatable reading. Why is this not evidence of accuracy in a patient?",
        choices: [
          {
            id: "a",
            text: "Real corneal, tear film and calibration factors are absent",
          },
          { id: "b", text: "The dial shows refraction" },
          { id: "c", text: "The target measures corneal thickness" },
          { id: "d", text: "Ring width gives the calibration" },
          { id: "e", text: "The marker shows the patient\u2019s pulse" },
        ],
        correctId: "a",
      },
      {
        id: "a10",
        prompt: "Which sequence best supports reliable Goldmann applanation?",
        choices: [
          { id: "a", text: "Centre, align, judge overlap, record" },
          { id: "b", text: "Record the first view, then centre" },
          { id: "c", text: "Judge overlap before centring" },
          { id: "d", text: "Centre then maximise overlap" },
          { id: "e", text: "Read pressure before correcting vertical offset" },
        ],
        correctId: "a",
      },
    ],
    kt = {
      principle: {
        explanation:
          "Goldmann applanation estimates IOP from the force needed to flatten a 3.06 mm corneal area, where tear-film and corneal forces approximately balance.",
        source: "haag-streit-at900-2025",
      },
      setup: {
        explanation:
          "Goldmann applanation uses an anaesthetised central cornea, fluorescein in the tear film and a correctly aligned measuring prism.",
        source: "haag-streit-at900-2025",
      },
      fluorescein: {
        explanation:
          "Wide or narrow fluorescein bands make the endpoint unreliable. Correct excess fluid or drying before repeating; let the patient blink when the tear film has dried.",
        source: "haag-streit-at900-2025",
      },
      endpoint: {
        explanation:
          "At the Goldmann endpoint the inner edges of the fluorescein semicircles just touch, judged after the mires are centred and vertically aligned.",
        source: "haag-streit-at900-2025",
      },
      lids: {
        explanation:
          "Squeezing or pressure on the globe can raise the measured IOP. Support the lids without pressing on the eye and repeat a compromised reading.",
        source: "egs-gat-guidance-2017",
      },
      recording: {
        explanation:
          "Intraocular pressure is recorded in millimetres of mercury. A simulator display or training score is not a patient measurement.",
        source: "mires-training-scope-v1",
      },
      scope: {
        explanation:
          "The simulator provides practice feedback only. It does not include the patient, calibration and ocular-surface factors needed for a clinical measurement.",
        source: "mires-training-scope-v1",
      },
      surface: {
        explanation:
          "An unstable tear film, corneal surface disease or scarring can break or distort the fluorescein semicircles and make the endpoint unreliable.",
        source: "egs-gat-guidance-2017",
      },
      repeat: {
        explanation:
          "Inconsistent readings need a technique and surface check followed by careful repeat measurements rather than selective or uncritical averaging.",
        source: "egs-gat-guidance-2017",
      },
      hygiene: {
        explanation:
          "The measuring prism must be disinfected between patients in accordance with the manufacturer and local infection-control procedure.",
        source: "haag-streit-at900-2025",
      },
      cornea: {
        explanation:
          "Corneal thickness and biomechanics affect Goldmann readings. Thick corneas tend to read higher while myopic corneal refractive surgery often biases readings lower.",
        source: "egs-gat-guidance-2017",
      },
      astigmatism: {
        explanation:
          "Marked regular astigmatism changes the applanation geometry, so prism orientation or averaged principal-meridian readings may be required.",
        source: "haag-streit-at900-2025",
      },
      contraindications: {
        explanation:
          "Active corneal epithelial injury or infection is a reason to avoid or defer contact applanation and use an appropriate local alternative.",
        source: "haag-streit-at900-2025",
      },
    },
    Tt = {
      p1: "principle",
      p2: "principle",
      p3: "setup",
      p4: "fluorescein",
      p5: "fluorescein",
      p6: "endpoint",
      p7: "lids",
      p8: "recording",
      p9: "lids",
      p10: "scope",
      i1: "endpoint",
      i2: "setup",
      i3: "lids",
      i4: "surface",
      i5: "repeat",
      i6: "setup",
      i7: "hygiene",
      i8: "endpoint",
      i9: "surface",
      i10: "repeat",
      a1: "principle",
      a2: "cornea",
      a3: "cornea",
      a4: "astigmatism",
      a5: "fluorescein",
      a6: "lids",
      a7: "contraindications",
      a8: "repeat",
      a9: "scope",
      a10: "endpoint",
    },
    ot = St.map((u) => {
      let l = Tt[u.id],
        c = kt[l];
      return { ...u, topic: l, ...c, reviewStatus: wt[c.source].status };
    });
  tt();
  nt({ questionBank: ot, tiers: it });
  (location.protocol === "http:" || location.protocol === "https:") &&
    window.addEventListener("load", () => {
      var u;
      return (u = navigator.serviceWorker) == null
        ? void 0
        : u.register("./service-worker.js");
    });
})();
