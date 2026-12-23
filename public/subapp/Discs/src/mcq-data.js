export const MCQ_LEVEL_META = {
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
};

const RAW_MCQ_BANKS = {
  primary: [
    {
      question: "What does “no referable disc signs” mean?",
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
      question: "You cannot rule out true disc swelling. What is the priority?",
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
        "Loss of the rim’s normal pink colour",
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
        "One disc can establish the other’s field",
      ],
      answer: 0,
      topic: "comparison",
    },
    {
      question: "Which symptom context increases concern with disc swelling?",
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
      question: "Which finding suggests a congenital or anatomical variant?",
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
      question: "Which vessel appearance is least convincing for bayoneting?",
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
      question: "Which combination supports asymmetric glaucomatous damage?",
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
      question: "Which finding is most concerning in very advanced cupping?",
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
};

export const MCQ_SOURCE_REGISTRY = Object.freeze({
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
});

const MCQ_REVIEW_STATUS = "Independent clinical sign-off pending";

const TOPIC_RATIONALES = Object.freeze({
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
});

const TOPIC_SOURCES = Object.freeze({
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
});

export const MCQ_BANKS = Object.freeze(
  Object.fromEntries(
    Object.entries(RAW_MCQ_BANKS).map(([level, questions]) => [
      level,
      Object.freeze(
        questions.map((question, index) =>
          Object.freeze({
            ...question,
            id: `discs-${level}-${String(index + 1).padStart(2, "0")}`,
            explanation:
              TOPIC_RATIONALES[question.topic] ||
              "Use the best-supported observation and interpret it with the wider clinical assessment.",
            sourceIds: Object.freeze(
              TOPIC_SOURCES[question.topic] || ["NICE-NG81", "EGS-5"],
            ),
            reviewStatus: MCQ_REVIEW_STATUS,
          }),
        ),
      ),
    ]),
  ),
);
