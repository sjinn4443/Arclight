const { execFile } = require("node:child_process");
const fs = require("node:fs/promises");
const { existsSync } = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { promisify } = require("node:util");
const { runInNewContext } = require("node:vm");
const { createDownloadRateLimiter } = require("../security/rateLimit.cjs");

const run = promisify(execFile);
const endpoint = "/api/app/video-download";
const qualityTiers = ["low", "high"];
const maxGeneratedBytes = 512 * 1024 * 1024;
const reserveBytes = 256 * 1024 * 1024;
const maxGeneratedDownloads = 2;
const maxTransfers = 6;
const transferTimeoutMs = 10 * 60 * 1000;

const isoLanguages = {
  am: "amh",
  ar: "ara",
  bn: "ben",
  en: "eng",
  es: "spa",
  fa: "fas",
  fr: "fra",
  ha: "hau",
  hi: "hin",
  id: "ind",
  ig: "ibo",
  ko: "kor",
  lg: "lug",
  ln: "lin",
  lo: "lao",
  ne: "nep",
  ny: "nya",
  pt: "por",
  rw: "kin",
  sn: "sna",
  sw: "swa",
  te: "tel",
  ur: "urd",
  yo: "yor",
  zh: "zho",
  zu: "zul",
};

// The browser holds frames at these points in VIDEO_PAGE_SOURCES.
// Direct Ophthalmoscopy also pauses the narration clock until the picture catches up.
const timing = {
  directOphthalmoscopyFullAnimationVideoPage: {
    frames: [
      { at: 46, duration: 3.1 },
      { at: 52.2, duration: 5 },
      { at: 141, duration: 4, resumeAt: 142 },
    ],
    narrationPauses: [
      { at: 55.2, duration: 8.1 },
      { at: 144.95, duration: 3 },
    ],
  },
  binocularIndirectOphthalmoscopyFullAnimationVideoPage: {
    frames: [
      { at: 43.7, duration: 4 },
      { at: 103.6, duration: 7 },
    ],
    narrationPauses: [],
  },
};

function mediaPath(value, allowed) {
  if (typeof value !== "string") return "";
  const relative = value.replace(/^\/+/, "");
  if (
    !allowed.test(relative) ||
    /[\\:\u0000-\u001f]/.test(relative) ||
    relative.split("/").some((part) => !part || /[. ]$/.test(part))
  )
    return "";
  return relative;
}

const videoPath = (value) =>
  mediaPath(value, /^(?:videos|images\/pdf)\/.+\.mp4$/i);
const trackPath = (value) =>
  mediaPath(value, /^(?:narration|video-subtitles)\/.+\.(?:vtt|m4a)$/i);

async function locate(relative, roots) {
  if (!relative) return "";
  for (const root of roots) {
    const filename = path.join(root, relative);
    const stat = await fs.stat(filename).catch(() => null);
    if (stat?.isFile()) return filename;
  }
  return "";
}

async function availableTracks(entries, getPath, roots) {
  return new Map(
    (
      await Promise.all(
        Object.entries(entries || {}).map(async ([code, entry]) => [
          code,
          await locate(trackPath(getPath(entry)), roots),
        ]),
      )
    ).filter(([, filename]) => filename),
  );
}

async function findMedia(candidates, roots) {
  for (const relative of new Set(candidates.filter(Boolean))) {
    const filename = await locate(relative, roots);
    if (filename) return { relative, filename };
  }
  return null;
}

