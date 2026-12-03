const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const portraits = new Map();
const silhouettes = new Map();

const fill = (d, colour) => `<path d="${d}" fill="${colour}"/>`;
const curve = (d, colour, width) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const group = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;

async function originalPortraits(sourceDir, sources) {
  const examiner = path.join(sourceDir, "examiner.webp").replaceAll("\\", "/");
  sources.add(examiner);
  sources.add("public/images/pdf/Workshop/CoreExamination/FrontofEye.pdf");
  if (!portraits.has(examiner)) {
    // Use the registered PDF neck and eyes. Removing only the three shirt paths
    // keeps the chin and neckline intact when the standing figure turns right.
    const original = fs.readFileSync(
      path.join(__dirname, "../assets/apply-eye-pad-shield/patient-source.svg"),
      "utf8",
    );
    const head = original.replace(
      /<path data-source-node="(?:811|833|834)"[^>]*\/>/g,
      "",
    );
    const man = await sharp(Buffer.from(head))
      .trim({ threshold: 1 })
      .resize(175)
      .png()
      .toBuffer();
    const woman = await sharp(examiner).resize(360).png().toBuffer();
    const portrait = (bytes, attributes) =>
      `<image ${attributes} href="data:image/png;base64,${bytes.toString("base64")}"/>`;
    portraits.set(examiner, {
      patient: `<g transform="translate(19 5) scale(-1 1)">${portrait(man, 'width="42" height="60.18"')}</g>`,
      guide: `<g transform="translate(-43 5) scale(.50)" clip-path="url(#hair)">${portrait(woman, 'width="240" height="278.57"')}</g>`,
    });
  }
  return portraits.get(examiner);
}

// A continuous trouser silhouette through the knee; the shoe starts inside
// the hem. Coordinates describe the knee and ankle relative to the hip.
function leg(x, y, knee, ankle, cloth, shoe) {
  const [k, h] = knee,
    [a, b] = ankle;
  return group(
    x,
    y,
    fill(
      `M-12 0 Q-14 28 ${k - 8} ${h - 7} Q${k - 7} ${h + 4} ${k - 9} ${h + 12} L${a - 6} ${b} Q${a + 1} ${b + 2} ${a + 7} ${b} L${k + 8} ${h + 10} Q${k + 11} ${h} ${k + 8} ${h - 9} Q11 20 12 1Z`,
      cloth,
    ) +
      group(
        a,
        b,
        fill(
          "M-6 -3Q0 -1 6 -3L8 1Q11 4 17 5Q21 6 21 9Q20 11 15 11L-6 11Q-9 10 -8 7Z",
          shoe,
        ),
      ),
  );
}

// Two tapered, bending limbs. Paint the upper and lower arm as a single
// silhouette so the elbow is continuous even when the forearm turns sharply.
function arm(shoulder, elbow, wrist, colour) {
  const normal = ([x, y], [a, b]) => {
    const length = Math.hypot(a - x, b - y);
    return [(y - b) / length, (a - x) / length];
  };
  const around = ([x, y], [nx, ny], r) => [x + nx * r, y + ny * r].join(" ");
  const upper = normal(shoulder, elbow),
    lower = normal(elbow, wrist);
  const joint = [upper[0] + lower[0], upper[1] + lower[1]];
  const len = Math.hypot(...joint);
  const mid = joint.map((n) => n / len);
  return fill(
    `M${around(shoulder, upper, 7.7)} Q${around(elbow, upper, 7.2)} ${around(elbow, mid, 6.1)} Q${around(elbow, lower, 6.3)} ${around(wrist, lower, 3.4)} L${around(wrist, lower, -3.4)} Q${around(elbow, lower, -5.2)} ${around(elbow, mid, -6.1)} Q${around(elbow, upper, -6.8)} ${around(shoulder, upper, -7.7)}Z`,
    colour,
  );
}

