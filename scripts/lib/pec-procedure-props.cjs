// Stand-alone pieces that can be positioned independently of the original PDF figures.
// Each drawing uses a 160 by 130 view box and an upper-left light source.
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, stroke, width = 3) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const rect = (x, y, w, h, r, fill) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const oval = (x, y, rx, ry, fill) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const paper = "#faf7e9",
  aqua = "#90cbd2",
  glass = "#dae9e8",
  metal = "#a9b9bc",
  dark = "#405959",
  skin = "#b67437";
const jug =
  path("M25 35L11 22Q17 19 35 23Q57 14 102 23L99 100Q68 116 35 104Z", glass) +
  path("M33 61Q64 71 100 57L98 98Q67 110 38 101Z", aqua) +
  line("M103 33Q146 24 135 63Q132 80 104 83", metal, 9) +
  oval(67, 25, 34, 7, "#bad5d6") +
  line("M43 38L48 88", "#fff", 3);
const syringe =
  path("M10 69L36 62V58H113V77H36V74Z", glass) +
  path("M36 66H104V74H36Z", aqua) +
  line("M113 52V83M116 67H145M145 55V80", metal, 5) +
  line("M42 59v7m12 -7v4m12 -4v7m12 -7v4m12 -4v7", dark, 2);
const needle =
  path("M3 70L110 63L110 68Z", "#6a7c81") +
  line("M9 69L110 65", "#eaf0ef", 1.5) +
  path("M105 61L125 55L156 56V74L125 75L105 68Z", "#75aeb7") +
  line("M124 59H154", "#b6dce0", 3);
const fluid =
  rect(52, 17, 57, 9, 4, metal) +
  rect(38, 25, 83, 77, 12, glass) +
  path("M40 55Q75 67 119 51V90Q119 99 111 99H49Q40 99 40 90Z", aqua) +
  rect(60, 46, 38, 22, 3, paper) +
  line("M75 102v8q0 10 18 10h15q12 0 12 -11", metal, 3);
const clock =
  oval(80, 65, 48, 48, dark) +
  oval(80, 65, 43, 43, paper) +
  line("M80 29v5m34 31h-5m-29 35v-5m-35 -30h5", metal, 3) +
  line("M80 38v27l19 12", dark, 5) +
  oval(80, 65, 4, 4, dark);
const ph =
  rect(16, 23, 96, 78, 8, paper) +
  ["#bf754d", "#d2ad58", "#a1b66e", "#639f91", "#647c9a"]
    .map((c, i) => rect(23 + i * 16, 45, 15, 25, 1, c))
    .join("") +
  line("M26 82H99", metal, 3) +
  path("M130 14h13l-6 100h-13Z", "#f2ead5") +
  path("M125 91h13l-1 23h-13Z", "#a1b66e");
const speculum =
  line(
    "M37 33Q48 19 58 36L73 69Q84 95 95 95Q110 94 116 79L129 49Q133 37 122 33L110 31",
    metal,
    5,
  ) +
  line("M35 30l-9 16q-2 7 5 10l10 3 10-18ZM108 29l-5 19 16 6 8-17Z", dark, 3);
const lamp =
  rect(18, 105, 124, 10, 5, metal) +
  rect(94, 42, 6, 63, 2, dark) +
  line("M80 41h32q8 0 8 7v43q0 7 -12 7h-16", metal, 5) +
  line("M86 54h31M87 84q12 9 25 0", dark, 4) +
  path("M18 66l31-20 11 13-33 20Z", dark) +
  line("M49 69l12 35M25 77l-5 22", metal, 6);
const glove =
  path(
    "M39 109L29 86L19 72Q16 64 22 63Q25 62 37 72L24 37Q22 30 27 28Q31 26 34 33L48 59L39 23Q38 17 43 16Q48 15 50 22L60 54L57 16Q58 9 64 10Q68 10 69 19L73 53L76 25Q77 18 82 19Q87 20 86 28L85 63Q87 68 92 60L100 48Q106 42 110 47Q113 50 109 57L97 82Q92 92 79 102L80 111Z",
    "#98c4cd",
  ) + path("M36 101l44-8 4 19-44 8Z", "#679ea9");
const tap =
  path("M20 27h56v13H56v12H37V36H20Z", metal) +
  line("M57 27V14m-14 0h28", dark, 5) +
  [36, 44, 52].map((x) => line(`M${x} 57l-5 23`, aqua, 3)).join("") +
  path(
    "M6 94Q39 94 55 81L78 65Q84 63 86 67Q87 71 73 83L100 75Q108 73 110 77Q111 80 104 83L76 96Q64 102 47 104L10 115Z",
    skin,
  ) +
  oval(65, 83, 5, 4, paper) +
  oval(76, 77, 3, 3, paper);