async function getDownload(
  { page, source },
  { localized, appVideos, videoQuality },
  roots,
) {
  const requested = videoPath(source);
  const pageEntry =
    typeof page === "string" && Object.hasOwn(localized, page)
      ? localized[page]
      : null;
  const pagePaths = qualityTiers.map((tier) =>
    videoPath(pageEntry?.localSources?.[tier]),
  );
  const findPair = (relative) =>
    relative &&
    videoQuality.pair(
      "/" + relative.split("/").map(encodeURIComponent).join("/"),
    );
  const candidates = [requested, ...pagePaths];
  const alternatePaths = candidates.flatMap((relative) => {
    const pair = findPair(relative);
    return qualityTiers.map((tier) => videoPath(pair?.[tier]));
  });
  const media = await findMedia([...candidates, ...alternatePaths], roots);
  if (!media) return null;

  const pair = findPair(media.relative);
  const isPageSource = pagePaths.some(
    (relative) =>
      relative === media.relative || (pair && findPair(relative) === pair),
  );
  const [low, high] = pair
    ? qualityTiers.map((tier) => videoPath(pair[tier]))
    : isPageSource
      ? pagePaths
      : [];
  const available =
    low === high
      ? []
      : await Promise.all(
          [low, high].map((relative) => findMedia([relative], roots)),
        );
  const variants = new Map();
  available.forEach((variant, index) => {
    if (variant) variants.set(qualityTiers[index], variant);
  });
  if (!variants.size) variants.set("original", media);

  // Keep language choices tied to the lesson while swapping its MP4 variant.
  const entry =
    (isPageSource && pageEntry) ||
    appVideos[media.relative] ||
    appVideos[low] ||
    appVideos[high] ||
    {};
  const [audio, subtitles] = await Promise.all([
    availableTracks(
      entry.audioVariants,
      (variant) => (typeof variant === "string" ? variant : variant?.src),
      roots,
    ),
    availableTracks(entry.subtitles, (src) => src, roots),
  ]);
  const defaultAudio = entry.defaultAudioLang || "en";
  const originalAudio = !audio.has(defaultAudio) || entry.replaceSourceAudio;
  return {
    ...media,
    variants,
    audio,
    subtitles,
    defaultAudio: audio.has(defaultAudio) ? defaultAudio : "original",
    defaultSubtitle: entry.defaultSubtitleLang || "en",
    originalAudio: originalAudio ? entry.defaultAudioLang || "und" : "",
    timing: isPageSource && Object.hasOwn(timing, page) ? timing[page] : null,
  };
}

function shiftVtt(vtt, pauses) {
  function shift(stamp, isStart) {
    const [seconds, minutes, hours = 0] = stamp
      .split(":")
      .reverse()
      .map(Number);
    const time = hours * 3600 + minutes * 60 + seconds;
    const extra = pauses.reduce(
      (sum, pause) =>
        sum +
        (time > pause.at || (isStart && time === pause.at)
          ? pause.duration
          : 0),
      0,
    );
    const ms = Math.round((time + extra) * 1000);
    return (
      [
        Math.floor(ms / 3600000),
        Math.floor((ms / 60000) % 60),
        Math.floor((ms / 1000) % 60),
      ]
        .map((part) => String(part).padStart(2, "0"))
        .join(":") +
      "." +
      String(ms % 1000).padStart(3, "0")
    );
  }
  return vtt.replace(
    /^((?:\d+:)?\d{2}:\d{2}\.\d{3}) --> ((?:\d+:)?\d{2}:\d{2}\.\d{3})/gm,
    (_, start, end) => shift(start, true) + " --> " + shift(end, false),
  );
}

function appendTimeline(filters, input, cuts, kind) {
  const video = kind === "v";
  const trim = video ? "trim" : "atrim";
  const reset = video ? "setpts=PTS-STARTPTS" : "asetpts=PTS-STARTPTS";
  let start = 0;
  cuts.forEach(({ at, duration, resumeAt }, index) => {
    const pad = video ? "tpad=stop_mode=clone:stop_duration=" : "apad=pad_dur=";
    filters.push(
      "[" +
        input +
        "]" +
        trim +
        "=start=" +
        start +
        ":end=" +
        at +
        "," +
        reset +
        "," +
        pad +
        duration +
        "[" +
        kind +
        index +
        "]",
    );
    start = resumeAt ?? at;
  });
  filters.push(
    "[" +
      input +
      "]" +
      trim +
      "=start=" +
      start +
      "," +
      reset +
      "[" +
      kind +
      cuts.length +
      "]",
  );
  const segments = Array.from(
    { length: cuts.length + 1 },
    (_, i) => "[" + kind + i + "]",
  ).join("");
  filters.push(
    segments +
      "concat=n=" +
      (cuts.length + 1) +
      ":v=" +
      Number(video) +
      ":a=" +
      Number(!video) +
      "[" +
      kind +
      "out]",
  );
  return "[" + kind + "out]";
}

