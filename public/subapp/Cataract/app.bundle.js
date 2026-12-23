"use strict";
(() => {
  function o(e, t = document) {
    return t.querySelector(e);
  }
  function ae(e, t = document) {
    return Array.from(t.querySelectorAll(e));
  }
  var st = {
      incomplete_input: "",
      posterior_disease_first: "Assess posterior disease first.",
      retinal_same_day: "Same-day retinal assessment.",
      normal_reflex_very_poor_va_early: "Early specialist assessment.",
      normal_reflex_untestable_va_early: "Specialist assessment advised.",
      normal_reflex_reduced_va_recheck: "Check non-cataract causes.",
      normal_reflex_mild_review: "Review vision and other causes.",
      normal_reflex_no_referral: "No cataract referral now.",
      normal_reflex_non_cataract_reframe: "Check non-cataract causes.",
      cataract_priority_white: "Prompt cataract assessment.",
      white_reflex_prompt_review: "Prompt eye assessment.",
      white_reflex_recheck: "Confirm white reflex promptly.",
      cataract_poor_view_assessment: "Further eye assessment needed.",
      cataract_routine: "Cataract assessment advised.",
      cataract_priority_very_poor_va: "Prompt cataract assessment.",
      cataract_untestable_va_assess: "Assess before cataract referral.",
      cataract_early_referral_reduced_va: "Early cataract assessment.",
      cataract_early_review_mild_va: "Cataract assessment advised.",
      cataract_early_review_va_6_6: "Review if function affected.",
      child_cataract_prompt_referral: "Paediatric eye review.",
      child_white_reflex_urgent: "Urgent paediatric eye review.",
      child_reduced_vision_early_assessment: "Early paediatric eye review.",
      rapd_non_cataract_first: "Check retinal or nerve cause.",
      recheck_investigate_first: "Re-check key findings.",
      complete_missing_checks: "Complete missing checks.",
      urgent_same_day_investigation: "Same-day eye assessment.",
    },
    Be = {
      fix_follow_with_non_child_age: "Re-check age or VA method.",
      normal_reflex_with_reduced_va: "Reduced VA needs another cause.",
      white_reflex_with_relatively_good_va: "VA and white reflex mismatch.",
      abnormal_reflex_with_va_6_6: "VA and reflex mismatch.",
      near_poor_with_good_distance: "Re-check near VA or refraction.",
      near_good_with_poor_distance: "Re-check VA method or refraction.",
      sudden_onset_with_cataract_pattern: "Sudden loss suggests another cause.",
      pain_with_cataract_pattern: "Pain/redness suggests another cause.",
      normal_reflex_with_poor_back_view: "Reflex and back view mismatch.",
      pain_without_eye_count: "Record one or two eyes.",
    },
    ot = {
      child_case_posterior_review:
        "Paediatric review after posterior assessment.",
      child_cataract_delay_risk: "Avoid delay: visual development risk.",
      child_reduced_vision_early_review: "Avoid delay: amblyopia risk.",
      child_white_reflex_causes: "Exclude other white-reflex causes.",
      age_unknown_caution: "Age affects urgency.",
      younger_age_secondary_causes:
        "Ask about trauma, steroids, diabetes and eye inflammation.",
      posterior_detached_same_day: "Same-day retinal assessment.",
      posterior_diabetic_first: "Retinal disease may limit outcome.",
      posterior_cupping_glaucoma: "Possible glaucoma: assess.",
      near_va_n8: "Near VA slightly reduced.",
      near_va_n12: "Near VA reduced.",
      near_va_n18: "Near VA poor.",
      near_va_n36: "Near VA very poor.",
      pupil_abnormal_review: "Abnormal pupil: prompt review.",
      front_abnormal_prognosis_limited: "Scar may limit visual outcome.",
      neuro_red_flags: "Possible retinal or nerve cause.",
      urgency_note_urgent: "Same-day eye assessment.",
      urgency_note_early: "Early review advised.",
      urgent_trigger_painful_one_or_sudden: "Sudden visual loss.",
      urgent_features_history_exam: "Urgent examination features.",
      assessment_incomplete_record_fields: "Complete missing checks.",
    },
    Ce = {
      posterior_detached_same_day: 0,
      posterior_diabetic_first: 1,
      posterior_cupping_glaucoma: 2,
      child_cataract_delay_risk: 3,
      child_white_reflex_causes: 4,
      child_reduced_vision_early_review: 5,
      child_case_posterior_review: 6,
      age_unknown_caution: 7,
      urgent_trigger_painful_one_or_sudden: 6,
      urgency_note_urgent: 7,
      fix_follow_with_non_child_age: 8,
      normal_reflex_with_reduced_va: 8,
      white_reflex_with_relatively_good_va: 8,
      abnormal_reflex_with_va_6_6: 8,
      near_poor_with_good_distance: 9,
      near_good_with_poor_distance: 9,
      sudden_onset_with_cataract_pattern: 8,
      pain_with_cataract_pattern: 8,
      normal_reflex_with_poor_back_view: 8,
      urgency_note_early: 9,
      pain_without_eye_count: 10,
      assessment_incomplete_record_fields: 10,
      neuro_red_flags: -2,
      pupil_abnormal_review: -1,
      front_abnormal_prognosis_limited: 13,
      younger_age_secondary_causes: 14,
      near_va_n8: 15,
      near_va_n12: 15,
      near_va_n18: 15,
      near_va_n36: 15,
      urgent_features_history_exam: 16,
    },
    qe = {
      Nuclear:
        "<p>Nuclear: central lens opacity causing blur, usually age-related. Surgery usually helps.</p>",
      Cortical:
        "<p>Cortical: spoke-like peripheral opacities causing blur and glare. Surgery usually helps.</p>",
      Subcapsular:
        "<p>Subcapsular: posterior opacities causing glare and near blur. Surgery usually helps.</p>",
      Mature:
        "<p>Probable mature cataract: dense lens opacity with severe visual loss.</p>",
      "White reflex":
        "<p>White reflex: dense cataract or another cause. Prompt assessment is needed.</p>",
    },
    $e = {
      cupping:
        "<p>Disc cupping may indicate glaucoma. Confirm with appropriate assessment.</p>",
      diabetic: "<p>Retinal disease or scarring may limit visual outcome.</p>",
      "poor view":
        "<p>Poor view may have lens, retinal or vitreous causes.</p>",
      detached:
        "<p>Suspected retinal detachment needs same-day assessment.</p>",
    };
  function Te(e) {
    return st[e] || "";
  }
  function ke(e) {
    return ot[e] || Be[e] || "";
  }
  function it(e) {
    return (e || "").trim().toUpperCase();
  }
  var Ee = { black: 0, green: 1, orange: 2, red: 3 },
    He = {
      observed: 0,
      definite: 0,
      probable: 1,
      possible_incomplete: 1.5,
      possible_pupil: 2,
      possible_competing: 3,
    },
    ct = new Set([
      "cataract_routine",
      "cataract_early_review_va_6_6",
      "cataract_early_review_mild_va",
      "normal_reflex_mild_review",
      "normal_reflex_no_referral",
    ]),
    lt = { black: 0, green: 2, orange: 3, red: 3 },
    Ue = ["onset", "eyes", "age", "distanceVA", "fundal", "back"],
    dt = {
      pain: "pain/redness",
      pupil: "pupil",
      front: "front eye",
      afferent: "RAPD/light response",
    };
  function me(e, t) {
    var _, g;
    let a = (_ = Ee[e]) != null ? _ : 0;
    return ((g = Ee[t]) != null ? g : a) > a ? t : e;
  }
  function ut(e) {
    return e === "normal"
      ? "Normal"
      : e === "white"
        ? "White reflex"
        : e === "dark"
          ? "Nuclear"
          : e === "patches"
            ? "Cortical"
            : e === "spots"
              ? "Subcapsular"
              : "";
  }
  function _t(e) {
    switch (e) {
      case "N8":
        return "near_va_n8";
      case "N12":
        return "near_va_n12";
      case "N18":
        return "near_va_n18";
      case "N36":
        return "near_va_n36";
      default:
        return "";
    }
  }
  function pt(e, t) {
    return e === "Nil"
      ? "Nil"
      : e === "White reflex"
        ? "White reflex"
        : t === "probable"
          ? `Probable ${e}`
          : t === "possible_pupil" || t === "possible_incomplete"
            ? `Possible ${e}`
            : t === "possible_competing"
              ? `Possible ${e}`
              : e;
  }
  function ft(e, t) {
    var _;
    let a = (_ = lt[t]) != null ? _ : 3,
      r = [...e];
    return (
      t === "red" && (r = r.filter((g) => !g.startsWith("near_va_"))),
      a <= 0 ? [] : r.slice(0, a)
    );
  }
  function ht(e) {
    return e.length <= 1
      ? e[0] || ""
      : e.length === 2
        ? `${e[0]} and ${e[1]}`
        : `${e.slice(0, -1).join(", ")} and ${e[e.length - 1]}`;
  }
  function mt(e) {
    let t = e.map((a) => dt[a]).filter(Boolean);
    return t.length === 0
      ? ke("assessment_incomplete_record_fields")
      : `Missing: ${ht(t)}.`;
  }
  function gt({
    onsetValue: e,
    eyes: t,
    painYes: a,
    normalizedNearVa: r,
    isPresbyopicAge: _,
    hasNonPaediatricAgeBand: g,
    hasFixFollowDistanceVa: m,
    hasAbnormalFundal: i,
    hasWhiteFundal: d,
    hasPosteriorPriorityDisease: v,
    hasPoorView: w,
    hasMildDistanceLoss: D,
    hasModerateDistanceLoss: T,
    hasSevereDistanceLoss: W,
    hasGoodDistanceVision: I,
    hasPainfulSuddenUnilateral: B,
  }) {
    let S = [],
      R = new Set();
    function E(A, M) {
      (S.push(A), M.forEach((j) => R.add(j)));
    }
    (g && m && E("fix_follow_with_non_child_age", ["distanceVA", "age"]),
      !i &&
        (T || W) &&
        E("normal_reflex_with_reduced_va", ["distanceVA", "fundal"]),
      d &&
        (I || D) &&
        E("white_reflex_with_relatively_good_va", ["distanceVA", "fundal"]));
    let q = !!r,
      F = r === "N5" || r === "N8";
    (q &&
      I &&
      (r === "N18" || r === "N36") &&
      !_ &&
      E("near_poor_with_good_distance", ["distanceVA", "near"]),
      q &&
        F &&
        (W || T) &&
        E("near_good_with_poor_distance", ["distanceVA", "near"]),
      e === "sudden" &&
        i &&
        !v &&
        !B &&
        E("sudden_onset_with_cataract_pattern", ["onset"]),
      a && i && !v && !B && E("pain_with_cataract_pattern", ["pain", "fundal"]),
      !i && w && E("normal_reflex_with_poor_back_view", ["fundal", "back"]),
      a && !t && !v && E("pain_without_eye_count", ["eyes", "pain"]));
    let U = {
        pain_without_eye_count: 0,
        fix_follow_with_non_child_age: 1,
        normal_reflex_with_reduced_va: 2,
        normal_reflex_with_poor_back_view: 3,
        white_reflex_with_relatively_good_va: 4,
        abnormal_reflex_with_va_6_6: 5,
        near_poor_with_good_distance: 6,
        near_good_with_poor_distance: 6,
        sudden_onset_with_cataract_pattern: 7,
        pain_with_cataract_pattern: 8,
      },
      G = [...S]
        .sort((A, M) => {
          var $, p;
          let j = ($ = U[A]) != null ? $ : 99,
            J = (p = U[M]) != null ? p : 99;
          return j - J;
        })
        .slice(0, 2);
    return {
      messages: G.map((A) => Be[A]).filter(Boolean),
      codes: S,
      displayCodes: G,
      fields: [...R],
    };
  }
  function yt(e) {
    return {
      hasResult: !1,
      actionCode: "incomplete_input",
      actionTextCode: "incomplete_input",
      severityRank: Ee.black,
      flags: ["incomplete_input"],
      ruleTrace: ["input:incomplete"],
      missingFields: e,
      requiredInputKeys: Ue,
      cataractType: "",
      cataractPhenotype: "",
      cataractConfidenceLabel: "",
      actionText: "",
      actionNotes: [],
      actionNoteCodes: [],
      actionColour: "black",
      recheckFieldKeys: [],
      urgencyNote: "",
      urgencyNoteColour: "",
      explanations: { cataract: "", back: "" },
    };
  }
  function vt(e, t) {
    let a = qe[e] || "",
      r = $e[t] || "";
    return { cataract: a, back: r };
  }
  function Ye({
    onsetValue: e,
    ageBand: t,
    distanceVA: a,
    nearVAValue: r,
    eyes: _,
    painYes: g,
    painRecorded: m,
    pupilSelected: i,
    pupilRecorded: d,
    pupilAbnormal: v,
    frontPresent: w,
    frontRecorded: D,
    afferentConcern: T,
    afferentRecorded: W,
    rapdPresent: I,
    rapdRecorded: B,
    directionLightPoor: S,
    lightRecorded: R,
    fundalSelection: E,
    backSelection: q,
  }) {
    var We;
    let F = [];
    if (
      (e || F.push("onset"),
      _ || F.push("eyes"),
      t || F.push("age"),
      a || F.push("distanceVA"),
      E || F.push("fundal"),
      q || F.push("back"),
      F.length > 0)
    ) {
      let y = yt(F),
        V =
          q === "detached"
            ? "retinal_same_day"
            : e === "sudden"
              ? "urgent_same_day_investigation"
              : ["baby", "child", "adolescent", "teenager"].includes(t) &&
                  E === "white"
                ? "child_white_reflex_urgent"
                : E === "white"
                  ? "white_reflex_prompt_review"
                  : "";
      V &&
        (Object.assign(y, {
          actionCode: V,
          actionTextCode: V,
          actionText: Te(V),
          actionColour: "red",
          severityRank: 3,
        }),
        y.flags.push("urgent_signal"));
      let pe = typeof T == "boolean" ? T : !!I || !!S,
        se = ["cupping", "diabetic"].includes(q);
      if (!V && (g || v || w || pe || se)) {
        let Oe = se
          ? "posterior_disease_first"
          : pe
            ? "rapd_non_cataract_first"
            : "recheck_investigate_first";
        Object.assign(y, {
          actionCode: Oe,
          actionTextCode: Oe,
          actionText: Te(Oe),
          actionColour: "orange",
          severityRank: 2,
        });
      }
      let oe = [];
      return (
        pe && oe.push("neuro_red_flags"),
        v && oe.push("pupil_abnormal_review"),
        g &&
          (oe.push("pain_with_cataract_pattern"),
          V || oe.push("urgency_note_early")),
        w && oe.push("front_abnormal_prognosis_limited"),
        se &&
          oe.push(
            q === "cupping"
              ? "posterior_cupping_glaucoma"
              : "posterior_diabetic_first",
          ),
        (y.actionNoteCodes = oe),
        (y.actionNotes = oe.map(ke).filter(Boolean)),
        oe.length &&
          y.ruleTrace.push("safety:recorded_concerns_incomplete_input"),
        y
      );
    }
    let ie = t === "teenager" ? "adolescent" : t,
      U = E === "white" && q === "normal" ? "poor view" : q,
      ce = U !== q,
      G = typeof m == "boolean" ? m : !0,
      A = !!v || (typeof d == "boolean" ? d : !0),
      M = typeof D == "boolean" ? D : !0,
      j =
        typeof W == "boolean"
          ? W
          : typeof B == "boolean" || typeof R == "boolean"
            ? !!B && !!R
            : !0,
      J = typeof T == "boolean" ? T : !!I || !!S,
      $ = [];
    (G || $.push("pain"),
      A || $.push("pupil"),
      M || $.push("front"),
      j || $.push("afferent"));
    let p = new Set(),
      s = ["input:complete"];
    ce &&
      (p.add("normalized_white_back_forced_poor_view"),
      s.push("input:normalized_white_back"));
    let P = "",
      K = "",
      H = ut(E),
      ue = E === "white" ? "observed" : "definite",
      n = ["cupping", "diabetic", "detached"].includes(U),
      c = E === "white",
      b = E !== "normal",
      x = U === "poor view",
      X = a === "unable_test",
      Z = a === "fix_follow_good" || a === "fix_follow_poor",
      Y = a === "HM" || a === "6/60" || a === "fix_follow_poor" || X,
      ee = a === "6/36",
      z = a === "6/12",
      Q = a === "fix_follow_good",
      ne = a === "6/6",
      fe = ["baby", "child", "adolescent"].includes(ie),
      re = ie === "unknown",
      l = !!ie && !fe && !re,
      f = ["middle_aged", "elderly", "very_elderly"].includes(ie),
      h = ["young_adult", "adult"].includes(ie),
      k =
        c &&
        e === "gradual" &&
        l &&
        (a === "6/60" || a === "HM") &&
        G &&
        !g &&
        A &&
        !v &&
        M &&
        !w &&
        j &&
        !J &&
        !n;
    (E === "normal"
      ? ((H = "Nil"), s.push("phenotype:normal_reflex"))
      : s.push("phenotype:abnormal_reflex"),
      k &&
        ((H = "Mature"),
        (ue = "probable"),
        s.push("phenotype:probable_mature_pattern")));
    let u = "black",
      L = [],
      _e = new Map();
    function C(y, V) {
      ((P = y), (K = y), V && (u = V));
    }
    function N(y) {
      y && !L.includes(y) && L.push(y);
    }
    if (n) {
      let y = U === "detached" ? "red" : "orange";
      (C(U === "detached" ? "retinal_same_day" : "posterior_disease_first", y),
        p.add("posterior_priority"),
        H !== "Nil" &&
          H !== "White reflex" &&
          ((ue = "possible_competing"), p.add("competing_pathology")),
        y === "red" && p.add("urgent_signal"),
        s.push("core:posterior_override"));
    } else
      b
        ? (s.push("core:abnormal_reflex_pathway"),
          c
            ? (C(
                k ? "cataract_priority_white" : "white_reflex_prompt_review",
                "red",
              ),
              p.add("urgent_signal"),
              s.push("reflex:white"))
            : x
              ? (C("cataract_poor_view_assessment", "orange"),
                s.push("reflex:poor_view"))
              : (C("cataract_routine", "green"),
                s.push("reflex:non_white_abnormal")),
          c ||
            (X
              ? (C("cataract_untestable_va_assess", "orange"),
                s.push("va:untestable"))
              : Y
                ? (C("cataract_priority_very_poor_va", "orange"),
                  s.push("va:severe_loss"))
                : ee && !x
                  ? (C("cataract_early_referral_reduced_va", "orange"),
                    s.push("va:moderate_loss"))
                  : z && !x
                    ? (C("cataract_early_review_mild_va", "orange"),
                      s.push("va:mild_loss"))
                    : ne &&
                      !x &&
                      (C("cataract_early_review_va_6_6", "orange"),
                      s.push("va:good"))))
        : (s.push("core:normal_reflex_pathway"),
          X
            ? (C("normal_reflex_untestable_va_early", "orange"),
              p.add("non_cataract_consideration"),
              s.push("va:untestable"))
            : Y
              ? (C("normal_reflex_very_poor_va_early", "orange"),
                p.add("non_cataract_consideration"),
                s.push("va:severe_loss"))
              : ee
                ? (C("normal_reflex_reduced_va_recheck", "orange"),
                  p.add("non_cataract_consideration"),
                  s.push("va:moderate_loss"))
                : z
                  ? (C("normal_reflex_mild_review", "orange"),
                    s.push("va:mild_loss"))
                  : (C("normal_reflex_no_referral", "black"),
                    s.push("va:good")));
    let ge = it(r);
    if (
      (fe
        ? (p.add("age_child"),
          s.push("age:child"),
          n
            ? (N("child_case_posterior_review"),
              c &&
                (N("child_white_reflex_causes"),
                U !== "detached" && C("child_white_reflex_urgent", "red")),
              s.push("age:child_posterior_note"))
            : b
              ? ((u = me(u, c ? "red" : "orange")),
                P !== "urgent_same_day_investigation" &&
                  C(
                    c
                      ? "child_white_reflex_urgent"
                      : "child_cataract_prompt_referral",
                    u,
                  ),
                N(
                  c ? "child_white_reflex_causes" : "child_cataract_delay_risk",
                ),
                s.push("age:child_cataract_adjustment"))
              : !ne &&
                !Q &&
                ((u = me(u, "orange")),
                P !== "urgent_same_day_investigation" &&
                  C("child_reduced_vision_early_assessment", u),
                N("child_reduced_vision_early_review"),
                s.push("age:child_reduced_vision_adjustment")))
        : h &&
          b &&
          !n &&
          (N("younger_age_secondary_causes"),
          p.add("age_younger_atypical"),
          s.push("age:younger_atypical_note")),
      re &&
        (b || !ne) &&
        (N("age_unknown_caution"),
        p.add("age_unknown"),
        s.push("age:unknown_caution")),
      n &&
        (U === "detached"
          ? N("posterior_detached_same_day")
          : U === "diabetic"
            ? N("posterior_diabetic_first")
            : U === "cupping" && N("posterior_cupping_glaucoma")),
      ge && ge !== "N5")
    ) {
      let y = _t(ge);
      y && (N(y), p.add("near_va_modifier"), s.push("near_va:modifier_added"));
    }
    function he(y) {
      var se, oe;
      let V = (se = He[ue]) != null ? se : 0;
      ((oe = He[y]) != null ? oe : V) > V && (ue = y);
    }
    let O = _ === "one" && e === "sudden" && !!g;
    (O &&
      ((u = me(u, "red")),
      p.add("urgent_signal"),
      p.add("painful_sudden_unilateral"),
      s.push("safety:painful_sudden_unilateral"),
      H !== "Nil" && (he("possible_competing"), p.add("competing_pathology"))),
      A
        ? v &&
          (N("pupil_abnormal_review"),
          (u = me(u, "orange")),
          p.add("pupil_abnormal"),
          p.add("urgent_signal"),
          s.push("pupil:abnormal"),
          H !== "Nil" && he("possible_pupil"))
        : b &&
          H !== "Nil" &&
          (p.add("pupil_not_recorded"), s.push("pupil:not_recorded")),
      w &&
        (N("front_abnormal_prognosis_limited"),
        (u = me(u, "orange")),
        p.add("front_abnormal"),
        s.push("front:abnormal")));
    let ye = J;
    ye &&
      (N("neuro_red_flags"),
      (u = me(u, "orange")),
      p.add("neuro_red_flags"),
      p.add("afferent_concern"),
      s.push("neuro:red_flags"),
      !n &&
        !c &&
        P !== "urgent_same_day_investigation" &&
        (C("rapd_non_cataract_first", u), s.push("neuro:main_action_override")),
      H !== "Nil" &&
        !n &&
        (he("possible_competing"),
        p.add("competing_pathology"),
        s.push("neuro:competing_confidence")));
    let ve = gt({
      onsetValue: e,
      eyes: _,
      painYes: g,
      normalizedNearVa: ge,
      isPresbyopicAge: f,
      hasNonPaediatricAgeBand: l,
      hasFixFollowDistanceVa: Z,
      hasAbnormalFundal: b,
      hasWhiteFundal: c,
      hasPosteriorPriorityDisease: n,
      hasPoorView: x,
      hasMildDistanceLoss: z,
      hasModerateDistanceLoss: ee,
      hasSevereDistanceLoss: Y,
      hasGoodDistanceVision: ne,
      hasPainfulSuddenUnilateral: O,
    });
    (ve.displayCodes.length > 0 &&
      (ve.displayCodes.forEach((y) => N(y)),
      (u = me(u, "orange")),
      p.add("consistency_warning"),
      p.add("requires_recheck"),
      ve.codes.forEach((y) => p.add(`consistency:${y}`)),
      s.push("consistency:warnings_added")),
      ve.codes.includes("white_reflex_with_relatively_good_va") &&
        ["white_reflex_prompt_review", "cataract_priority_white"].includes(P) &&
        e === "gradual" &&
        !g &&
        !v &&
        !w &&
        !ye &&
        !fe &&
        (C("white_reflex_recheck", "red"),
        p.add("white_relatively_good_va_recheck_override"),
        p.add("recheck_override"),
        s.push("consistency:white_relatively_good_va_override")));
    let Ae = new Set(ve.fields);
    if ($.length > 0) {
      (H !== "Nil" &&
        H !== "White reflex" &&
        (he("possible_incomplete"),
        s.push("phenotype:provisional_missing_checks")),
        p.add("incomplete_assessment"),
        $.forEach((V) => {
          p.add(`missing_assessment:${V}`);
        }),
        s.push("assessment:incomplete"),
        p.add("requires_recheck"),
        _e.set("assessment_incomplete_record_fields", mt($)),
        N("assessment_incomplete_record_fields"),
        $.forEach((V) => Ae.add(V)),
        s.push("assessment:note_added"));
      let y = [
        "posterior_disease_first",
        "rapd_non_cataract_first",
        "child_cataract_prompt_referral",
        "child_reduced_vision_early_assessment",
      ].includes(P);
      u !== "red" &&
        !y &&
        (C("complete_missing_checks", "orange"),
        s.push("assessment:main_action_override"));
    }
    let le = e === "sudden" || !!g || !!v || !!w || J;
    p.has("requires_recheck") &&
      le &&
      ct.has(P) &&
      (C("recheck_investigate_first", u),
      (u = me(u, "orange")),
      p.add("recheck_override"),
      s.push("consistency:high_risk_override"));
    let te = "",
      xe = "",
      de = "";
    (e === "sudden"
      ? ((te = "urgency_note_urgent"),
        (xe = ke(te)),
        (de = "red"),
        p.add("urgent_signal"),
        p.add("urgency_note"),
        s.push("urgency:urgent_note"))
      : g &&
        ((te = "urgency_note_early"),
        (xe = ke(te)),
        (de = "orange"),
        p.add("urgency_note"),
        s.push("urgency:early_note")),
      (de === "orange" || de === "red") &&
        ((u = me(u, de)), s.push("urgency:colour_escalation")),
      de === "red" &&
        P !== "urgent_same_day_investigation" &&
        P !== "retinal_same_day" &&
        (C("urgent_same_day_investigation", "red"),
        p.add("urgent_main_action"),
        s.push("urgency:main_action_override")),
      P === "urgent_same_day_investigation" &&
        H !== "Nil" &&
        !n &&
        (he("possible_competing"),
        p.add("competing_pathology"),
        s.push("urgency:competing_confidence")),
      P === "normal_reflex_no_referral" &&
        u !== "black" &&
        ((K = "normal_reflex_non_cataract_reframe"),
        s.push("core:normal_reflex_non_cataract_reframe")),
      te &&
        de &&
        !(
          te === "urgency_note_urgent" && P === "urgent_same_day_investigation"
        ) &&
        !L.includes(te) &&
        (N(te), s.push("urgency:note_added_to_checks")),
      P === "urgent_same_day_investigation" &&
        !L.includes("urgent_trigger_painful_one_or_sudden") &&
        (N("urgent_trigger_painful_one_or_sudden"),
        s.push("urgency:trigger_note_added")),
      u === "red" && p.add("urgent_signal"),
      L.sort((y, V) => {
        var pe, se;
        return (
          ((pe = Ce[y]) != null ? pe : 99) - ((se = Ce[V]) != null ? se : 99)
        );
      }),
      P === "urgent_same_day_investigation" &&
        L.length === 0 &&
        N("urgent_features_history_exam"),
      L.sort((y, V) => {
        var pe, se;
        return (
          ((pe = Ce[y]) != null ? pe : 99) - ((se = Ce[V]) != null ? se : 99)
        );
      }));
    let Se = L.length;
    ((L = ft(L, u)),
      L.length < Se &&
        (p.add("notes_trimmed"), s.push("notes:policy_trimmed")));
    let Pe = Te(K || P),
      be = L.map((y) => _e.get(y) || ke(y)).filter(Boolean),
      rt = pt(H, ue);
    return {
      hasResult: !0,
      actionCode: P,
      actionTextCode: K || P,
      severityRank: (We = Ee[u]) != null ? We : Ee.black,
      flags: [...p].sort(),
      ruleTrace: s,
      missingFields: [],
      requiredInputKeys: Ue,
      cataractType: rt,
      cataractPhenotype: H,
      cataractConfidenceLabel: ue,
      actionText: Pe,
      actionNotes: be,
      actionNoteCodes: L,
      actionColour: u,
      recheckFieldKeys: [...Ae],
      urgencyNote: xe,
      urgencyNoteColour: de,
      explanations: vt(H, U),
    };
  }
  var Ne = {
    result: {
      cataractTypeLabel: "Cataract pattern",
      nextStepLabel: "Next step",
      checkLabel: "Check",
    },
    fundalHint: "Dilate pupils for best view",
    infoPopup: {
      intro:
        "Enter the history, visual acuity (VA), safety checks and what you see in the eye. The result suggests a pattern and next step, not a diagnosis.",
      bullets: [
        "History: when did vision change? Record age, one or both eyes and the affected or worse-eye VA.",
        "Safety checks: pain/redness, pupils, front eye and RAPD/light response.",
        "Reflex: Normal, Dull, Patches, Spots or Dense.",
        "Back: Normal, Cupped, DR/Scar, Detached or Poor view.",
        "Result: check any missing or conflicting findings.",
      ],
      outro: "Look beyond cataract if the findings are unusual or urgent.",
    },
  };
  var Fe = "#ccc",
    wt = {
      normal: "green",
      dark: "orange",
      patches: "orange",
      spots: "orange",
      white: "red",
    },
    xt = {
      normal: "green",
      detached: "red",
      cupping: "orange",
      diabetic: "orange",
      "poor view": "orange",
    },
    bt = 3,
    kt = new Set([
      "a",
      "an",
      "and",
      "are",
      "as",
      "at",
      "be",
      "before",
      "both",
      "by",
      "can",
      "consider",
      "for",
      "first",
      "from",
      "in",
      "is",
      "it",
      "key",
      "needed",
      "no",
      "not",
      "now",
      "of",
      "on",
      "or",
      "re",
      "review",
      "same",
      "step",
      "the",
      "to",
      "up",
      "with",
    ]);
  function Ge(e) {
    return String(e || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }
  function At(e) {
    return String(e || "").trim();
  }
  function Me(e) {
    let t = String(e || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .map((a) => a.trim())
      .filter((a) => a.length >= 3 && !kt.has(a));
    return new Set(t);
  }
  function Ct(e, t, a) {
    let r = Me(e),
      _ = a || Me(t);
    if (r.size < 2 || _.size < 2) return !1;
    let g = 0;
    r.forEach((d) => {
      _.has(d) && (g += 1);
    });
    let m = g / r.size,
      i = g / _.size;
    return m >= 0.67 || (m >= 0.5 && i >= 0.5);
  }
  function Et(e) {
    let t = Array.isArray(e.actionNotes) ? e.actionNotes : [];
    if (t.length === 0) return [];
    let a = Ge(e.actionText),
      r = Me(e.actionText),
      _ = Array.isArray(e.actionNoteCodes) ? e.actionNoteCodes : [],
      g = [],
      m = new Set(),
      i = new Set();
    for (let d = 0; d < t.length; d += 1) {
      let v = t[d],
        w = _[d] || "",
        D = At(v),
        T = Ge(D);
      if (
        T &&
        T !== a &&
        !Ct(D, e.actionText, r) &&
        !(w && m.has(w)) &&
        !i.has(T) &&
        (w && m.add(w), i.add(T), g.push(D), g.length >= bt)
      )
        break;
    }
    return g;
  }
  function Nt(e, t) {
    return e ? (e === "white" && (!t || t === "normal") ? "poor view" : t) : "";
  }
  function Xe() {
    var re;
    let e = o("#cataractForm"),
      t = o("#fundal-section"),
      a = o("#back-section"),
      r = o("#result-section"),
      _ = o("#result"),
      g = o("#ageBand"),
      m = o("#distanceVA"),
      i = o("#distance-va-label"),
      d = ae('#top-section input[name="onset"]'),
      v = ae('#top-section input[name="eyes"]'),
      w = o("#pain-label"),
      D = o("#pupil-label"),
      T = o("#front-label"),
      W = o("#neuro-label"),
      I = o("#painStatus"),
      B = o("#pupilStatus"),
      S = o("#frontStatus"),
      R = o("#afferentStatus"),
      E = ae(".fundal-btn"),
      q = ae(".back-btn"),
      F = ae("#top-section input, #top-section select"),
      ie = o("#nearVA"),
      U = o("#fundal-lock-hint"),
      ce = o("#back-lock-hint"),
      G = o("#result-lock-hint"),
      A = o("#new-assessment-button"),
      M = o("#case-reset-status"),
      j = !1,
      J = null,
      $ = "";
    function p(l, f, h) {
      var u;
      if ((P(l), !f)) return;
      f.classList.add("selected");
      let k = (u = f.getAttribute("data-value")) == null ? void 0 : u.trim();
      ((f.style.borderColor = h[k] || Fe),
        f.setAttribute("aria-pressed", "true"));
    }
    function s() {
      var f;
      if (!i) return;
      let l =
        ((f = o('#top-section input[name="eyes"]:checked')) == null
          ? void 0
          : f.value) || "";
      i.textContent =
        l === "one" ? "Affected VA:" : l === "two" ? "Worse VA:" : "Eye VA:";
    }
    function P(l) {
      l.forEach((f) => {
        (f.classList.remove("selected"),
          (f.style.borderColor = Fe),
          f.setAttribute("aria-pressed", "false"));
      });
    }
    function K(l, f, h, k = "") {
      l &&
        (l.classList.toggle("disabled", f),
        l.setAttribute("aria-disabled", f ? "true" : "false"),
        ae("button, input, select, textarea", l).forEach((u) => {
          "disabled" in u && (u.disabled = f);
        }),
        h && ((h.textContent = f ? k : ""), (h.hidden = !f)));
    }
    function H() {
      let l = ae('#top-section input[type="radio"]');
      l.length !== 0 &&
        l.forEach((f) => {
          let h = () => {
            f.dataset.wasChecked = f.checked ? "1" : "0";
          };
          (f.addEventListener("pointerdown", h),
            f.addEventListener("mousedown", h),
            f.addEventListener(
              "touchstart",
              () => {
                h();
              },
              { passive: !0 },
            ));
          let k = f.closest("label");
          (k &&
            (k.addEventListener("pointerdown", h),
            k.addEventListener("mousedown", h),
            k.addEventListener(
              "touchstart",
              () => {
                h();
              },
              { passive: !0 },
            )),
            f.addEventListener("keydown", (u) => {
              (u.key === " " || u.key === "Spacebar" || u.key === "Enter") &&
                f.checked &&
                (f.dataset.wasChecked = "1");
            }),
            f.addEventListener("click", (u) => {
              let L = f.dataset.wasChecked === "1";
              ((f.dataset.wasChecked = "0"),
                L &&
                  (u.stopPropagation(),
                  window.requestAnimationFrame(() => {
                    ((f.checked = !1),
                      f.dispatchEvent(new Event("change", { bubbles: !0 })));
                  })));
            }));
        });
    }
    function ue() {
      let l = t == null ? void 0 : t.querySelector("h2");
      if (!l || l.querySelector("#fundal-message")) return;
      let h = document.createElement("span");
      ((h.textContent = Ne.fundalHint),
        (h.style.display = "inline-block"),
        (h.style.transformOrigin = "left center"),
        (h.id = "fundal-message"),
        (h.style.animation = "zoomAnimation 4s forwards"),
        l.appendChild(h),
        window.setTimeout(() => {
          h.remove();
        }, 4e3));
    }
    function n() {
      ae(".recheck-flash").forEach((l) => {
        l.classList.remove("recheck-flash");
      });
    }
    function c(l) {
      if ((n(), !Array.isArray(l) || l.length === 0)) return;
      let f = {
          age: [g],
          distanceVA: [m],
          near: [ie],
          fundal: [t],
          back: [a],
          onset: d.map((k) => k.parentElement),
          eyes: v.map((k) => k.parentElement),
          pain: [w, I],
          pupil: [D, B],
          front: [T, S],
          afferent: [W, R],
          rapd: [W, R],
          light: [W, R],
        },
        h = new Set();
      (l.forEach((k) => {
        (f[k] || []).forEach((L) => {
          L && h.add(L);
        });
      }),
        h.forEach((k) => {
          (k.classList.remove("recheck-flash"),
            k.offsetWidth,
            k.classList.add("recheck-flash"));
        }));
    }
    let b = {
        onset: "onset",
        eyes: "number of eyes",
        age: "age",
        distanceVA: "distance VA",
        fundal: "fundal reflex",
        back: "back of eye",
      },
      x = "",
      X = o("#compactTrigger");
    function Z() {
      var Re, Ie, Ae;
      let l = o('#top-section input[name="onset"]:checked');
      if (!_) return (n(), !1);
      let f = o(".fundal-btn.selected"),
        h = o(".back-btn.selected"),
        k = (f == null ? void 0 : f.getAttribute("data-value")) || "",
        u = (h == null ? void 0 : h.getAttribute("data-value")) || "",
        L = o('#top-section input[name="eyes"]:checked'),
        _e = L ? L.value : "",
        C = (I == null ? void 0 : I.value) || "",
        N = (B == null ? void 0 : B.value) || "",
        ge = (S == null ? void 0 : S.value) || "",
        he = (R == null ? void 0 : R.value) || "",
        O = Ye({
          onsetValue: (l == null ? void 0 : l.value) || "",
          ageBand: ((Re = o("#ageBand")) == null ? void 0 : Re.value) || "",
          distanceVA:
            ((Ie = o("#distanceVA")) == null ? void 0 : Ie.value) || "",
          nearVAValue: ((Ae = o("#nearVA")) == null ? void 0 : Ae.value) || "",
          eyes: _e,
          painYes: C === "yes",
          painRecorded: !!C,
          pupilSelected: !!N,
          pupilRecorded: !!N,
          pupilAbnormal: N === "abnormal",
          frontPresent: ge === "present",
          frontRecorded: !!ge,
          afferentConcern: he === "concern",
          afferentRecorded: !!he,
          fundalSelection: k,
          backSelection: u,
        });
      if (
        ((x = O.missingFields.length
          ? "Still needed: " +
            O.missingFields.map((le) => b[le]).join(", ") +
            "."
          : ""),
        X &&
          ((X.hidden = !O.actionText),
          (X.onclick = () => {
            let le = (Pe) => {
                let be = o("#" + Pe);
                return be != null && be.value
                  ? be.selectedOptions[0].textContent
                  : "";
              },
              te = le("ageBand"),
              xe = le("distanceVA"),
              de = le("nearVA"),
              Se = [
                C === "yes" && "pain/redness",
                N === "abnormal" && "abnormal pupils",
                ge === "present" && "scar/distortion",
                he === "concern" && "RAPD/poor light response",
              ].filter(Boolean);
            window.ArclightNote.open([
              O.actionText,
              O.cataractType && "Pattern: " + O.cataractType,
              !O.hasResult && "Incomplete: " + x.replace("Still needed: ", ""),
              te && "Age band " + te,
              [
                l == null ? void 0 : l.value,
                _e === "one" ? "one eye" : _e === "two" ? "both eyes" : "",
              ]
                .filter(Boolean)
                .join(" "),
              xe && (_e === "two" ? "Worse VA " : "VA ") + xe,
              de && "Near " + de,
              f &&
                "Reflex " +
                  f.parentElement.querySelector(".button-label").textContent,
              h &&
                "Back " +
                  h.parentElement.querySelector(".button-label").textContent,
              Se.join(", "),
              ...O.actionNotes,
            ]);
          })),
        !O.hasResult)
      )
        return (
          (_.innerHTML = O.actionText
            ? `<div class="result-detail-block"><p class="result-label">Assessment incomplete</p><p class="action-text action-${O.actionColour}">${O.actionText}</p>${O.actionNotes.map((le) => `<p class="action-note-line">${le}</p>`).join("")}<p class="action-note-line">${x}</p></div>`
            : ""),
          n(),
          !!O.actionText
        );
      let ye = '<div class="result-summary result-summary--compact">';
      ((ye += `
      <div class="result-card result-pattern">
        <p class="result-label">${Ne.result.cataractTypeLabel}</p>
        <p class="result-value">${O.cataractType}</p>
      </div>
    `),
        (ye += `
      <div class="result-card result-action">
        <p class="result-label">${Ne.result.nextStepLabel}</p>
        <p class="result-value action-text action-${O.actionColour}">${O.actionText}</p>
      </div>
    `),
        (ye += "</div>"));
      let ve = Et(O);
      if (ve.length > 0) {
        let le = ve
          .map((te) => `<p class="action-note-line">${te}</p>`)
          .join("");
        ye += `
        <div class="result-detail-block result-note-block checks-${O.actionColour}">
          <p class="result-label">${Ne.result.checkLabel}</p>
          <div class="action-notes">${le}</div>
        </div>
      `;
      }
      return ((_.innerHTML = ye), c(O.recheckFieldKeys), !0);
    }
    function Y() {
      var C;
      let l = !!(t != null && t.classList.contains("disabled"));
      (K(t, !1, U), l && !j && (ue(), (j = !0)));
      let f = o(".fundal-btn.selected");
      if (!f) {
        (P(q),
          n(),
          K(a, !0, ce, "Select one fundal reflex to unlock."),
          K(r, !Z(), G, x));
        return;
      }
      let h = (C = f.getAttribute("data-value")) == null ? void 0 : C.trim();
      K(a, !1, ce);
      let k = Nt(h, $),
        u = q.find((N) => N.dataset.value === k);
      p(q, u, xt);
      let L = q.find((N) => N.dataset.value === "normal");
      if (
        (L && (L.disabled = h === "white"),
        ce &&
          k !== $ &&
          ((ce.textContent =
            "Dense reflex defaults to Poor view. Select any visible abnormality."),
          (ce.hidden = !1)),
        Z())
      ) {
        K(r, !1, G);
        return;
      }
      K(r, !0, G, x);
    }
    function ee() {
      let l = o("#onset-sudden");
      if (l) {
        let h = l.parentElement;
        l.checked
          ? h == null || h.classList.add("serious")
          : h == null || h.classList.remove("serious");
      }
      [
        {
          select: I,
          label: w,
          concern: (I == null ? void 0 : I.value) === "yes",
          recorded: !!(I != null && I.value),
          className: "serious",
        },
        {
          select: B,
          label: D,
          concern: (B == null ? void 0 : B.value) === "abnormal",
          recorded: !!(B != null && B.value),
          className: "serious",
        },
        {
          select: S,
          label: T,
          concern: (S == null ? void 0 : S.value) === "present",
          recorded: !!(S != null && S.value),
          className: "warning",
        },
        {
          select: R,
          label: W,
          concern: (R == null ? void 0 : R.value) === "concern",
          recorded: !!(R != null && R.value),
          className: "serious",
        },
      ].forEach(
        ({ select: h, label: k, concern: u, recorded: L, className: _e }) => {
          (h == null || h.classList.toggle("is-recorded-concern", u),
            h == null || h.classList.toggle("is-recorded-normal", L && !u),
            k == null || k.classList.toggle(_e, u));
        },
      );
    }
    function z() {
      (J !== null && (window.clearTimeout(J), (J = null)),
        A &&
          ((A.dataset.confirming = "false"),
          A.classList.remove("is-confirming"),
          (A.textContent = "New assessment")));
    }
    function Q() {
      A &&
        ((A.dataset.confirming = "true"),
        A.classList.add("is-confirming"),
        (A.textContent = "Clear assessment?"),
        M && (M.textContent = "Press again to clear the current assessment."),
        (J = window.setTimeout(() => {
          (z(), M && (M.textContent = "Clear cancelled."));
        }, 1e4)));
    }
    function ne() {
      (e == null || e.reset(),
        ($ = ""),
        P(E),
        F.forEach((l) => {
          delete l.dataset.wasChecked;
        }),
        (j = !1),
        (_.innerHTML = ""),
        n(),
        ee(),
        s(),
        Y(),
        z(),
        M && (M.textContent = "Assessment cleared."));
    }
    (F.forEach((l) => {
      l.addEventListener("change", () => {
        (s(), ee(), Y());
      });
    }),
      E.forEach((l) => {
        l.addEventListener("click", () => {
          (p(E, l, wt), Y());
        });
      }),
      q.forEach((l) => {
        l.addEventListener("click", () => {
          (a != null && a.classList.contains("disabled")) ||
            (($ = l.dataset.value), Y());
        });
      }));
    function fe() {
      (A == null ? void 0 : A.dataset.confirming) === "true" &&
        (z(), M && (M.textContent = "Clear cancelled."));
    }
    (A && ((re = window.ArclightNote) == null || re.cancelOnLeave(A, fe)),
      A == null ||
        A.addEventListener("click", () => {
          if (A.dataset.confirming === "true") {
            ne();
            return;
          }
          Q();
        }),
      H(),
      s(),
      ee(),
      Y());
  }
  var Qe = 500;
  function Ke() {
    let e,
      t = null,
      a = !1;
    function r(m) {
      let i = document.getElementById("image-popup");
      (i ||
        ((i = document.createElement("div")),
        (i.id = "image-popup"),
        (i.className = "image-preview-dialog"),
        i.setAttribute("role", "dialog"),
        i.setAttribute("aria-modal", "true"),
        i.setAttribute("aria-label", "Enlarged illustrative image"),
        (i.hidden = !0),
        i.addEventListener("contextmenu", (w) => {
          w.preventDefault();
        }),
        i.addEventListener("click", (w) => {
          w.target === i && _();
        }),
        document.body.appendChild(i)),
        (i.innerHTML = ""));
      let d = document.createElement("button");
      ((d.type = "button"),
        (d.className = "image-preview-close"),
        d.setAttribute("aria-label", "Close enlarged image"),
        (d.textContent = "\xD7"),
        d.addEventListener("click", _),
        i.appendChild(d));
      let v = m.querySelector("img");
      if (v) {
        let w = v.cloneNode(!0);
        ((w.draggable = !1),
          w.addEventListener("contextmenu", (D) => D.preventDefault()),
          (w.className = "image-preview-image"),
          i.appendChild(w),
          (i.hidden = !1),
          document.body.classList.add("modal-open"),
          (t = m),
          (a = !0),
          d.focus());
      }
    }
    function _() {
      clearTimeout(e);
      let m = document.getElementById("image-popup");
      (m &&
        !m.hidden &&
        ((m.hidden = !0),
        document.body.classList.remove("modal-open"),
        t == null || t.focus()),
        (t = null));
    }
    (ae(".button-item button").forEach((m) => {
      (m.addEventListener("contextmenu", (i) => {
        i.preventDefault();
      }),
        m.addEventListener("mousedown", () => {
          e = setTimeout(() => r(m), Qe);
        }),
        m.addEventListener("mouseup", () => clearTimeout(e)),
        m.addEventListener("mouseleave", () => clearTimeout(e)),
        m.addEventListener(
          "touchstart",
          () => {
            e = setTimeout(() => r(m), Qe);
          },
          { passive: !0 },
        ),
        m.addEventListener("touchend", () => clearTimeout(e)),
        m.addEventListener("touchcancel", () => clearTimeout(e)),
        m.addEventListener(
          "click",
          (i) => {
            a && ((a = !1), i.preventDefault(), i.stopImmediatePropagation());
          },
          !0,
        ));
    }),
      document.addEventListener("keydown", (m) => {
        m.key === "Escape" && _();
      }));
  }
  var Le = {
    result: {
      cataractTypeLabel: "Cataract pattern",
      nextStepLabel: "Next step",
      checkLabel: "Check",
    },
    fundalHint: "Dilate pupils for best view",
    infoPopup: {
      intro:
        "Enter the history, visual acuity (VA), safety checks and what you see in the eye. The result suggests a pattern and next step, not a diagnosis.",
      bullets: [
        "History: when did vision change? Record age, one or both eyes and the affected or worse-eye VA.",
        "Safety checks: pain/redness, pupils, front eye and RAPD/light response.",
        "Reflex: Normal, Dull, Patches, Spots or Dense.",
        "Back: Normal, Cupped, DR/Scar, Detached or Poor view.",
        "Result: check any missing or conflicting findings.",
      ],
      outro: "Look beyond cataract if the findings are unusual or urgent.",
    },
  };
  function ze() {
    let e = o("#info-icon"),
      t = o("#info-popup"),
      a = o("#info-close"),
      r = o("#sideMenu"),
      _ = o("#burger-icon"),
      g = !1;
    function m() {
      let d = o("#info-copy-intro"),
        v = o("#info-copy-outro");
      (d && (d.textContent = Le.infoPopup.intro),
        Le.infoPopup.bullets.forEach((w, D) => {
          let T = o("#info-copy-bullet-" + (D + 1));
          T && (T.textContent = w);
        }),
        v && (v.textContent = Le.infoPopup.outro));
    }
    function i(d, v = {}) {
      if (t) {
        if (
          (d &&
            r &&
            (r.classList.remove("open"),
            r.setAttribute("aria-hidden", "true"),
            r.setAttribute("inert", ""),
            _ && _.setAttribute("aria-expanded", "false")),
          (t.hidden = !d),
          e && e.setAttribute("aria-expanded", d ? "true" : "false"),
          d)
        ) {
          ((g = !0),
            window.requestAnimationFrame(() =>
              a == null ? void 0 : a.focus(),
            ));
          return;
        }
        g && v.restoreFocus !== !1
          ? ((g = !1), e == null || e.focus())
          : d || (g = !1);
      }
    }
    return (
      e &&
        t &&
        e.addEventListener("click", (d) => {
          (d.preventDefault(), d.stopPropagation(), i(t.hidden));
        }),
      a &&
        a.addEventListener("click", () => {
          i(!1);
        }),
      document.addEventListener("click", (d) => {
        if (!t || t.hidden) return;
        let v = t.contains(d.target),
          w = e && e.contains(d.target);
        !v && !w && i(!1);
      }),
      document.addEventListener("keydown", (d) => {
        d.key === "Escape" && i(!1);
      }),
      m(),
      { close: () => i(!1) }
    );
  }
  var Ve = "cataract_mcq_progress_v1",
    je = {
      "nhs-adult-cataract-2025": {
        label: "NHS cataracts in adults",
        url: "https://www.nhs.uk/conditions/cataracts/",
        status: "current-authoritative",
      },
      "nhs-childhood-cataract": {
        label: "NHS childhood cataracts",
        url: "https://www.nhs.uk/conditions/childhood-cataracts/",
        status: "current-authoritative",
      },
      "cataract-app-scope-v1": {
        label: "Cataract app scope and recording contract",
        url: null,
        status: "internal-engineering-contract",
      },
      "cataract-app-triage-v1": {
        label: "Cataract app triage and referral wording",
        url: null,
        status: "pending-independent-clinical-sign-off",
      },
    },
    Tt = [
      {
        name: "Primary",
        totalQuestions: 5,
        passScore: 4,
        timeSeconds: 90,
        questions: [
          {
            prompt:
              "What is the safest interpretation of a white pupil reflex?",
            options: [
              "Abnormal; needs assessment",
              "Definite lens opacity",
              "A normal age change",
              "A harmless reflection if painless",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "An adult has no visual symptoms, a normal reflex, VA 6/6 and no other concerns. What does this suggest?",
            options: [
              "An urgent lens assessment",
              "Routine referral for lens surgery",
              "No cataract referral needed",
              "An immediate retinal assessment",
            ],
            answerIndex: 2,
          },
          {
            prompt:
              "A patient reports blur. What should you do before deciding on cataract referral?",
            options: [
              "Inspect lens colour",
              "Take a history and check VA",
              "Assess glare alone",
              "Judge by the fundal reflex alone",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "Which VA indicates the poorest distance vision in this tool?",
            options: ["6/12", "6/36", "6/60", "HM"],
            answerIndex: 3,
          },
          {
            prompt:
              "One eye suddenly becomes painful and red with loss of vision. What takes priority?",
            options: [
              "Routine cataract review",
              "Refraction first",
              "Urgent assessment for another cause",
              "Repeat VA at a routine visit",
            ],
            answerIndex: 2,
          },
          {
            prompt:
              "Which history is least typical of simple age-related cataract?",
            options: [
              "Gradual painless blur",
              "Glare and faded colours",
              "Sudden painful loss",
              "Slowly worsening distance vision",
            ],
            answerIndex: 2,
          },
          {
            prompt: "What does examining the back of the eye help detect?",
            options: [
              "Lens density",
              "Disease behind the lens",
              "Corneal curvature",
              "Anterior chamber depth",
            ],
            answerIndex: 1,
          },
          {
            prompt: "How does a normal fundal reflex usually appear?",
            options: [
              "Bright and clear",
              "Centrally white",
              "Dark in patches",
              "Uniformly dull",
            ],
            answerIndex: 0,
          },
          {
            prompt: "Which choice is a Back of Eye finding in this app?",
            options: ["Spots", "Patches", "Cupped", "Dense"],
            answerIndex: 2,
          },
          {
            prompt: "Which choice is a Fundal Reflex finding in this app?",
            options: ["Detached", "DR/Scar", "Patches", "Cupped"],
            answerIndex: 2,
          },
          {
            prompt: "Why measure distance visual acuity (VA)?",
            options: [
              "To assess distance vision",
              "To locate the lens opacity",
              "To estimate eye pressure",
              "To identify the cause of blur",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "The app highlights conflicting findings. What should you do first?",
            options: [
              "Use the better result",
              "Repeat those checks",
              "Keep the first value",
              "Choose the most likely pattern",
            ],
            answerIndex: 1,
          },
        ],
      },
      {
        name: "Intermediate",
        totalQuestions: 5,
        passScore: 4,
        timeSeconds: 80,
        questions: [
          {
            prompt:
              "You see a white reflex but cannot see the fundus. What can you conclude?",
            options: [
              "Retinal disease is still possible",
              "A mature cataract explains the entire loss",
              "The macula is unaffected",
              "Retinal disease is the only explanation",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A lens opacity is present but the retina looks detached. What comes first?",
            options: [
              "Routine lens surgery",
              "Repeat refraction",
              "Urgent retinal assessment",
              "Review after lens surgery",
            ],
            answerIndex: 2,
          },
          {
            prompt:
              "Distance VA is unchanged but near VA has fallen to N18. How is that used here?",
            options: [
              "It replaces distance VA",
              "It adds context to the referral",
              "It identifies the cause",
              "It determines urgency alone",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "Pupils are abnormal in an eye with a cloudy lens. What should you consider?",
            options: [
              "A measure of cataract density",
              "Another cause of visual loss",
              "A prediction of surgical benefit",
              "An estimate of near vision",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "A corneal scar is also visible. What should the patient be told about the likely result of cataract surgery?",
            options: [
              "The outcome is less certain",
              "Lens explains all blur",
              "No improvement possible",
              "Scar clears after surgery",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "If the reflex is white and the fundus cannot be seen, the safest record is:",
            options: [
              "Poor view; cause uncertain",
              "Normal retina",
              "Definite lens opacity only",
              "Posterior disease excluded",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "The reflex looks dense but distance VA is 6/6. What should you do first?",
            options: [
              "Trust the reflex",
              "Re-check reflex and VA",
              "Use near VA instead",
              "Change the grade to match VA",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "Distance VA is poor but near VA is good. What is worth checking again?",
            options: [
              "Lens density from near VA alone",
              "VA technique or refraction",
              "The age band instead of VA",
              "Whether near VA can replace distance VA",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "An adult has a normal reflex but very poor vision. What next?",
            options: [
              "Routine lens surgery",
              "Early specialist review for another cause",
              "Wait for a dull reflex",
              "Repeat near VA alone",
            ],
            answerIndex: 1,
          },
          {
            prompt: "Deep cupping in Back of Eye points towards:",
            options: [
              "Glaucoma review first",
              "Retinal detachment review",
              "Corneal scar assessment",
              "Lens assessment first",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A patient has both a lens opacity and retinal scarring. What should the referral reflect?",
            options: [
              "Retinal disease may limit benefit",
              "A clear retina is likely",
              "The scar grades the lens",
              "Improvement is unlikely from any cause",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A child has signs suggesting cataract. Which route is appropriate?",
            options: [
              "Adult cataract list",
              "Prompt paediatric referral",
              "Annual review",
              "Refraction first",
            ],
            answerIndex: 1,
          },
        ],
      },
      {
        name: "Advanced",
        totalQuestions: 5,
        passScore: 4,
        timeSeconds: 75,
        questions: [
          {
            prompt:
              "An older patient reports new blur. Which assumption is most likely to hide another cause?",
            options: [
              "History affects priority",
              "The lens explains all the blur",
              "Pupils need checking",
              "The view may be limited",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "An adult has a cloudy lens and signs of retinal disease. Which takes priority?",
            options: [
              "Prioritise lens surgery",
              "Consider retinal disease first",
              "Grade by lens density",
              "Wait for a white reflex",
            ],
            answerIndex: 1,
          },
          {
            prompt: "Sudden + painful visual loss should bias toward:",
            options: [
              "Elective cataract referral",
              "Urgent assessment",
              "Scheduled refraction",
              "Routine follow-up",
            ],
            answerIndex: 1,
          },
          {
            prompt: "The main role of this tool is to:",
            options: [
              "Confirm the diagnosis",
              "Help the examiner decide the next step",
              "Book surgery",
              "Choose spectacles",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "The fundus cannot be seen through an opacity. What does this mean for the assessment?",
            options: [
              "Retina likely clear",
              "Further assessment is needed",
              "Lens explains all blur",
              "Near VA excludes disease",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "When two findings conflict (e.g. cataract-like reflex but retinal red flags), priority should be:",
            options: [
              "Use the milder sign",
              "Act on the red flags",
              "Prioritise the lens",
              "Defer until refraction",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "RAPD or poor light direction should make the app consider:",
            options: [
              "Optic nerve or retinal disease",
              "An isolated refractive error",
              "Uncomplicated age-related lens change",
              "Loss of near focus with age",
            ],
            answerIndex: 0,
          },
          {
            prompt: "Why can a retinal finding take priority over a cataract?",
            options: [
              "It may threaten sight urgently",
              "It establishes cataract severity without checking vision",
              "It predicts the refraction after surgery",
              "It confirms the lens is clear",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Sudden painful visual loss accompanies a white reflex. Which route takes priority?",
            options: [
              "Elective lens assessment",
              "Urgent same-day investigation",
              "Routine refraction",
              "Review after lens changes",
            ],
            answerIndex: 1,
          },
          {
            prompt:
              "A colleague is reading an urgent referral on a phone. What matters most in the first line?",
            options: [
              "Urgency, reason and action",
              "Possible causes",
              "Lens grade and prognosis",
              "Method and date",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "A patient reads 6/6 despite a dense white reflex. What prompt should still appear?",
            options: [
              "Show a re-check warning",
              "Treat VA as unrecorded",
              "Reclassify the reflex as normal",
              "Use the near reading instead",
            ],
            answerIndex: 0,
          },
          {
            prompt:
              "Retinal disease may be contributing to the visual loss. Which wording should be avoided?",
            options: [
              "Cataract is the sole cause",
              "Limited retinal view",
              "Other causes possible",
              "Lens contribution uncertain",
            ],
            answerIndex: 0,
          },
        ],
      },
    ],
    Lt = {
      Primary: [
        "white-reflex",
        "routine",
        "assessment",
        "va",
        "acute-loss",
        "acute-loss",
        "posterior-view",
        "red-reflex",
        "posterior-view",
        "reflex-pattern",
        "va",
        "recheck",
      ],
      Intermediate: [
        "white-reflex",
        "retinal-red-flag",
        "near-va",
        "pupils",
        "cornea",
        "posterior-view",
        "recheck",
        "refraction",
        "posterior-view",
        "cupping",
        "retinal-comorbidity",
        "paediatric",
      ],
      Advanced: [
        "safety-scope",
        "retinal-comorbidity",
        "acute-loss",
        "safety-scope",
        "posterior-view",
        "retinal-red-flag",
        "rapd",
        "posterior-view",
        "acute-loss",
        "urgent-wording",
        "recheck",
        "safety-scope",
      ],
    },
    Rt = {
      "white-reflex": {
        explanation:
          "A white reflex is abnormal but does not prove mature cataract. Record the visual context and arrange eye assessment because posterior causes must not be missed.",
        source: "cataract-app-triage-v1",
      },
      routine: {
        explanation:
          "Cataract usually causes gradual visual difficulty. A normal reflex with good acuity does not by itself justify a cataract referral, though symptoms and daily function still matter.",
        source: "nhs-adult-cataract-2025",
      },
      assessment: {
        explanation:
          "History, visual acuity, anterior findings and the available posterior view must be considered together before choosing a pathway.",
        source: "cataract-app-scope-v1",
      },
      va: {
        explanation:
          "Visual acuity records functional severity and helps expose a mismatch between the reported vision and the observed reflex.",
        source: "cataract-app-scope-v1",
      },
      "acute-loss": {
        explanation:
          "Age-related cataract is usually gradual and painless. Sudden loss, pain or redness needs assessment for another cause rather than a routine cataract assumption.",
        source: "nhs-adult-cataract-2025",
      },
      "posterior-view": {
        explanation:
          "A limited or absent posterior view is a limitation, not a normal retinal finding. Cataract and posterior disease can coexist.",
        source: "cataract-app-triage-v1",
      },
      "red-reflex": {
        explanation:
          "A bright clear red reflex is the comparison pattern in this teaching app. It must still be interpreted with visual acuity and the rest of the examination.",
        source: "cataract-app-scope-v1",
      },
      "reflex-pattern": {
        explanation:
          "Patches are an anterior reflex pattern in this app. Back-of-eye choices are recorded separately to avoid mixing lens and posterior findings.",
        source: "cataract-app-scope-v1",
      },
      recheck: {
        explanation:
          "Conflicting visual acuity and examination findings should be rechecked before a referral conclusion is recorded.",
        source: "cataract-app-scope-v1",
      },
      "retinal-red-flag": {
        explanation:
          "A retinal red flag overrides a cataract-like reflex because delay could miss urgent or vision-limiting posterior disease.",
        source: "cataract-app-triage-v1",
      },
      "near-va": {
        explanation:
          "Near acuity adds functional context but does not replace distance acuity or the eye examination.",
        source: "cataract-app-scope-v1",
      },
      pupils: {
        explanation:
          "An abnormal pupil or light response is not explained safely by simple cataract alone and should prompt assessment for another cause.",
        source: "cataract-app-triage-v1",
      },
      cornea: {
        explanation:
          "Corneal scar or distortion can limit the expected visual outcome and should be recorded alongside any cataract finding.",
        source: "cataract-app-triage-v1",
      },
      refraction: {
        explanation:
          "A mismatch between distance and near acuity can reflect test method or refractive error, so the measurements should be checked before escalation.",
        source: "cataract-app-scope-v1",
      },
      cupping: {
        explanation:
          "Marked disc cupping suggests a possible glaucoma pathway and should not be explained by cataract alone.",
        source: "cataract-app-triage-v1",
      },
      "retinal-comorbidity": {
        explanation:
          "Retinal disease can coexist with cataract, alter urgency and limit the likely visual benefit from cataract surgery.",
        source: "cataract-app-triage-v1",
      },
      paediatric: {
        explanation:
          "A cataract affecting a child can impair visual development. Prompt paediatric eye assessment is important when vision may be affected.",
        source: "nhs-childhood-cataract",
      },
      "safety-scope": {
        explanation:
          "The app supports structured triage and signposting. It does not replace specialist diagnosis or prove that cataract is the cause of visual loss.",
        source: "cataract-app-scope-v1",
      },
      rapd: {
        explanation:
          "RAPD or an abnormal light response suggests retinal or optic-nerve dysfunction and should not be attributed to routine cataract without assessment.",
        source: "cataract-app-triage-v1",
      },
      "urgent-wording": {
        explanation:
          "Urgent results should put the action first, then give a brief reason and practical next step.",
        source: "cataract-app-triage-v1",
      },
    },
    we = Tt.map((e) => ({
      ...e,
      questions: e.questions.map((t, a) => {
        let r = Lt[e.name][a],
          _ = Rt[r];
        return {
          ...t,
          id: `cataract-${e.name.toLowerCase()}-${String(a + 1).padStart(2, "0")}`,
          topic: r,
          explanation: _.explanation,
          source: _.source,
        };
      }),
    }));
  function De(e) {
    let t = e.slice();
    for (let a = t.length - 1; a > 0; a -= 1) {
      let r = Math.floor(Math.random() * (a + 1)),
        _ = t[a];
      ((t[a] = t[r]), (t[r] = _));
    }
    return t;
  }
  function Je(e, t) {
    if (!e || typeof e != "object")
      return { unlockedLevelIndex: 0, completedLevels: [] };
    let a = Number.isInteger(e.unlockedLevelIndex)
        ? Math.max(0, Math.min(t - 1, e.unlockedLevelIndex))
        : 0,
      r = Array.isArray(e.completedLevels)
        ? e.completedLevels
            .filter((_) => Number.isInteger(_) && _ >= 0 && _ < t)
            .filter((_, g, m) => m.indexOf(_) === g)
        : [];
    return { unlockedLevelIndex: a, completedLevels: r };
  }
  function Ze(e, t, a) {
    let r = 0,
      _ = 0;
    for (let g = 0; g < e.length; g += 1) {
      let m = t[g];
      if (m == null) {
        if (!a)
          return {
            isComplete: !1,
            score: 0,
            total: e.length,
            unansweredCount: 1,
          };
        continue;
      }
      ((_ += 1), Number(m) === e[g].answerIndex && (r += 1));
    }
    return {
      isComplete: !0,
      score: r,
      total: e.length,
      unansweredCount: e.length - _,
    };
  }
  function et(e, t) {
    try {
      let a = window.localStorage.getItem(e);
      return a ? JSON.parse(a) : t;
    } catch (a) {
      return t;
    }
  }
  function tt(e, t) {
    try {
      window.localStorage.setItem(e, JSON.stringify(t));
    } catch (a) {}
  }
  var It = { unlockedLevelIndex: 0, completedLevels: [] };
  function St(e) {
    let t = De(e.options.map((a, r) => ({ label: a, originalIndex: r })));
    return {
      ...e,
      options: t.map((a) => a.label),
      answerIndex: t.findIndex((a) => a.originalIndex === e.answerIndex),
    };
  }
  function at() {
    let e = o("#burger-icon"),
      t = o("#sideMenu"),
      a = ae(".mcq-level-button"),
      r = o("#mcqModal"),
      _ = o("#closeMcqModal"),
      g = o("#mcqTitle"),
      m = o("#mcqTimer"),
      i = o("#mcqContainer"),
      d = o("#submitMcqButton"),
      v = o("#mcqResult"),
      w = o("#info-popup"),
      D = o("#info-icon"),
      T = Je(et(Ve, It), we.length),
      W = null,
      I = [],
      B = null,
      S = 0,
      R = null,
      E = !1;
    function q() {
      return r
        ? Array.from(
            r.querySelectorAll(
              'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])',
            ),
          ).filter((n) => !n.hidden && n.getClientRects().length > 0)
        : [];
    }
    function F() {
      tt(Ve, T);
    }
    function ie(n) {
      return n <= T.unlockedLevelIndex;
    }
    function U(n) {
      return T.completedLevels.includes(n);
    }
    function ce() {
      a.forEach((n) => {
        let c = Number(n.dataset.levelIndex),
          b = ie(c),
          x = U(c);
        ((n.disabled = !b), n.classList.toggle("is-complete", x));
      });
    }
    function G(n) {
      var c;
      t &&
        (n &&
          w &&
          ((w.hidden = !0), D && D.setAttribute("aria-expanded", "false")),
        t.classList.toggle("open", n),
        t.setAttribute("aria-hidden", n ? "false" : "true"),
        n
          ? (t.removeAttribute("inert"),
            (c = t.querySelector("button:not([disabled])")) == null ||
              c.focus({ preventScroll: !0 }))
          : t.setAttribute("inert", ""),
        e &&
          (e.setAttribute("aria-expanded", n ? "true" : "false"),
          e.setAttribute("aria-label", n ? "Close menu" : "Open menu")));
    }
    function A() {
      t && G(!t.classList.contains("open"));
    }
    function M() {
      B !== null && (clearInterval(B), (B = null));
    }
    function j() {
      if (!m) return;
      let n = Math.floor(S / 60),
        c = S % 60,
        b = we[W],
        x = b ? `Pass mark ${b.passScore}/${b.totalQuestions}` : "";
      m.textContent = `${x} \xB7 ${String(n).padStart(2, "0")}:${String(c).padStart(2, "0")}`;
    }
    function J(n = !1) {
      var Z;
      let c = we[W];
      if (!c || !v) return;
      if (E) {
        K(W);
        return;
      }
      let b = H(),
        x = Ze(I, b, !!n);
      if (!x.isComplete) {
        ((v.textContent = "Please answer all questions before submitting."),
          (v.className = "mcq-result is-review"));
        let Y = b.findIndex((ee) => !Number.isInteger(ee));
        (Z =
          i == null ? void 0 : i.querySelector(`input[name="mcq_q_${Y}"]`)) ==
          null || Z.focus();
        return;
      }
      M();
      let X = x.unansweredCount === 0 && x.score >= c.passScore;
      (X &&
        (ue(W),
        ce(),
        W === 2 && document.dispatchEvent(new Event("arclight:advanced-pass"))),
        (v.textContent = `${c.name}: ${x.score}/${x.total}. ${X ? "Pass." : "Review and retry."}`),
        (v.className = `mcq-result ${X ? "is-pass" : "is-review"}`),
        I.forEach((Y, ee) => {
          let z = b[ee],
            Q =
              i == null
                ? void 0
                : i.querySelector(`[data-question-id="${Y.id}"]`);
          Q == null ||
            Q.querySelectorAll('input[type="radio"]').forEach((fe) => {
              fe.disabled = !0;
              let re = fe.closest(".mcq-option"),
                l = Number(fe.value);
              (re == null ||
                re.classList.toggle("is-correct", l === Y.answerIndex),
                re == null ||
                  re.classList.toggle(
                    "is-wrong",
                    l === z && l !== Y.answerIndex,
                  ));
            });
          let ne = Q == null ? void 0 : Q.querySelector(".mcq-explanation");
          ne && (ne.hidden = !1);
        }),
        (E = !0),
        i && (i.scrollTop = 0),
        v.focus({ preventScroll: !0 }),
        d &&
          ((d.disabled = !1),
          (d.textContent = X ? "New attempt" : "Try again")));
    }
    function $(n) {
      if ((M(), !m)) return;
      let c = Number(n.timeSeconds) || 0;
      if (c <= 0) {
        ((m.hidden = !0), (m.textContent = ""));
        return;
      }
      ((S = c),
        (m.hidden = !1),
        j(),
        (B = setInterval(() => {
          ((S -= 1), j(), S <= 0 && (M(), J(!0)));
        }, 1e3)));
    }
    function p() {
      r &&
        ((R = e),
        r.classList.add("open"),
        r.setAttribute("aria-hidden", "false"),
        document.body.classList.add("modal-open"),
        window.requestAnimationFrame(() => (_ == null ? void 0 : _.focus())));
    }
    function s() {
      r &&
        (M(),
        r.classList.remove("open"),
        r.setAttribute("aria-hidden", "true"),
        document.body.classList.remove("modal-open"),
        (W = null),
        (I = []),
        (E = !1),
        d && ((d.textContent = "Submit"), (d.disabled = !1)),
        R == null || R.focus(),
        (R = null));
    }
    function P(n) {
      i &&
        ((i.scrollTop = 0),
        i.replaceChildren(),
        n.forEach((c, b) => {
          let x = document.createElement("fieldset");
          ((x.className = "mcq-question"), (x.dataset.questionId = c.id));
          let X = document.createElement("legend");
          ((X.textContent = `${b + 1}. ${c.prompt}`),
            x.appendChild(X),
            c.options.forEach((Y, ee) => {
              let z = document.createElement("label");
              z.className = "mcq-option";
              let Q = document.createElement("input");
              ((Q.type = "radio"),
                (Q.name = `mcq_q_${b}`),
                (Q.value = String(ee)));
              let ne = document.createElement("span");
              ((ne.textContent = Y),
                z.appendChild(Q),
                z.appendChild(ne),
                x.appendChild(z));
            }));
          let Z = document.createElement("p");
          ((Z.className = "mcq-explanation"),
            (Z.textContent = `Why: ${c.explanation}`),
            (Z.hidden = !0),
            Z.setAttribute("aria-live", "polite"),
            x.appendChild(Z),
            i.appendChild(x));
        }));
    }
    function K(n) {
      let c = we[n];
      c &&
        ((W = n),
        (E = !1),
        (I = De(c.questions).slice(0, c.totalQuestions).map(St)),
        g && (g.textContent = `${c.name} MCQ`),
        v && ((v.textContent = ""), (v.className = "mcq-result")),
        d && ((d.textContent = "Submit"), (d.disabled = !1)),
        P(I),
        p(),
        $(c));
    }
    function H() {
      return I.map((n, c) => {
        let b = document.querySelector(`input[name="mcq_q_${c}"]:checked`);
        return b ? Number(b.value) : null;
      });
    }
    function ue(n) {
      (T.completedLevels.includes(n) || T.completedLevels.push(n),
        (T.unlockedLevelIndex = Math.max(
          T.unlockedLevelIndex,
          Math.min(we.length - 1, n + 1),
        )),
        F());
    }
    return (
      e &&
        e.addEventListener("click", (n) => {
          (n.preventDefault(), n.stopPropagation(), A());
        }),
      a.forEach((n) => {
        n.addEventListener("click", () => {
          let c = Number(n.dataset.levelIndex);
          ie(c) && (G(!1), K(c));
        });
      }),
      d &&
        d.addEventListener("click", () => {
          J(!1);
        }),
      _ && _.addEventListener("click", s),
      document.addEventListener("keydown", (n) => {
        if (n.key === "Tab" && r != null && r.classList.contains("open")) {
          let c = q(),
            b = c[0],
            x = c[c.length - 1];
          if (b && x) {
            if (n.shiftKey && document.activeElement === b) {
              (n.preventDefault(), x.focus());
              return;
            }
            if (!n.shiftKey && document.activeElement === x) {
              (n.preventDefault(), b.focus());
              return;
            }
          }
        }
        if (n.key === "Escape") {
          if (r && r.classList.contains("open")) {
            s();
            return;
          }
          t &&
            t.classList.contains("open") &&
            (G(!1), e == null || e.focus({ preventScroll: !0 }));
        }
      }),
      document.addEventListener("click", (n) => {
        if (t && t.classList.contains("open")) {
          let c = t.contains(n.target),
            b = e && e.contains(n.target);
          !c && !b && G(!1);
        }
        r && r.classList.contains("open") && n.target === r && s();
      }),
      ce(),
      we.forEach((n) => {
        n.questions.forEach((c) => {
          (!c.id || !c.explanation || !je[c.source]) &&
            console.warn(`Invalid MCQ metadata: ${c.id || c.prompt}`);
        });
      }),
      { closeMcqModal: s, setSideMenuOpen: G }
    );
  }
  function nt() {
    (ze(), at(), Xe(), Ke());
  }
  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", nt, { once: !0 })
    : nt();
})();
