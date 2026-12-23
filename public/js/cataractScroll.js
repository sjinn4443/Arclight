// Teaching order follows the six rows of Cataract_Edit5.pdf, left to right.
// The centre column has row-specific findings. Row 5 shows lens opacity.
export const CATARACT_SCROLL_PAGE = "cataractScrollPage";
export const CATARACT_SCROLL_ROUTE = "cataractScroll";
export const CATARACT_LANGUAGES = {
  en: { label: "English", voice: "en-GB-SoniaNeural" },
  ko: { label: "한국어", voice: "ko-KR-SunHiNeural" },
  ur: { label: "اردو", locale: "ur-PK", voice: "ur-PK-UzmaNeural" },
  ny: {
    label: "Chichewa",
    locale: "ny-MW",
    voice: "facebook/mms-tts-nya",
    provider: "Meta MMS (local)",
    trimEdgeSilenceDb: -42,
  },
};
export const CATARACT_SECTIONS = [
  {
    startIndex: 1,
    title: "History Taking",
    shortcut: "#/medicalStudentsWorkshop/medicalHistoryTakingPage",
  },
  {
    startIndex: 4,
    title: "Visual Acuity",
    shortcut: "#/videos/visualAcuityExaminationScrollPage",
  },
  {
    startIndex: 9,
    title: "Front of Eye",
    shortcut: "#/videos/frontOfEyeExaminationScrollPage",
  },
  { startIndex: 11, title: "Pupils", shortcut: "#/videos/pupilsPecScrollPage" },
  {
    startIndex: 13,
    title: "Fundal Reflex",
    shortcut: "#/videos/fundalReflexExaminationScrollPage",
  },
  {
    startIndex: 16,
    title: "Fundoscopy",
    shortcut: "#/videos/directOphthalmoscopyScrollPage",
  },
];
export const CATARACT_SECTION_KOREAN = [
  "병력 청취",
  "시력",
  "눈 앞부분",
  "동공",
  "안저반사",
  "안저검사",
];
// Each clip has a common start. Spoken cues and the last audible frame vary by language.
export const CATARACT_STAGES = [
  {
    art: "introduction",
    seconds: 21,
    endByLanguage: {
      en: 16.72,
      ko: 17.94,
      ur: 18.57,
      ny: 20.13,
    },
    cues: [
      {
        id: "intro-cataract",
        offset: 0,
        end: 7,
        en: "A green circle marks findings that are suggestive of cataract.",
        ko: "초록색 원은 백내장을 의심할 수 있는 소견을 나타냅니다.",
      },
      {
        id: "intro-other",
        offset: 7,
        end: 11,
        en: "The red circle icon suggests there may be another cause.",
        ko: "빨간색 원 표시는 다른 원인일 수 있음을 뜻합니다.",
        startByLanguage: {
          en: 6.07,
          ko: 6.36,
          ur: 6.43,
          ny: 7.1,
        },
      },
      {
        id: "intro-causes",
        offset: 11,
        end: 21,
        en: "Check the front and back of the eye, and consider uncorrected refractive error.",
        ko: "눈 앞부분과 뒷부분을 살펴보고, 교정되지 않은 굴절이상도 고려하세요.",
        startByLanguage: {
          en: 10.81,
          ko: 11.29,
          ur: 11.36,
          ny: 13.34,
        },
      },
    ],
  },
  {
    art: "history-method",
    seconds: 21,
    endByLanguage: {
      en: 35.19,
      ko: 36.42,
      ur: 35.19,
      ny: 42.87,
    },
    cues: [
      {
        id: "history-onset",
        offset: 0,
        end: 9,
        en: "Ask if the vision has changed and whether it has worsened gradually or suddenly.",
        ko: "시력이 변했는지, 서서히 나빠졌는지 갑자기 나빠졌는지 묻습니다.",
      },
      {
        id: "history-symptoms",
        offset: 9,
        end: 21,
        en: "Ask about pain, redness, one or both eyes, and difficulty with everyday activities.",
        ko: "통증과 충혈, 한쪽 눈인지 양쪽 눈인지, 일상생활에서 겪는 불편을 확인합니다.",
        startByLanguage: {
          en: 27.74,
          ko: 28.54,
          ur: 28.82,
          ny: 29.7,
        },
      },
    ],
  },
  {
    art: "history-gradual",
    seconds: 18,
    endByLanguage: {
      en: 53.6,
      ko: 54.63,
      ur: 55.47,
      ny: 59.57,
    },
    cues: [
      {
        id: "history-gradual",
        offset: 0,
        end: 9,
        en: "Cataract usually causes gradual, painless blurring of vision.",
        ko: "백내장은 대개 통증 없이 서서히 시야가 흐려지는 증상을 일으킵니다.",
      },
      {
        id: "history-both",
        offset: 9,
        end: 18,
        en: "It may affect both eyes, but the symptoms can be different in each eye.",
        ko: "양쪽 눈에 생길 수 있지만 눈마다 증상은 다를 수 있습니다.",
        startByLanguage: {
          en: 48.19,
          ko: 49.34,
          ur: 49.06,
          ny: 51.9,
        },
      },
    ],
  },
  {
    art: "history-urgent",
    seconds: 19,
    endByLanguage: {
      en: 74.22,
      ko: 75.85,
      ur: 77.12,
      ny: 79.29,
    },
    cues: [
      {
        id: "history-sudden",
        offset: 0,
        end: 9,
        en: "Sudden loss of vision may indicate a problem at the front or back of the eye and needs urgent assessment.",
        ko: "갑작스러운 시력 소실은 눈 앞부분이나 뒷부분의 문제일 수 있으며 긴급한 평가가 필요합니다.",
      },
      {
        id: "history-pain",
        offset: 9,
        end: 19,
        en: "Pain or a red eye suggests a problem at the front of the eye. Refer.",
        ko: "통증이나 충혈은 눈 앞부분의 문제를 시사합니다. 의뢰하세요.",
        startByLanguage: {
          en: 68.14,
          ko: 69.17,
          ur: 70.37,
          ny: 71.54,
        },
      },
    ],
  },
  {
    art: "distance",
    seconds: 10,
    endByLanguage: {
      en: 89.8,
      ko: 89.8,
      ur: 88.58,
      ny: 87.3,
    },
    cues: [
      {
        id: "acuity-distance",
        offset: 0,
        end: 10,
        en: "Test distance visual acuity at three metres, one eye at a time. If the patient wears distance glasses, leave them on.",
        ko: "3미터 거리에서 한쪽 눈씩 원거리 시력을 검사하세요. 원거리용 안경을 쓴다면 그대로 검사하세요.",
      },
    ],
  },
  {
    art: "pinhole",
    seconds: 9,
    endByLanguage: {
      en: 94.57,
      ko: 94.31,
      ur: 94.84,
      ny: 98.19,
    },
    cues: [
      {
        id: "acuity-method-pinhole",
        offset: 0,
        end: 9,
        en: "If distance vision is reduced, repeat the test with a pinhole.",
        ko: "원거리 시력이 낮으면 핀홀을 통해 다시 측정합니다.",
      },
    ],
  },
  {
    art: "near",
    seconds: 8,
    endByLanguage: {
      en: 102.92,
      ko: 103.76,
      ur: 104.26,
      ny: 106.65,
    },
    cues: [
      {
        id: "acuity-near",
        offset: 0,
        end: 8,
        en: "Then check near vision using a reading chart.",
        ko: "그다음 읽기 시력표로 근거리 시력을 확인합니다.",
      },
    ],
  },
  {
    art: "acuity-results",
    seconds: 8,
    endByLanguage: {
      en: 113.99,
      ko: 114.49,
      ur: 112.86,
      ny: 114.65,
    },
    cues: [
      {
        id: "acuity-reduced",
        offset: 0,
        end: 8,
        en: "Poor distance and near vision, with no improvement through a pinhole, may suggest cataract.",
        ko: "원거리와 근거리 시력이 모두 낮고 핀홀로도 나아지지 않으면 백내장을 의심할 수 있습니다.",
      },
    ],
  },
  {
    art: "refraction",
    seconds: 18,
    endByLanguage: {
      en: 126.17,
      ko: 126.39,
      ur: 127.35,
      ny: 132.15,
    },
    cues: [
      {
        id: "acuity-improves",
        offset: 0,
        end: 9,
        en: "Improvement with a pinhole suggests that a refractive error contributes to the reduced vision.",
        ko: "핀홀을 통해 시력이 좋아지면 굴절이상이 시력 저하의 원인일 수 있습니다.",
      },
      {
        id: "acuity-refraction",
        offset: 9,
        end: 18,
        en: "Arrange refraction and assess the remaining findings.",
        ko: "굴절검사를 안내하고 나머지 소견도 평가합니다.",
        startByLanguage: {
          en: 121.68,
          ko: 121.54,
          ur: 122.09,
          ny: 126.6,
        },
      },
    ],
  },
  {
    art: "front-method",
    seconds: 18,
    endByLanguage: {
      en: 143.41,
      ko: 144.75,
      ur: 144.44,
      ny: 148.45,
    },
    cues: [
      {
        id: "front-examine",
        offset: 0,
        end: 8,
        en: "Use the Arclight to inspect the front of each eye.",
        ko: "아크라이트로 양쪽 눈의 앞부분을 살펴봅니다.",
      },
      {
        id: "front-compare",
        offset: 8,
        end: 18,
        en: "Compare the eyes and look for redness, corneal clouding and other visible abnormalities.",
        ko: "양쪽 눈을 비교하며 충혈, 각막 혼탁과 그 밖의 눈에 보이는 이상을 확인합니다.",
        startByLanguage: {
          en: 136.97,
          ko: 137.71,
          ur: 137.11,
          ny: 137.9,
        },
      },
    ],
  },
  {
    art: "front-comparison",
    seconds: 14,
    endByLanguage: {
      en: 161.26,
      ko: 162.66,
      ur: 161.77,
      ny: 164.95,
    },
    cues: [
      {
        id: "front-grey",
        offset: 0,
        end: 6,
        en: "With cataract, one or both pupils may look grey or white.",
        ko: "백내장이 있으면 한쪽 또는 양쪽 동공이 회색이나 흰색으로 보일 수 있습니다.",
      },
      {
        id: "front-other",
        offset: 6,
        end: 14,
        en: "If both pupils look normal, consider other causes too.",
        ko: "두 동공이 정상으로 보이면 다른 원인도 고려하세요.",
        startByLanguage: {
          en: 156.31,
          ko: 157.9,
          ur: 156.6,
          ny: 159.82,
        },
      },
    ],
  },
  {
    art: "pupils-method",
    seconds: 18,
    endByLanguage: {
      en: 183,
      ko: 183,
      ur: 183,
      ny: 183,
    },
    cues: [
      {
        id: "pupil-direct",
        offset: 0,
        end: 9,
        en: "Shine the light into one eye and watch that pupil constrict.",
        ko: "한쪽 눈에 빛을 비추고 그쪽 동공이 수축하는지 보세요.",
      },
      {
        id: "pupil-consensual",
        offset: 9,
        end: 18,
        en: "The other pupil should also constrict. This is the consensual response.",
        ko: "반대쪽 동공도 수축해야 합니다. 이것이 간접 대광반사입니다.",
        startByLanguage: {
          en: 174,
          ko: 174,
          ur: 174,
          ny: 174,
        },
      },
    ],
  },
  {
    art: "pupils-response",
    seconds: 15,
    endByLanguage: {
      en: 197.36,
      ko: 197.86,
      ur: 197.72,
      ny: 197.77,
    },
    cues: [
      {
        id: "pupil-cataract",
        offset: 0,
        end: 6,
        en: "Cataract alone usually leaves the pupil’s response to light normal.",
        ko: "백내장만 있다면 동공은 대개 빛에 정상적으로 반응합니다.",
      },
      {
        id: "pupil-abnormal",
        offset: 6,
        end: 15,
        en: "Refer for a weak or absent response. It may indicate a problem at the back of the eye.",
        ko: "반응이 약하거나 없으면 의뢰하세요. 눈 뒷부분의 문제일 수 있습니다.",
        startByLanguage: {
          en: 188.86,
          ko: 189.36,
          ur: 189.22,
          ny: 189.14,
        },
      },
    ],
  },
  {
    art: "reflex-method",
    seconds: 24,
    endByLanguage: {
      en: 218.19,
      ko: 218.53,
      ur: 217.81,
      ny: 221.19,
    },
    cues: [
      {
        id: "reflex-position",
        offset: 0,
        end: 15,
        en: "In a dim room, look through the Arclight from a distance and compare the fundal reflexes.",
        ko: "어두운 방에서 거리를 두고 아크라이트를 통해 양쪽 안저반사를 비교합니다.",
      },
      {
        id: "reflex-observe",
        offset: 15,
        end: 24,
        en: "Look for the brightness, colour and any shadows within each pupil.",
        ko: "동공 안의 반사 밝기와 색, 그림자가 있는지 관찰합니다.",
        startByLanguage: {
          en: 213,
          ko: 213,
          ur: 213,
          ny: 213,
        },
      },
    ],
  },
  {
    art: "reflex-opacity",
    seconds: 6,
    endByLanguage: {
      en: 226.76,
      ko: 226.85,
      ur: 225.85,
      ny: 227.91,
    },
    cues: [
      {
        id: "reflex-opacity",
        offset: 0,
        end: 6,
        en: "These four fundal reflexes can all occur with cataract.",
        ko: "네 가지 모두 백내장에서 볼 수 있는 안저반사입니다.",
      },
    ],
  },
  {
    art: "reflex-comparison",
    seconds: 23,
    endByLanguage: {
      en: 240.69,
      ko: 240.33,
      ur: 241.46,
      ny: 247.03,
    },
    cues: [
      {
        id: "reflex-white",
        offset: 0,
        end: 10,
        en: "A white, unusually pale, absent or asymmetric reflex must not automatically be labelled cataract.",
        ko: "흰색이거나 유난히 창백하거나 없거나 비대칭인 반사를 백내장으로 단정해서는 안 됩니다.",
      },
      {
        id: "reflex-referral",
        offset: 10,
        end: 23,
        en: "Other conditions may cause an abnormal reflex too.",
        ko: "다른 질환도 안저반사 이상을 일으킬 수 있습니다.",
        startByLanguage: {
          en: 236.34,
          ko: 235.62,
          ur: 236.82,
          ny: 238.54,
        },
      },
    ],
  },
  {
    art: "fundoscopy-method",
    seconds: 9,
    endByLanguage: {
      en: 259.3333333333333,
      ko: 259.3333333333333,
      ur: 259.3333333333333,
      ny: 259.3333333333333,
    },
    cues: [
      {
        id: "fundus-close",
        offset: 0,
        end: 9,
        en: "Move closer for fundoscopy, keeping the Arclight aligned with the pupil.",
        ko: "아크라이트를 동공에 맞춘 상태에서 가까이 다가가 안저를 검사합니다.",
      },
    ],
  },
  {
    art: "fundoscopy-examine",
    seconds: 30,
    source: "ophths/DO/03HowtoExamine/2",
    frames: 795,
    endByLanguage: {
      en: 289.05,
      ko: 289.05,
      ur: 289.05,
      ny: 289.05,
    },
    cues: [
      {
        id: "examine-02",
        offset: 0,
        end: 4,
        en: "Start at the optic disc.",
        ko: "시신경유두에서 시작합니다.",
      },
      {
        id: "examine-03",
        offset: 4,
        end: 22.4,
        en: "Follow each of the four main retinal vessel branches. Start at the optic disc, follow one branch, return to the optic disc and then follow the next branch. Repeat this for all four branches.",
        ko: "망막 혈관의 주요 가지 네 개를 따라갑니다. 유두에서 한 가지를 따라간 뒤 유두로 돌아와 다음 가지를 관찰합니다. 네 가지 모두 반복합니다.",
      },
      {
        id: "examine-04",
        offset: 22.6,
        end: 29.05,
        en: "Finish at the macula and fovea, then repeat the examination in the other eye.",
        ko: "황반과 중심와를 마지막으로 보고 반대쪽 눈도 검사합니다.",
      },
    ],
  },
  {
    art: "fundoscopy-comparison",
    seconds: 14,
    endByLanguage: {
      en: 299.04,
      ko: 299.52,
      ur: 301.1,
      ny: 303.39,
    },
    cues: [
      {
        id: "fundus-hazy",
        offset: 0,
        end: 6,
        en: "Cataract may blur or block the view of the fundus.",
        ko: "백내장으로 안저가 흐리거나 보이지 않을 수 있습니다.",
      },
      {
        id: "fundus-abnormal",
        offset: 6,
        end: 14,
        en: "Refer if you see retinal or optic disc abnormalities.",
        ko: "망막이나 시신경유두에 이상이 보이면 의뢰하세요.",
        startByLanguage: {
          en: 294.28,
          ko: 294.88,
          ur: 296.08,
          ny: 296.26,
        },
      },
    ],
  },
];
const lastFrame = (stage) => (stage.frames ?? stage.seconds * 30) - 1;