const colours = {
  patient: {
    shirt: "#5c2a14",
    sleeve: "#5c2a14",
    seam: "#432110",
    skin: "#f4caa7",
    farSkin: "#dcaf8b",
    trouser: "#243935",
    farLeg: "#354944",
    shoe: "#27322e",
    farShoe: "#46504a",
  },
  guide: {
    shirt: "#99c0c1",
    sleeve: "#99c0c1",
    seam: "#79a3a5",
    skin: "#b17431",
    farSkin: "#97602d",
    trouser: "#98bfc0",
    farLeg: "#82a9aa",
    shoe: "#f4f1e7",
    farShoe: "#dbd8ce",
  },
};
function looseHand(x, y, colour, angle = 0) {
  return group(
    x,
    y,
    `<g transform="rotate(${angle})">${fill("M-3 -3Q-5 0 -5 5L-6 10Q-6 12 -4 12L-2 8L-2 14Q-1 17 1 16L4 13Q7 8 6 5L3 -2Z", colour)}</g>`,
  );
}

function shirt(isGuide) {
  const c = isGuide ? colours.guide : colours.patient;
  const outline = isGuide
    ? "M-10 49Q-19 52 -25 57Q-33 65 -31 80L-26 99Q-24 110 -25 118L-29 147Q-5 153 23 146L20 120Q18 107 22 94Q26 83 22 72Q19 58 9 54L6 51Z"
    : "M-12 48Q-23 51 -30 58Q-36 66 -34 82L-29 107L-29 146Q-8 154 21 148L23 127Q25 109 23 87Q23 71 15 58L8 52Z";
  return (
    fill(outline, c.shirt) +
    curve(
      isGuide ? "M-28 145Q-4 151 21 145" : "M-28 145Q-8 152 20 146",
      c.seam,
      1,
    )
  );
}
function sleeve(c) {
  return (
    fill(
      "M-17 58Q-26 57 -30 67Q-32 73 -31 82L-29 95Q-20 99 -10 95L-9 77Q-8 65 -12 61Z",
      c.sleeve,
    ) + curve("M-10 74L-10 94Q-16 97 -27 95", c.seam, 1)
  );
}

function figure(isGuide, pose, phase, contact, head) {
  const c = isGuide ? colours.guide : colours.patient;
  const walking = ["walk", "cross", "narrow", "steps"].includes(pose);
  const sign = isGuide ? 1 : -1;
  const stride = walking ? [-1, 0, 1, 0][phase] * sign : 0;
  const pass =
    walking && (phase === 1 || phase === 3) ? (phase === 1 ? sign : -sign) : 0;
  const limb = (far) => {
    const dir = far ? -1 : 1;
    const swing = stride * dir;
    const lifted = pass * dir > 0;
    return leg(
      far ? 8 : -10,
      142,
      [5 + 11 * swing + (lifted ? 9 : 0), 54 - (lifted ? 5 : 0)],
      [
        3 + 25 * swing - (lifted ? 10 : 0),
        112 - (lifted ? 10 : 0) - (swing < 0 ? 3 : 0),
      ],
      far ? c.farLeg : c.trouser,
      far ? c.farShoe : c.shoe,
    );
  };
  const farElbow =
    ["door", "chair"].includes(pose) && isGuide
      ? [26, 106]
      : [16 - 5 * stride, 104];
  const farWrist =
    ["door", "chair"].includes(pose) && isGuide
      ? [49, 122]
      : [25 - 10 * stride, 132];
  const farArm =
    arm([12, 68], farElbow, farWrist, c.farSkin) +
    looseHand(
      ...farWrist,
      c.farSkin,
      ["door", "chair"].includes(pose) && isGuide ? -65 : 0,
    );
  const backSleeve = fill("M7 55Q21 56 25 72L29 87Q23 93 14 92L5 73Z", c.shirt);
  const nearElbow = isGuide ? [-15, 109] : [1, 111];
  const nearWrist = isGuide
    ? pose === "narrow"
      ? [-29, 133]
      : [0, 140]
    : [contact[0] - 7, contact[1] + 2];
  const upperBody =
    shirt(isGuide) +
    arm([-20, 79], nearElbow, nearWrist, c.skin) +
    sleeve(c) +
    head;
  // The thumb lies above the guide's arm, with flexed fingers curled over it.
  const grip = group(
    ...contact,
    fill(
      "M-10 1Q-7 -3 -4 -6L0 -8Q2 -9 3 -7L1 -4L5 -5Q8 -5 8 -3L7 0Q7 3 4 4L-1 6Q-5 7 -9 6Z",
      c.skin,
    ) + curve("M1 2L6 0", "#d1a180", 0.8),
  );
  return (
    limb(true) +
    limb(false) +
    farArm +
    backSleeve +
    upperBody +
    (isGuide
      ? looseHand(...nearWrist, c.skin, pose === "narrow" ? 18 : -8)
      : ["offer", "greeting"].includes(pose)
        ? looseHand(...nearWrist, c.skin)
        : grip)
  );
}

