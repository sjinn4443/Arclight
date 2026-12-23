export const MCQ_STORAGE_KEY = "cataract_mcq_progress_v1";

export const MCQ_SOURCE_REFERENCES = {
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
};

const RAW_MCQ_LEVELS = [
  {
    name: "Primary",
    totalQuestions: 5,
    passScore: 4,
    timeSeconds: 90,
    questions: [
      {
        prompt: "What is the safest interpretation of a white pupil reflex?",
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
        prompt: "Which VA indicates the poorest distance vision in this tool?",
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
        prompt: "An adult has a normal reflex but very poor vision. What next?",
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
        prompt: "RAPD or poor light direction should make the app consider:",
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
];

const TOPICS_BY_LEVEL = {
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
};

const TOPIC_METADATA = {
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
};

export const MCQ_LEVELS = RAW_MCQ_LEVELS.map((level) => ({
  ...level,
  questions: level.questions.map((question, questionIndex) => {
    const topic = TOPICS_BY_LEVEL[level.name][questionIndex];
    const metadata = TOPIC_METADATA[topic];
    return {
      ...question,
      id: `cataract-${level.name.toLowerCase()}-${String(questionIndex + 1).padStart(2, "0")}`,
      topic,
      explanation: metadata.explanation,
      source: metadata.source,
    };
  }),
}));
