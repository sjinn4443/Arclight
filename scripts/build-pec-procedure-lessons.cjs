// Run from the repository root. See docs/pec-procedure-lessons.md for the source dubs.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { renderStage } = require("./lib/pec-procedure-art.cjs");

const root = path.resolve(__dirname, "..");
process.chdir(root);
const ffmpeg =
  process.env.FFMPEG ||
  "tmp/fundal-narration-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe";
const urDir = process.env.PEC_UR_DUBS || "tmp/urdu-mp4-batch";
const nyDir = process.env.PEC_NY_DUBS || "tmp/chichewa-mp4-batch";
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "arclight-pec-"));
const encode = (...args) =>
  execFileSync(
    ffmpeg,
    ["-hide_banner", "-loglevel", "error", "-y", ...args.map(String)],
    { maxBuffer: 32 * 1024 * 1024 },
  );
const json = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
const catalogue = {
  clean_eye: [
    "lidHygiene",
    "lid-hygiene-clean",
    "Clean an Eye",
    "1.Cleananeye",
  ],
  warm_compress: [
    "lidHygiene",
    "lid-hygiene-compress",
    "Warm Compress",
    "2.Warmcompress",
  ],
  irrigate_eye: [
    "eyeIrrigation",
    "eye-irrigation",
    "Irrigate an Eye",
    "3.Irrigateaneye",
  ],
  remove_eyelashes: [
    "eyelashRemoval",
    "eyelash-removal",
    "Remove In-turning Eyelashes",
    "5.RemoveEyeLash",
  ],
  remove_foreign_body: [
    "foreignBodyRemoval",
    "foreign-body-removal",
    "Remove a Corneal Foreign Body",
    "4.ForeignBodyRemoval",
  ],
  instil_medication: [
    "dropsOintment",
    "drops-ointment",
    "Instil Eye Drops and Ointment",
    "6.InstileyedropsNointment",
  ],
  guide_sight_loss: [
    "sightLossGuidance",
    "sight-loss-guidance",
    "Guide a Person with Sight Loss",
    "11.GuideBlindPerson",
  ],
};
const sourceVoices = {
  en: "Original PEC English narration",
  ko: "Microsoft Heami Desktop",
  ur: "Original PEC Urdu dub",
  ny: "Original PEC Chichewa dub (MMS)",
};
const cueSheets = require("./assets/pec-procedures/source-cues.json");
const labels = { en: "English", ko: "한국어", ur: "اردو", ny: "Chichewa" };
const headings = Object.fromEntries(
  fs
    .readFileSync("scripts/assets/pec-procedures/headings.txt", "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const [sourceText, ko, ur, ny] = line.split(" | ");
      return [sourceText, { sourceText, translations: { ko, ur, ny } }];
    }),
);
const hash = (file) =>
  require("node:crypto")
    .createHash("sha256")
    .update(fs.readFileSync(file))
    .digest("hex");