const record =
  rect(33, 12, 94, 109, 7, "#785e43") +
  rect(39, 18, 82, 96, 3, paper) +
  rect(58, 11, 44, 12, 4, metal) +
  line("M51 40h51m-51 16h54m-54 17h36m-36 17h52", "#aab6b2", 3);
const pen =
  path("M23 92L119 24l8 12-95 68-18 6Z", "#b99047") +
  path("M14 110l9-18 9 12Z", "#d7bb8a") +
  path("M14 110l4-8 5 5Z", dark);
const leaflet =
  path("M14 28l43-8 41 8 46-9v85l-45 9-42-9-43 9Z", paper) +
  line("M57 20v83m41-75v85", metal, 2) +
  oval(76, 54, 14, 10, "#8cb0b4") +
  line("M23 44l24-4m-24 17l24-4m63-13l22-4m-23 18l23-5m-23 19l23-5", metal, 3);
const mirror =
  oval(89, 52, 37, 45, metal) +
  oval(89, 52, 31, 38, glass) +
  line("M77 89l-11 30", dark, 9) +
  line("M71 54l30-31m-20 40l24-25", "#fff", 3);
const chair =
  path("M56 17q0-8 9-8h54q8 0 7 10l-9 53H53Z", "#74948e") +
  path("M35 72h82l-3 11H32Z", "#4b6e68") +
  line("M37 84l-7 37m78-38l6 37M45 74V53h21m42 20V51h18", dark, 5);
const cane =
  line("M102 11q12-5 12 8l-69 98", paper, 6) +
  line("M65 90l-12 17", "#c34944", 6) +
  line("M89 56l-12 18", "#c34944", 6) +
  line("M45 116l-2 4", dark, 6);
const sharps =
  rect(35, 36, 91, 79, 10, "#e0ab45") +
  rect(30, 27, 100, 16, 5, "#bf7741") +
  oval(80, 34, 24, 4, "#674e3a") +
  path("M61 82l19-29 20 29Z", paper) +
  line("M80 63v10m0 4v1", dark, 3);
const stream =
  path(
    "M0 3Q44 18 86 66Q108 90 156 111L153 118Q108 103 80 72Q39 25 0 9Z",
    "#96d4dc",
  ) + line("M8 8Q55 32 84 68Q111 98 150 110", "#daf5f3", 2);
const lens =
  path("M24 45Q76 76 134 44Q111 98 64 78Q40 69 24 45Z", "#bfdde0") +
  line("M25 45Q80 73 133 44", "#729da6", 3);
const pillow = path(
  "M6 38Q4 23 20 24Q75 36 137 21Q154 17 155 32L149 100Q149 111 135 108Q76 98 23 111Q7 113 9 98Z",
  glass,
);
const pip =
  path("M26 56h23l48 19-6 13-50-18Z", metal) +
  oval(103, 87, 20, 20, dark) +
  oval(103, 87, 13, 13, "#89c1ca");
const ring =
  oval(80, 65, 23, 21, "#af754a") +
  oval(80, 65, 14, 12, "#bd9874") +
  oval(78, 64, 7, 6, "#705845");
const chairBrake =
  rect(49, 50, 49, 12, 4, metal) +
  oval(73, 81, 21, 21, dark) +
  oval(73, 81, 12, 12, metal) +
  line("M89 68l17-27", "#b27a47", 7);
const badge =
  rect(36, 12, 89, 106, 6, paper) +
  rect(59, 8, 43, 11, 4, metal) +
  line("M63 39h36m-18-16v33", "#528a88", 8) +
  line("M50 73h59m-59 15h45", metal, 3);
const finger =
  path(
    "M480 129L175 107L89 81Q72 78 57 71L17 56Q9 52 11 46Q13 40 23 43L65 53L52 43Q48 39 51 35Q54 31 62 34L85 44Q94 47 101 58L177 77L480 97Z",
    skin,
  ) + path("M14 46q3-3 10 0l7 4-3 5-12-4Z", "#e7ba94");
const probe =
  path("M18 66L38 53H137Q146 53 147 62V74Q146 83 135 83H38Z", dark) +
  rect(47, 57, 60, 17, 4, "#354446") +
  rect(111, 57, 23, 14, 3, "#84b5be");