function resolveFfmpeg() {
  const local = path.resolve(
    __dirname,
    "../tmp/fundal-narration-tools/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe",
  );
  return (
    process.env.FFMPEG_PATH ||
    (process.platform === "win32" && existsSync(local) ? local : "ffmpeg")
  );
}

async function createMp4(download, audioCode, subtitleCode, directory, signal) {
  const args = [
    "-nostdin",
    "-hide_banner",
    "-loglevel",
    "error",
    "-protocol_whitelist",
    "file",
    "-threads",
    "2",
    "-i",
    download.filename,
  ];
  const audio = download.audio.get(audioCode);
  if (audio) args.push("-protocol_whitelist", "file", "-i", audio);
  let subtitle = download.subtitles.get(subtitleCode);
  const pauses = download.timing?.narrationPauses || [];
  if (subtitle && pauses.length) {
    const shifted = shiftVtt(await fs.readFile(subtitle, "utf8"), pauses);
    subtitle = path.join(directory, "subtitles.vtt");
    await fs.writeFile(subtitle, shifted);
  }
  if (subtitle) args.push("-protocol_whitelist", "file", "-i", subtitle);

  const filters = [];
  const retimeAudio = Boolean(audio && pauses.length);
  let videoMap = "0:v:0";
  let audioMap = audio ? "1:a:0" : "0:a:0?";
  if (download.timing) {
    videoMap = appendTimeline(filters, videoMap, download.timing.frames, "v");
    if (retimeAudio) audioMap = appendTimeline(filters, audioMap, pauses, "a");
    args.push(
      "-filter_complex_threads",
      "2",
      "-filter_complex",
      filters.join(";"),
    );
  }

  args.push(
    "-map",
    videoMap,
    "-map",
    audioMap,
    "-map_metadata",
    "-1",
    "-map_chapters",
    "-1",
  );
  if (download.timing) {
    args.push(
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "21",
      "-pix_fmt",
      "yuv420p",
      "-threads:v",
      "2",
    );
  } else {
    args.push("-c:v", "copy");
  }
  args.push("-c:a", retimeAudio ? "aac" : "copy");
  const language = (code) => isoLanguages[code.split("-")[0]] || "und";
  if (audio || download.originalAudio !== "und") {
    args.push(
      "-metadata:s:a:0",
      "language=" + language(audio ? audioCode : download.originalAudio),
    );
  }
  if (subtitle) {
    args.push(
      "-map",
      (audio ? 2 : 1) + ":s:0",
      "-c:s",
      "mov_text",
      "-metadata:s:s:0",
      "language=" + language(subtitleCode),
      "-disposition:s:0",
      "default",
    );
  }

  const output = path.join(directory, "video.mp4");
  args.push(
    "-fs",
    String(maxGeneratedBytes),
    "-movflags",
    "+faststart",
    output,
  );
  await run(resolveFfmpeg(), args, {
    signal,
    timeout: 120_000,
    windowsHide: true,
  });
  const { size } = await fs.stat(output);
  if (!size || size >= maxGeneratedBytes)
    throw new Error("Generated download exceeded the size limit");
  return output;
}