let clock = 1;
const clips = CATARACT_STAGES.map((stage) => {
  const clip = {
    start: clock,
    end: clock + stage.seconds,
    cueIds: stage.cues.map((cue) => cue.id),
    endByLanguage: stage.endByLanguage,
  };
  clock = clip.end;
  return clip;
});
export const CATARACT_SCROLL_TIMING = {
  folder: "cataract",
  route: "videos",
  languages: Object.keys(CATARACT_LANGUAGES),
  stages: clips.map((clip, i) => [
    [clip.start, 0],
    [clip.end, lastFrame(CATARACT_STAGES[i])],
  ]),
};
// Each cue starts its matching animation at the recorded time, even when a
// translation is longer than the nominal animation. Keep the anatomy symbols
// on the words "front" and "back" in the urgent history example.
const anatomy = {
  en: [2.6, 3.1, 2.8],
  ko: [2.25, 3.15, 2.25],
  ur: [1.95, 2.6, 1.8],
  ny: [3.6, 4.45, 2.6],
};
function timeline(stage, index, language) {
  const { start, endByLanguage } = clips[index];
  // The source uses holds and skips between vessel branches. Preserve
  // its native frames and timing, including the last macula/fovea hold.
  if (stage.art === "fundoscopy-examine") {
    return [
      [0, 0],
      [3.3, 98],
      [4, 98],
      [22.4, 629],
      [22.6, 670],
      [23.6, 700],
      [26.6, 700],
      [26.61, 750],
      [28.1, 794],
      [29.05, 794],
    ].map(([t, frame]) => [start + t, frame]);
  }
  const points = stage.cues.map((cue) => [
    cue.startByLanguage?.[language] ?? start,
    cue.offset * 30,
  ]);
  if (stage.art === "history-urgent") {
    const [front, back, pain] = anatomy[language];
    const second = points[1][0];
    points.splice(1, 0, [start + front, 78], [start + back, 93]);
    points.push([second + pain, 354]);
  }
  const finalFrame = lastFrame(stage);
  const end = endByLanguage[language];
  if (stage.art === "pinhole") {
    // Give the learner a moment after the animation and narration finish.
    points.push([end - 0.35, finalFrame]);
  } else if (stage.art === "pupils-response") {
    // Finish the normal response before the pause and the orange example.
    const [referAt, orangeFrame] = points[1];
    points.splice(1, 0, [referAt - 0.55, orangeFrame - 1]);
  } else if (stage.art === "fundoscopy-method") {
    // Run the 250 source frames at 30 fps. The remaining board frames hold the final pose.
    points.push([start + 249 / 30, 249]);
  }
  points.push([end, finalFrame]);
  return points;
}
const localizedTimelines = Object.fromEntries(
  Object.keys(CATARACT_LANGUAGES).map((language) => [
    language,
    CATARACT_STAGES.map((stage, i) => timeline(stage, i, language)),
  ]),
);
// Retain the Illustrator board numbers when a scene is merged or retired.
export const CATARACT_BOARDS = [
  "intro",
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  14,
  15,
  17,
  18,
  "examine",
  19,
];