async function guidingPose(pose, phase, sourceDir, sources) {
  const head = await originalPortraits(sourceDir, sources);
  const key = pose + phase;
  if (silhouettes.has(key)) return silhouettes.get(key);
  const guideX = 225,
    guideY = pose === "steps" ? -16 : 0;
  const separate = pose === "offer" || pose === "greeting";
  const patientX = separate ? 123 : pose === "narrow" ? 146 : 154;
  const grip = pose === "narrow" ? [-29, 130] : [-15, 105];
  const art =
    group(
      guideX,
      guideY,
      (pose === "greeting" ? '<g transform="scale(-1 1)">' : "<g>") +
        figure(true, pose, phase, grip, head.guide) +
        "</g>",
    ) +
    group(
      patientX,
      0,
      figure(
        false,
        pose,
        phase,
        separate ? [32, 128] : [guideX - patientX + grip[0], guideY + grip[1]],
        head.patient,
      ),
    );
  const clip =
    '<defs><clipPath id="hair"><path d="M10 4H133V91L111 102L97 106L89 112Q95 149 48 146L13 138Z"/></clipPath></defs>';
  const bytes = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="292" viewBox="20 -20 360 292">${clip}${art}</svg>`,
    ),
    { density: 144 },
  )
    .webp({ lossless: true })
    .toBuffer();
  silhouettes.set(key, bytes);
  return bytes;
}
function setting(pose) {
  const bg =
    '<rect width="640" height="480" fill="#b4ad9d"/><path d="M0 364H640V480H0Z" fill="#928b79"/>';
  if (pose === "kerb")
    return (
      bg +
      '<path d="M0 399h405v19h235v62H0Z" fill="#747a71"/><path d="M405 398v20h235" fill="none" stroke="#d0c7ad" stroke-width="5"/>'
    );
  if (pose === "landing")
    return bg + '<path d="M0 425h120v-17h107v-17h413v89H0Z" fill="#71857c"/>';
  if (pose === "steps")
    return (
      bg +
      '<path d="M0 396h244v-17h115v-18h116v-18h165v137H0Z" fill="#687d78"/>' +
      curve("M160 240v149M341 211v163M484 189v149", "#889790", 5) +
      curve("M140 243l364 -57", "#d4e3dc", 6)
    );
  if (pose === "cross")
    return (
      bg +
      '<path d="M0 365h640v115H0z" fill="#687371"/>' +
      Array.from(
        { length: 5 },
        (_, i) =>
          '<path d="M' + i * 133 + ' 387h57l-30 78h-82Z" fill="#e3e1d5"/>',
      ).join("")
    );
  if (pose === "opening")
    return (
      bg +
      '<path d="M351 368V63h151v305Z" fill="#807b6d" stroke="#615e52" stroke-width="7"/>'
    );
  if (pose === "door" || pose === "narrow")
    return (
      bg +
      '<path d="M351 368V63h151v305" fill="#807b6d" stroke="#615e52" stroke-width="7"/><path d="m489 68 -66 25v267l66 8Z" fill="#a68461"/><circle cx="438" cy="229" r="4" fill="#ddd5b6"/>'
    );
  return bg;
}
module.exports = { guidingPose, setting };