const pocket =
  path("M4 39Q78 84 155 38Q86 109 4 39Z", "#c98378") +
  line("M6 40Q79 84 153 39", "#e7a79a", 3);
const mask =
  path("M31 44Q80 19 126 44V78Q81 113 32 78Z", "#94c7cd") +
  line("M31 48Q0 35 17 65l15 10m94-27q32-15 18 15l-17 12", paper, 3) +
  line("M42 49q40 17 73-1m-73 15q39 20 72-1", "#cbe4e3", 3);
const saline =
  rect(47, 19, 68, 12, 3, metal) +
  path(
    "M54 31H109v8q15 5 16 18v47q0 9-9 9H47q-10 0-10-9V57q0-13 17-18Z",
    glass,
  ) +
  rect(40, 66, 82, 32, 2, "#88b7b9") +
  line("M67 82h28m-14-9v18", paper, 4);
const towel =
  path("M19 35l106-17 22 79-110 18Z", "#eee8d8") +
  line("M31 89l108-18m-106 23l108-18", "#a3bdbe", 3);
const tick = line("M34 68l30 28 65-65", "#538a79", 11);
const corneaSection =
  path(
    "M0 111Q28 89 43 60Q55 34 78 25Q91 20 108 28Q128 39 159 60V128H0Z",
    "#e8ddd3",
  ) +
  path(
    "M40 66Q62 26 84 28Q108 28 128 47Q105 40 87 43Q64 43 40 66Z",
    "#b8d9da",
  ) +
  line("M7 104Q31 86 46 55Q61 28 82 24Q100 19 128 42l31 18", "#82aaa9", 2) +
  line("M53 43q11-12 24-14", paper, 2);
const haze =
  oval(80, 65, 35, 25, "#b5c1bc") +
  oval(80, 64, 25, 18, "#d3d9cb") +
  oval(74, 60, 12, 8, "#e3e3d1");
const bloodLevel = path("M33 70Q80 108 128 69Q81 82 33 70Z", "#973e32");
const swing =
  line("M21 89Q45 39 119 48", paper, 5) + path("M113 34l23 17-27 8Z", paper);
const handle =
  oval(80, 65, 48, 48, paper) +
  oval(80, 65, 42, 42, "#b08d6e") +
  rect(63, 38, 11, 53, 4, dark) +
  line("M68 55h34", metal, 5);
const scaleCard =
  rect(9, 12, 143, 106, 8, paper) +
  ["#bb7963", "#d29c66", "#c8b96c", "#92aa77", "#628e8d", "#638296"]
    .map((c, i) => rect(16 + i * 21, 40, 20, 39, 1, c))
    .join("") +
  line("M24 94h109", metal, 2);
const phStrip =
  path("M4 9l10 1 131 102-7 10Z", "#faf3d7") +
  path("M4 9l10 1 23 17-8 9Z", "#a1b66e");
const doorLeaf =
  path("M0 1H145V302H0Z", "#a68461") + oval(15, 165, 4, 4, paper);
const tangent =
  line("M6 76h128", "#638d88", 2) + path("M133 68l18 8-18 7Z", "#638d88");
const detail = line(
  "M11 43V18h24m91 0h23v25m0 43v24h-23m-91 0H11V86",
  paper,
  3,
);
const whiteLevel = path("M33 69L128 69Q81 104 33 69Z", "#e8d9a9");
const peakedIris = path(
  "M61 53q4-17 21-10l26-15-16 24q5 14-7 21-20 7-24-8Z",
  "#201e15",
);
const cornealVeil =
  path(
    "M20 60Q41 26 76 28Q120 26 144 62Q117 94 79 92Q40 96 20 60Z",
    "#c9d4d1",
  ) + oval(80, 60, 33, 29, "#bccac6");
module.exports = {
  whiteLevel,
  peakedIris,
  cornealVeil,
  scaleCard,
  phStrip,
  doorLeaf,
  tangent,
  detail,
  corneaSection,
  haze,
  bloodLevel,
  swing,
  handle,
  jug,
  syringe,
  needle,
  fluid,
  clock,
  ph,
  speculum,
  lamp,
  glove,
  tap,
  record,
  pen,
  leaflet,
  mirror,
  chair,
  cane,
  sharps,
  stream,
  lens,
  pillow,
  pip,
  ring,
  chairBrake,
  badge,
  finger,
  probe,
  pocket,
  mask,
  saline,
  towel,
  tick,
};