export const CATARACT_SCROLL_CONFIG = {
  narrationTimelineByLanguage: localizedTimelines,
  pageId: CATARACT_SCROLL_PAGE,
  label: "Cataract",
  playMode: "stageAutoplay",
  enableReplay: true,
  segmentTextToggleOnTitle: true,
  fitCaptionsInViewport: true,
  repeatSectionShortcut: true,
  strictFrameLockNoFallback: true,
  strictFrameRemountOnBlank: true,
  persistentSettleSnapshotOverlay: true,
  lazyLoadStageAnimations: true,
  lazyInitialStageCount: 1,
  skipRouteImageWarmup: true,
  progressStoragePrefix: "lessonProgress:",
  paths: CATARACT_STAGES.map(
    (_, i) => `/scrolly/conditions/cataract/${CATARACT_BOARDS[i]}/data.json`,
  ),
  stageAspectRatioByFile: CATARACT_STAGES.map(() => "1169 / 1280"),
  sections: CATARACT_SECTIONS,
  getSectionTitle: (title, language) =>
    language === "ko"
      ? CATARACT_SECTION_KOREAN[
          CATARACT_SECTIONS.findIndex((s) => s.title === title)
        ] || title
      : title,
  getSectionShortcutLabel: (language, title) =>
    ({
      ko: title + "\n자세히 알아보기",
      ny: "Dziwani zambiri za\n" + title,
      ur: title + "\nکے بارے میں مزید جانیں",
    })[language] || "Learn more about\n" + title,
  segmentRanges: CATARACT_STAGES.map((s) => [{ from: 0, to: lastFrame(s) }]),
  completionHoldFrameByFile: CATARACT_STAGES.map((s) => lastFrame(s)),
  segmentStartTexts: CATARACT_STAGES.map((s) => s.cues.map((c) => c.en)),
  segmentTextModeByFile: CATARACT_STAGES.map(() => "append"),
  narrationTracks: Object.fromEntries(
    Object.entries(CATARACT_LANGUAGES).map(([lang, { label }]) => [
      lang,
      { label, src: `/narration/cataract/full-animation/${lang}.m4a` },
    ]),
  ),
  narrationClipsByFile: clips,
};