function readStoryboard() {
  const lessons = {};
  let stages, title;
  for (const raw of fs
    .readFileSync("scripts/assets/pec-procedures/storyboard.txt", "utf8")
    .split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("@ ")) stages = lessons[line.slice(2)] = [];
    else if (line.startsWith("[")) {
      title = line.slice(1, -1);
    } else {
      const [art, en, ko] = line.split(" | ");
      if (!art || !en || !ko) throw Error("Incomplete storyboard row: " + line);
      if (art.startsWith("+")) {
        if (stages.at(-1)?.title !== title)
          throw Error("Missing stage for " + art);
        stages.at(-1).rows.push({ art: art.slice(1), en, ko });
      } else stages.push({ title, rows: [{ art, en, ko }] });
    }
  }
  return lessons;
}
function stamp(s) {
  return new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
}
function dub(dir, id, lang) {
  return path.join(dir, "procedure-" + id + "." + lang);
}
const frameTime = (n) => Math.round(n * 1000) / 1000;
async function build(key, stages) {
  const [route, slug, title, stem] = catalogue[key];
  const id = stem.split(".")[0],
    source = "public/videos/Workshop/PEC/" + stem + "_720p.mp4";
  const sceneDir = "public/scrolly/eyeprocedures/" + slug;
  const delivery = "public/narration/" + slug + "/full-animation";
  fs.mkdirSync(delivery, { recursive: true });
  const ur = dub(urDir, id, "ur"),
    ny = dub(nyDir, id, "ny");
  const sourceCues = cueSheets[key];
  const rows = stages.flatMap((stage) => stage.rows);
  if (rows.length !== sourceCues.length)
    throw Error("Dub cue count for " + title);
  const first = sourceCues[0].sourceStart;
  const clean = key === "clean_eye";
  const languages = clean
    ? require("../public/narration/front-of-eye/full-animation/script.json")
        .languages
    : null;
  const voices = clean
    ? Object.fromEntries(
        Object.keys(labels).map((lang) => [lang, languages[lang].voice]),
      )
    : sourceVoices;
  // Keep the film times for provenance. Synthesised speech has its own clock.
  const bounds = [0];
  for (const c of sourceCues)
    bounds.push(
      frameTime(clean ? bounds.at(-1) + c.seconds : c.sourceEnd - first),
    );
  const cues = rows.map(({ en, ko }, i) => ({
    id: key + "-" + (i + 1),
    start: clean ? bounds[i] : frameTime(sourceCues[i].sourceStart - first),
    end: bounds[i + 1],
    en,
    ko,
    ur: sourceCues[i].ur,
    ny: sourceCues[i].ny,
  }));
  const duration = cues.at(-1).end;
  const script = {
    schemaVersion: 1,
    title,
    sourceVideo: "/" + source.slice(7),
    sourceStart: first,
    durationSeconds: duration,
    defaultLanguage: "en",
    languages: Object.fromEntries(
      Object.entries(voices).map(([lang, voice]) => [
        lang,
        clean ? languages[lang] : { label: labels[lang], voice },
      ]),
    ),
    cues,
  };
  script.videoTitleCues = stages
    .filter((stage, i) => i === 0 || stages[i - 1].title !== stage.title)
    .map((stage) => {
      if (!headings[stage.title])
        throw Error("Missing heading translations for " + stage.title);
      return headings[stage.title];
    });
  script.timedCues = Object.fromEntries(
    Object.keys(voices).map((lang) => [
      lang,
      cues.map((c) => ({
        id: c.id,
        start: c.start,
        end: c.end,
        text: c[lang],
      })),
    ]),
  );
  json(delivery + "/script.json", script);
  const artOnly = process.argv.includes("--art-only");
  if (clean && !artOnly) {
    execFileSync(
      process.env.PYTHON || "python",
      [
        "scripts/generate-fundal-narration.py",
        "--script",
        delivery + "/script.json",
        "--work-dir",
        "tmp/clean-eye-narration",
        "--public-dir",
        delivery,
        "--artifacts-dir",
        ".codex-artifacts/clean-eye",
        "--asset-stem",
        "clean-eye",
        "--skip-review-video",
        "--ffmpeg",
        ffmpeg,
      ],
      { stdio: "inherit" },
    );
  } else if (!artOnly) {
    for (const [lang, input] of [
      ["en", source],
      ["ur", ur + ".m4a"],
      ["ny", ny + ".m4a"],
    ]) {
      encode(
        "-ss",
        first,
        "-i",
        input,
        "-vn",
        "-t",
        duration,
        "-af",
        "apad",
        "-ac",
        1,
        "-ar",
        16000,
        "-c:a",
        "aac",
        "-b:a",
        "16k",
        "-movflags",
        "+faststart",
        delivery + "/" + lang + ".m4a",
      );
    }
    const koDir = path.join(scratch, key);
    fs.mkdirSync(koDir);
    execFileSync("powershell.exe", [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      "scripts/render-pec-korean.ps1",
      "-ScriptFile",
      delivery + "/script.json",
      "-OutputFolder",
      koDir,
    ]);
    const rate = 24000;
    const mix = Buffer.alloc(Math.round(duration * rate) * 2);
    for (const c of cues) {
      const file = path.join(koDir, c.id + ".wav");
      const readPcm = (speed) =>
        encode(
          "-i",
          file,
          "-af",
          "silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse,atempo=" +
            speed,
          "-ac",
          1,
          "-ar",
          rate,
          "-f",
          "s16le",
          "pipe:1",
        );
      let pcm = readPcm(1);
      if (!pcm.length) throw Error("Empty Korean cue " + c.id);
      const slot = c.end - c.start - 0.09;
      const speed = pcm.length / (2 * rate * slot);
      if (speed > 1.35)
        throw Error(
          "Shorten Korean cue " + c.id + " (" + speed.toFixed(2) + "x)",
        );
      if (speed > 1) pcm = readPcm(speed + 0.015);
      if (pcm.length > (c.end - c.start) * rate * 2)
        throw Error("Korean speech exceeds " + c.id);
      pcm.copy(mix, Math.round(c.start * rate) * 2);
    }
    const pcmFile = path.join(koDir, "track.pcm");
    fs.writeFileSync(pcmFile, mix);
    encode(
      "-f",
      "s16le",
      "-ac",
      1,
      "-ar",
      rate,
      "-i",
      pcmFile,
      "-ar",
      16000,
      "-c:a",
      "aac",
      "-b:a",
      "16k",
      "-movflags",
      "+faststart",
      delivery + "/ko.m4a",
    );
  }
  const manifest = {
    schemaVersion: 1,
    durationSeconds: duration,
    script: "script.json",
    tracks: {},
  };
  for (const [lang, voice] of Object.entries(voices)) {
    fs.writeFileSync(
      delivery + "/" + lang + ".vtt",
      "WEBVTT\n\n" +
        cues
          .map(
            (c) =>
              c.id +
              "\n" +
              stamp(c.start) +
              " --> " +
              stamp(c.end) +
              "\n" +
              c[lang] +
              "\n",
          )
          .join("\n"),
    );
    const file = delivery + "/" + lang + ".m4a";
    manifest.tracks[lang] = {
      src: lang + ".m4a",
      captions: lang + ".vtt",
      voice,
      bytes: fs.statSync(file).size,
      sha256: hash(file),
    };
    if (lang === "ny") manifest.tracks[lang].modelLicense = "CC-BY-NC-4.0";
  }
  json(delivery + "/manifest.json", manifest);
  let index = 0;
  const timeline = [];
  const sources = new Set([source]);
  const usedImages = new Set();
  for (const [s, stage] of stages.entries()) {
    const entries = stage.rows.map((row) => ({ ...row, ...cues[index++] }));
    timeline.push([
      stage.title,
      entries[0].start,
      entries.at(-1).end,
      entries.map((c) => c.id),
    ]);
    const render = clean ? require("./lib/clean-eye-art.cjs") : renderStage;
    await render({
      stage: s + 1,
      entries,
      sceneDir,
      sources,
      usedImages,
    });
  }
  // Discard superseded generated atlases and numbered walking poses.
  const imagesDir = path.join(sceneDir, "images");
  for (const file of fs.readdirSync(imagesDir)) {
    if (
      (/^stage-\d+-[a-z_]+-\d+-\d{3}\.webp$/.test(file) ||
        /^guidance-(?:walk|cross|steps|elbow|door|narrow)-\d+\.webp$/.test(
          file,
        )) &&
      !usedImages.has(file)
    )
      fs.unlinkSync(path.join(imagesDir, file));
  }
  json(sceneDir + "/provenance.json", {
    sourceVideo: script.sourceVideo,
    sourceStart: first,
    sourceHashes: Object.fromEntries(
      Array.from(sources).map((file) => [file.slice(7), hash(file)]),
    ),
    stages: stages.map((stage, i) => ({
      title: stage.title,
      sourceStart:
        sourceCues[cues.findIndex((c) => c.id === timeline[i][3][0])]
          .sourceStart,
      sourceEnd:
        sourceCues[cues.findIndex((c) => c.id === timeline[i][3].at(-1))]
          .sourceEnd,
      art: stage.rows.map((r) => r.art),
    })),
  });
  return { key, route, slug, title, stages: timeline };
}
async function main() {
  const board = readStoryboard(),
    lessons = [];
  const only = process.argv
    .find((a) => a.startsWith("--lesson="))
    ?.split("=")[1];
  if (only && !board[only]) throw Error("Unknown lesson " + only);
  const existing = only
    ? (await import("../public/js/pecProcedureTimeline.js")).procedureTimeline
    : [];
  for (const [key, stages] of Object.entries(board)) {
    if (only && only !== key) {
      lessons.push(existing.find((l) => l.key === key));
      continue;
    }
    console.log("Building " + key);
    lessons.push(await build(key, stages));
  }
  fs.writeFileSync(
    "public/js/pecProcedureTimeline.js",
    "// Generated by scripts/build-pec-procedure-lessons.cjs\nexport const procedureTimeline = " +
      JSON.stringify(lessons, null, 2) +
      ";\n",
  );
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => fs.rmSync(scratch, { recursive: true, force: true }));
