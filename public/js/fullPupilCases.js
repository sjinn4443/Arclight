export const HORNER = 4;
export const ADIE = 5;

const RAPD = 6;
const ACTIONS = [
  "Refer",
  "Routine review",
  "Repeat routine screening",
  "Reassure",
];
const REFER = 0;
const REASSURE = 3;

const OBSERVATIONS = [
  "Both pupils are round, dark and the same size",
  "One grey pupil and one dark pupil",
  "One white pupil and one grey pupil",
  "One pupil with an irregular outline",
  "Anisocoria with a smaller pupil and mild ptosis",
  "Anisocoria with a larger pupil",
];

const DIRECT_RESPONSES = [
  "Each pupil quickly gets smaller when you shine a light into that eye",
  "Both pupils constrict less when light is shone into the patient’s right eye",
  "Both pupils constrict less when light is shone into the patient’s left eye",
  "The left pupil slowly gets a little smaller when you shine a light into either eye",
];

const SWINGING_LIGHT_FINDINGS = [
  "Both pupils stay constricted as the light alternates",
  "Both pupils dilate when the light swings to the patient’s right eye",
  "Both pupils dilate when the light swings to the patient’s left eye",
  "The right pupil responds quickly and the left slowly gets a little smaller",
];

const DIAGNOSES = [
  "Normal pupils",
  "Suspected ocular media opacity",
  "Leukocoria",
  "Dyscoria",
  "Horner syndrome",
  "Holmes–Adie (tonic pupil)",
  "Right relative afferent pupillary defect (RAPD)",
  "Left relative afferent pupillary defect (RAPD)",
];

const EXPLANATIONS = [
  "The pupils are similar in size and respond briskly to light.",
  "A cloudy part of the eye can make the pupil look grey. Both pupils can still get smaller in bright light.",
  "Leukocoria describes the white appearance of a pupil. The cause requires further examination.",
  "Dyscoria describes an abnormally shaped pupil.",
  "Both pupils constrict to light. With mild ptosis and a smaller pupil on the same side, the difference in size becomes more marked around 4–5 seconds after the room darkens.",
  "The larger pupil takes time to react to light and gets only a little smaller. It gets much smaller when the patient looks at a nearby target. It slowly grows again when they look far away.",
  "The pupils look alike in room light. When the light moves from the better-responding eye to the affected eye, the weaker incoming light signal causes both pupils to dilate.",
];

const ACTION_EXPLANATIONS = [
  "Reassure about this pupil examination and continue routine screening.",
  "Arrange an eye assessment to determine where the opacity is and what caused it.",
  "Refer promptly for an eye assessment, especially if the patient is a child.",
  "Refer to investigate the new change in pupil shape.",
  "Refer new, unexplained Horner syndrome. Acute onset with head or neck pain needs emergency assessment.",
  "Refer for assessment of the new anisocoria and to confirm the cause.",
  "Refer an unexplained RAPD for assessment of the retina and optic nerve.",
];

function shuffle(items) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function randomChoices(labels, answer) {
  const distractors = labels.map((_, id) => id).filter((id) => id !== answer);
  return shuffle([answer, ...shuffle(distractors).slice(0, 3)]);
}

function question(labels, answer, { ids, explanation } = {}) {
  return {
    options: (ids ?? labels.map((_, id) => id)).map((id) => ({
      id,
      text: labels[id],
    })),
    answer,
    explanation,
  };
}

export function buildPupilCases(patients) {
  const findings = shuffle(EXPLANATIONS.map((_, index) => index));
  return shuffle(patients).map((patient, index) => {
    const finding = findings[index];
    const rapdSide = finding === RAPD ? Math.floor(Math.random() * 2) : null;
    const appearance = finding === RAPD ? 0 : finding;
    const diagnosis = finding === RAPD ? RAPD + rapdSide : finding;
    const lightFinding =
      finding === ADIE ? 3 : rapdSide === null ? 0 : 1 + rapdSide;
    const diagnosisIds =
      appearance === 0
        ? shuffle([0, RAPD, RAPD + 1, shuffle([1, 2, 3, HORNER, ADIE])[0]])
        : randomChoices(DIAGNOSES, diagnosis);
    return {
      patient,
      finding,
      appearance,
      rapdSide,
      eyes: patient.eyes[appearance],
      questions: {
        observation: question(OBSERVATIONS, appearance, {
          ids: randomChoices(OBSERVATIONS, appearance),
        }),
        direct: question(DIRECT_RESPONSES, lightFinding, {
          ids: shuffle([0, 1, 2, 3]),
        }),
        swing: question(SWINGING_LIGHT_FINDINGS, lightFinding, {
          ids: shuffle([0, 1, 2, 3]),
        }),
        diagnosis: question(DIAGNOSES, diagnosis, {
          ids: diagnosisIds,
          explanation: EXPLANATIONS[finding],
        }),
        action: question(ACTIONS, finding === 0 ? REASSURE : REFER, {
          explanation: ACTION_EXPLANATIONS[finding],
        }),
      },
      score: null,
    };
  });
}