function registerVideoDownloads(
  app,
  { staticRoot, serveSplitMedia, logError },
) {
  const roots = serveSplitMedia
    ? [staticRoot, staticRoot + "-media"]
    : [staticRoot];
  const readCatalog = async (name) =>
    JSON.parse(
      await fs.readFile(
        path.join(staticRoot, "video-localization", name + ".json"),
        "utf8",
      ),
    );
  const readVideoQuality = async () => {
    // The generated registry is also loaded as a classic script by the service worker.
    const context = { URL };
    const file = path.join(
      staticRoot,
      "video-localization",
      "video-quality.js",
    );
    runInNewContext(await fs.readFile(file, "utf8"), context, {
      filename: file,
    });
    return context.ArclightVideoQuality;
  };
  let catalog;
  let generated = 0;
  let transfers = 0;
  const metadataRateLimiter = createDownloadRateLimiter("catalog", 60);
  const downloadRateLimiter = createDownloadRateLimiter("transfer", 12);

  function fail(res, status, error) {
    return res.status(status).json({ error });
  }

  async function resolveDownload(input) {
    catalog ||= Promise.all([
      readCatalog("childhood-eye-screening"),
      readCatalog("app-video-subtitles"),
      readVideoQuality(),
    ])
      .then(([localized, appVideos, videoQuality]) => ({
        localized,
        appVideos,
        videoQuality,
      }))
      .catch((error) => {
        catalog = null;
        throw error;
      });
    return getDownload(input, await catalog, roots);
  }

  app.get(endpoint, metadataRateLimiter, async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      const download = await resolveDownload(req.query);
      if (!download) return fail(res, 404, "unavailable");
      return res.json({
        source: "/" + download.relative,
        qualities: [...download.variants.keys()],
        audio: [...download.audio.keys()],
        subtitles: [...download.subtitles.keys()],
        defaultAudio: download.defaultAudio,
        defaultSubtitle: download.defaultSubtitle,
        originalAudio: download.originalAudio,
      });
    } catch (error) {
      logError("[video-download] Could not load media options", error);
      return fail(res, 503, "unavailable");
    }
  });

  app.post(endpoint, downloadRateLimiter, async (req, res) => {
    res.set("Cache-Control", "no-store");
    if (transfers >= maxTransfers) {
      res.set("Retry-After", "15");
      return fail(res, 503, "busy");
    }
    transfers++;
    const input = req.body || {};
    const { audio, subtitle, quality } = input;
    const controller = new AbortController();
    res.once("close", () => controller.abort());
    let directory;
    let hasGenerationSlot = false;
    let transferTimeout;
    try {
      const options = await resolveDownload(input);
      if (controller.signal.aborted) return;
      if (!options) return fail(res, 404, "unavailable");
      const variant =
        quality === undefined ? options : options.variants.get(quality);
      if (!variant) return fail(res, 400, "invalidQuality");
      const download = { ...options, ...variant };
      if (
        !(
          download.audio.has(audio) ||
          (audio === "original" && download.originalAudio)
        ) ||
        !(subtitle === "none" || download.subtitles.has(subtitle))
      )
        return fail(res, 400, "invalidTracks");

      const suffix = [
        audio === "original" ? "" : audio,
        subtitle === "none" ? "" : subtitle,
      ]
        .filter(Boolean)
        .join("-");
      const filename =
        path.basename(download.relative, path.extname(download.relative)) +
        (suffix ? "-" + suffix : "") +
        ".mp4";
      let file = download.filename;
      if (audio !== "original" || subtitle !== "none" || download.timing) {
        if (generated >= maxGeneratedDownloads) {
          res.set("Retry-After", "15");
          return fail(res, 503, "busy");
        }
        generated++;
        hasGenerationSlot = true;
        const tempRoot = os.tmpdir();
        const { bavail, bsize } = await fs.statfs(tempRoot);
        if (
          bavail * bsize <
          reserveBytes + maxGeneratedDownloads * maxGeneratedBytes
        ) {
          res.set("Retry-After", "30");
          return fail(res, 503, "busy");
        }
        directory = await fs.mkdtemp(path.join(tempRoot, "arclight-video-"));
        file = await createMp4(
          download,
          audio,
          subtitle,
          directory,
          controller.signal,
        );
      }
      if (controller.signal.aborted) return;
      transferTimeout = setTimeout(() => res.destroy(), transferTimeoutMs);
      transferTimeout.unref();
      await new Promise((resolve, reject) => {
        res.download(file, filename, { acceptRanges: false }, (error) =>
          error ? reject(error) : resolve(),
        );
      });
    } catch (error) {
      if (controller.signal.aborted) return;
      logError("[video-download] Could not create MP4", error);
      if (!res.headersSent) return fail(res, 503, "failed");
      res.destroy();
    } finally {
      clearTimeout(transferTimeout);
      if (directory)
        await fs
          .rm(directory, { recursive: true, force: true })
          .catch((error) =>
            logError("[video-download] Could not remove temporary MP4", error),
          );
      if (hasGenerationSlot) generated--;
      transfers--;
    }
  });
}

module.exports = { registerVideoDownloads };
