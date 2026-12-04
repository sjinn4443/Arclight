#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const {
  IGNORED_DATA_I18N_KEYS,
  ALLOWED_EXACT_ENGLISH_KEYS,
  ALLOWED_EXACT_ENGLISH_PATTERNS,
  LOCALE_SPECIFIC_ALLOWED_EXACT_ENGLISH_KEYS,
  MEDICAL_HOMONYM_RULES,
  MEDICAL_HOMONYM_FORBIDDEN_TERMS,
} = require("./i18n-qa-rules.cjs");

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const TRANSLATION_DIR = path.join(PUBLIC_DIR, "translation");
const VIDEO_SUBTITLE_DIR = path.join(PUBLIC_DIR, "video-subtitles");
const STRICT_ENGLISH = process.argv.includes("--strict-english");
const REPORT_COVERAGE = process.argv.includes("--coverage");

function walk(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, exts, out);
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

function get(obj, dottedPath) {
  if (!obj || !dottedPath) return undefined;

  const parts = String(dottedPath).split(".");
  let current = obj;

  for (let i = 0; i < parts.length; i += 1) {
    if (!current || typeof current !== "object") return undefined;

    const segment = parts[i];
    if (Object.prototype.hasOwnProperty.call(current, segment)) {
      current = current[segment];
      continue;
    }

    let matched = false;
    for (let j = parts.length - 1; j > i; j -= 1) {
      const merged = parts.slice(i, j + 1).join(".");
      if (Object.prototype.hasOwnProperty.call(current, merged)) {
        current = current[merged];
        i = j;
        matched = true;
        break;
      }
    }

    if (!matched) return undefined;
  }

  return current;
}

function getByParts(obj, parts) {
  let current = obj;
  for (const part of parts) {
    if (!current || typeof current !== "object") return undefined;
    current = current[part];
  }
  return current;
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function addI18nSpecKeys(spec, used) {
  String(spec || "")
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .forEach((entry) => {
      const key = entry.split(":")[0]?.trim();
      if (key) used.add(key);
    });
}

function collectUsedI18nKeys() {
  const files = walk(PUBLIC_DIR, [".html", ".js"]);
  const used = new Set();

  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");

    for (const match of src.matchAll(/data-i18n\s*=\s*(["'])(.*?)\1/gs)) {
      addI18nSpecKeys(match[2], used);
    }

    for (const match of src.matchAll(
      /setAttribute\(\s*["']data-i18n["']\s*,\s*["']([^"']+)["']\s*\)/g,
    )) {
      addI18nSpecKeys(match[1], used);
    }
    for (const match of src.matchAll(
      /\.dataset\.i18n\s*=\s*["']([^"']+)["'](?!\s*\+)/g,
    )) {
      addI18nSpecKeys(match[1], used);
    }
  }

  IGNORED_DATA_I18N_KEYS.forEach((key) => used.delete(key));
  return [...used].sort();
}

function collectRuntimeKeys() {
  const used = new Set();
  const scopedHelpers = {
    "cataractCaseQuiz.js": { quizText: "cataractQuiz." },
    "earsContent.js": { text: "" },
    "experimentalMiniAppNotice.js": { noticeText: "i18nExtra." },
    "primaryEarCareWorkshop.js": { t: "primaryEarCareWorkshop." },
  };
  const runtimeFiles = walk(path.join(PUBLIC_DIR, "js"), [".js"]);
  const miniappIntro = path.join(PUBLIC_DIR, "subapp", "miniapp-intro.js");
  if (fs.existsSync(miniappIntro)) runtimeFiles.push(miniappIntro);
  for (const file of runtimeFiles) {
    const source = fs.readFileSync(file, "utf8");
    for (const [, key] of source.matchAll(
      /\bI18N(?:\?\.|\.)t(?:\?\.)?\(\s*["']([\w.]+)["']/g,
    )) {
      used.add(key);
    }
    for (const [helper, prefix] of Object.entries(
      scopedHelpers[path.basename(file)] || {},
    )) {
      const calls = new RegExp(`\\b${helper}\\(\\s*["']([\\w.]+)["']`, "g");
      for (const [, key] of source.matchAll(calls)) used.add(prefix + key);
    }
  }
  return [...used].sort();
}

function collectUnboundLabels(englishDict) {
  const counts = { app: new Map(), miniapp: new Map() };
  for (const file of walk(PUBLIC_DIR, [".html"])) {
    const route = path.relative(PUBLIC_DIR, file);
    if (route !== "index.html" && !/^(html|subapp)[\\/]/.test(route)) continue;
    const labels = route.startsWith("subapp") ? counts.miniapp : counts.app;
    const { window } = new JSDOM(fs.readFileSync(file, "utf8"));
    for (const element of window.document.querySelectorAll("[aria-label]")) {
      if (element.closest('[aria-hidden="true"], [data-i18n-skip]')) continue;
      const label = element
        .getAttribute("aria-label")
        .replace(/\s+/g, " ")
        .trim();
      if (!label || Object.hasOwn(englishDict.i18nLiteral || {}, label))
        continue;
      const specs = element.getAttribute("data-i18n")?.split(";") || [];
      if (
        specs.some(
          (spec) =>
            spec.trim().endsWith(":aria-label") &&
            get(englishDict, spec.trim().slice(0, -":aria-label".length)),
        )
      ) {
        continue;
      }
      if (!labels.has(label)) labels.set(label, new Set());
      labels.get(label).add(route.replaceAll(path.sep, "/"));
    }
    window.close();
  }
  return counts;
}

async function printCoverage(englishDict, localeFiles) {
  const runtimeKeys = collectRuntimeKeys();
  const runtimeSourceGaps = runtimeKeys.filter(
    (key) => typeof get(englishDict, key) !== "string",
  );
  const sourceEntries = collectEnglishStringEntries(englishDict);
  const missingByKey = new Map();
  const placeholderIssues = [];
  let missingRuntimeCount = 0;
  const placeholders = (value) =>
    [...value.matchAll(/(?<!{)\{\{?\s*([\w.-]+)\s*\}\}?/g)]
      .map((match) => match[1])
      .sort()
      .join(",");

  console.log("\n## Dictionary coverage by locale");
  console.log(
    "Locale | Missing or blank English leaves | Missing runtime keys",
  );
  for (const file of localeFiles) {
    const locale = path.basename(file, ".json");
    const dict = loadJson(path.join(TRANSLATION_DIR, file));
    let missing = 0;
    for (const { key, pathParts, source } of sourceEntries) {
      const value = getByParts(dict, pathParts);
      if (source.trim() && (typeof value !== "string" || !value.trim())) {
        missing += 1;
        if (!missingByKey.has(key)) missingByKey.set(key, []);
        missingByKey.get(key).push(locale);
      } else if (
        typeof value === "string" &&
        placeholders(source) !== placeholders(value)
      ) {
        placeholderIssues.push(`${locale}: ${key}`);
      }
    }
    const missingRuntime = runtimeKeys.filter((key) => {
      const value = get(dict, key);
      return typeof value !== "string" || !value.trim();
    }).length;
    missingRuntimeCount += missingRuntime;
    console.log(`${locale} | ${missing} | ${missingRuntime}`);
  }

  console.log(
    `\n## English dictionary gaps (${missingByKey.size} distinct keys)`,
  );
  for (const [key, locales] of missingByKey) {
    console.log(`- ${key}: ${locales.join(", ")}`);
  }
  console.log(
    `\n## Runtime lookups without an English key (${runtimeSourceGaps.length})`,
  );
  runtimeSourceGaps.forEach((key) => console.log(`- ${key}`));
  console.log(`\n## Placeholder mismatches (${placeholderIssues.length})`);
  placeholderIssues.forEach((issue) => console.log(`- ${issue}`));

  for (const [scope, labels] of Object.entries(
    collectUnboundLabels(englishDict),
  )) {
    console.log(
      `\n## Static aria-label text to review in ${scope} (${labels.size})`,
    );
    for (const [label, routes] of labels) {
      console.log(`- ${label}: ${[...routes].join(", ")}`);
    }
  }

  const { NATIVE_LANGUAGE_NAMES } =
    await import("../public/js/language-names.js");
  const localeCodes = Object.keys(NATIVE_LANGUAGE_NAMES);
  let catalogIssues = 0;
  for (const file of [
    "app-video-subtitles.json",
    "childhood-eye-screening.json",
  ]) {
    const catalog = loadJson(path.join(PUBLIC_DIR, "video-localization", file));
    const unavailable = [];
    const missingFiles = new Set();
    const audioLocales = new Set();
    for (const [name, entry] of Object.entries(catalog)) {
      const missing = localeCodes.filter(
        (locale) => !entry.subtitles?.[locale],
      );
      if (missing.length) unavailable.push(`${name}: ${missing.join(", ")}`);
      const variants = Object.entries(entry.audioVariants || {});
      variants.forEach(([locale]) => audioLocales.add(locale));
      for (const url of [
        ...Object.values(entry.subtitles || {}),
        ...variants.map(([, audio]) => audio.src),
      ]) {
        if (
          url?.startsWith("/") &&
          !fs.existsSync(path.join(PUBLIC_DIR, url))
        ) {
          missingFiles.add(url);
        }
      }
    }
    console.log(
      `\n## Video catalog ${file} (${Object.keys(catalog).length} entries)`,
    );
    console.log(
      `- Entries with unavailable subtitle languages: ${unavailable.length}`,
    );
    unavailable.forEach((issue) => console.log(`  - ${issue}`));
    console.log(`- Missing referenced files: ${missingFiles.size}`);
    missingFiles.forEach((url) => console.log(`  - ${url}`));
    console.log(
      `- Audio variant locales: ${[...audioLocales].sort().join(", ")}`,
    );
    catalogIssues += unavailable.length + missingFiles.size;
  }
  return (
    missingByKey.size +
    missingRuntimeCount +
    runtimeSourceGaps.length +
    placeholderIssues.length +
    catalogIssues
  );
}

function isDamagedString(value) {
  const text = String(value ?? "");
  return (
    text.includes("???") || text.includes("\uFFFD") || text.includes("ï¿½")
  );
}

function isAllowedExactEnglish(locale, key, value) {
  const localeRules = LOCALE_SPECIFIC_ALLOWED_EXACT_ENGLISH_KEYS[locale] || [];
  return (
    ALLOWED_EXACT_ENGLISH_KEYS.some((pattern) => pattern.test(key)) ||
    localeRules.some((pattern) => pattern.test(key)) ||
    ALLOWED_EXACT_ENGLISH_PATTERNS.some((pattern) => pattern.test(value))
  );
}

function findMedicalHomonymRules(sourceText) {
  const lower = String(sourceText || "").toLowerCase();
  return MEDICAL_HOMONYM_RULES.filter((rule) => lower.includes(rule.term));
}

function collectEnglishStringEntries(node, pathParts = [], out = []) {
  if (typeof node === "string") {
    out.push({
      key: pathParts.join("."),
      pathParts,
      source: node,
    });
    return out;
  }

  if (!node || typeof node !== "object") return out;

  Object.entries(node).forEach(([key, value]) => {
    collectEnglishStringEntries(value, [...pathParts, key], out);
  });
  return out;
}

function findForbiddenMedicalHomonyms(
  locale,
  sourceText,
  translatedText,
  keyPath,
  options = {},
) {
  const findings = [];
  const source = String(sourceText || "");
  const pathText = String(keyPath || "");
  const value = String(translatedText || "");

  for (const [term, rule] of Object.entries(MEDICAL_HOMONYM_FORBIDDEN_TERMS)) {
    if (rule.sourceExclusionPattern?.test(source)) continue;
    const sourceMatches =
      (rule.sourcePattern && rule.sourcePattern.test(source)) ||
      (rule.sourcePathPattern && rule.sourcePathPattern.test(pathText)) ||
      (options.subtitle &&
        rule.subtitleSourcePattern &&
        rule.subtitleSourcePattern.test(source));

    if (!sourceMatches) continue;

    const forbiddenRules = rule.forbiddenByLocale?.[locale] || [];
    for (const forbiddenPattern of forbiddenRules) {
      if (forbiddenPattern.test(value)) {
        findings.push({
          term,
          pattern: forbiddenPattern.toString(),
        });
      }
    }
  }

  return findings;
}

function collectTranslationMedicalHomonymViolations(
  englishDict,
  localeDict,
  locale,
) {
  const violations = [];
  const entries = collectEnglishStringEntries(englishDict);

  for (const entry of entries) {
    const localeValue = getByParts(localeDict, entry.pathParts);
    if (typeof localeValue !== "string") continue;

    const findings = findForbiddenMedicalHomonyms(
      locale,
      entry.source,
      localeValue,
      entry.key,
    );

    findings.forEach((finding) => {
      violations.push({
        key: entry.key,
        source: entry.source,
        value: localeValue,
        ...finding,
      });
    });
  }

  return violations;
}

function parseVttCues(vttText) {
  return String(vttText || "")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n\r?\n/)
    .flatMap((block) => {
      const lines = block.split(/\r?\n/).filter(Boolean);
      const timingIndex = lines.findIndex((line) => line.includes("-->"));
      if (timingIndex < 0) return [];
      return [
        {
          id: timingIndex > 0 ? lines[timingIndex - 1] : "",
          text: lines.slice(timingIndex + 1).join(" "),
        },
      ];
    });
}

function collectSubtitleMedicalHomonymViolations() {
  if (!fs.existsSync(VIDEO_SUBTITLE_DIR)) return [];

  const violations = [];
  const subtitleFiles = walk(VIDEO_SUBTITLE_DIR, [".vtt"]);
  const englishSubtitleFiles = subtitleFiles.filter(
    (filePath) => path.basename(filePath) === "en.vtt",
  );
  const catalog = loadJson(
    path.join(PUBLIC_DIR, "video-localization", "childhood-eye-screening.json"),
  );
  const fullAnimationDirectories = new Set(
    Object.entries(catalog)
      .filter(([id]) => id.endsWith("FullAnimationVideoPage"))
      .map(([, entry]) =>
        path.dirname(path.join(PUBLIC_DIR, entry.subtitles.en)),
      ),
  );
  englishSubtitleFiles.push(
    ...[...fullAnimationDirectories].map((directory) =>
      path.join(directory, "en.vtt"),
    ),
  );

  for (const englishSubtitlePath of englishSubtitleFiles) {
    if (!fs.existsSync(englishSubtitlePath)) continue;
    const subtitleDir = path.dirname(englishSubtitlePath);
    const relDir = path.relative(PUBLIC_DIR, subtitleDir);
    const sourceCues = parseVttCues(
      fs.readFileSync(englishSubtitlePath, "utf8"),
    );
    const isFullAnimation = fullAnimationDirectories.has(subtitleDir);
    const sourceById = isFullAnimation
      ? new Map(sourceCues.map(({ id, text }) => [id, text]))
      : null;

    sourceCues.forEach(({ text: cueText }, cueIndex) => {
      if (/student-duce/i.test(cueText)) {
        violations.push({
          file: path.relative(ROOT, englishSubtitlePath),
          locale: "en",
          cue: cueIndex + 1,
          source: cueText,
          value: cueText,
          term: "pupil",
          pattern: "/student-duce/i",
        });
      }
    });

    const localeSubtitleFiles = fs
      .readdirSync(subtitleDir)
      .filter((fileName) => fileName.endsWith(".vtt") && fileName !== "en.vtt");

    for (const fileName of localeSubtitleFiles) {
      const locale = fileName.replace(/\.vtt$/i, "").split("-")[0];
      const filePath = path.join(subtitleDir, fileName);
      const targetCues = parseVttCues(fs.readFileSync(filePath, "utf8"));

      targetCues.forEach(({ id, text: targetCue }, cueIndex) => {
        const sourceCue = sourceById
          ? sourceById.get(id) || ""
          : sourceCues[cueIndex]?.text || "";
        const findings = findForbiddenMedicalHomonyms(
          locale,
          sourceCue,
          targetCue,
          relDir,
          { subtitle: true },
        );

        findings.forEach((finding) => {
          violations.push({
            file: path.relative(ROOT, filePath),
            locale,
            cue: cueIndex + 1,
            source: sourceCue,
            value: targetCue,
            ...finding,
          });
        });
      });
    }
  }

  return violations;
}

async function main() {
  const englishPath = path.join(TRANSLATION_DIR, "english.json");
  const englishDict = loadJson(englishPath);
  const usedKeys = collectUsedI18nKeys();
  const missingEnglish = usedKeys.filter(
    (key) => typeof get(englishDict, key) !== "string",
  );
  const englishLiteralKeys = Object.keys(englishDict.i18nLiteral || {}).sort();
  const localeFiles = fs
    .readdirSync(TRANSLATION_DIR)
    .filter(
      (fileName) => fileName.endsWith(".json") && fileName !== "english.json",
    )
    .sort();

  const results = [];

  for (const fileName of localeFiles) {
    const locale = fileName.replace(/\.json$/i, "");
    const dict = loadJson(path.join(TRANSLATION_DIR, fileName));
    const missing = [];
    const missingLiteral = [];
    const damaged = [];
    const exactEnglish = [];
    const medicalHomonym = collectTranslationMedicalHomonymViolations(
      englishDict,
      dict,
      locale,
    );

    for (const key of usedKeys) {
      const englishValue = get(englishDict, key);
      const localeValue = get(dict, key);

      if (
        localeValue == null ||
        (typeof localeValue === "string" && !localeValue.trim())
      ) {
        missing.push(key);
        continue;
      }

      if (typeof localeValue === "string" && isDamagedString(localeValue)) {
        damaged.push({ key, value: localeValue });
      }

      if (
        typeof englishValue === "string" &&
        typeof localeValue === "string" &&
        englishValue.trim() === localeValue.trim() &&
        !isAllowedExactEnglish(locale, key, localeValue)
      ) {
        exactEnglish.push({
          key,
          value: localeValue,
          homonymRules: findMedicalHomonymRules(englishValue),
        });
      }
    }

    for (const key of englishLiteralKeys) {
      const value = dict.i18nLiteral?.[key];
      if (typeof value !== "string" || !value.trim()) {
        missingLiteral.push(key);
      }
    }

    results.push({
      fileName,
      locale,
      missing,
      missingLiteral,
      damaged,
      exactEnglish,
      medicalHomonym,
    });
  }

  const subtitleMedicalHomonym = collectSubtitleMedicalHomonymViolations();
  const missingCount = results.reduce(
    (sum, item) => sum + item.missing.length,
    0,
  );
  const missingLiteralCount = results.reduce(
    (sum, item) => sum + item.missingLiteral.length,
    0,
  );
  const damagedCount = results.reduce(
    (sum, item) => sum + item.damaged.length,
    0,
  );
  const exactEnglishCount = results.reduce(
    (sum, item) => sum + item.exactEnglish.length,
    0,
  );
  const medicalHomonymCount = results.reduce(
    (sum, item) => sum + item.medicalHomonym.length,
    0,
  );

  console.log("Translation QA summary");
  console.log(`Used i18n keys scanned: ${usedKeys.length}`);
  console.log(`Missing English source keys: ${missingEnglish.length}`);
  missingEnglish.forEach((key) => console.log(`- ${key}`));
  console.log(`Missing keys: ${missingCount}`);
  console.log(`Missing literal keys: ${missingLiteralCount}`);
  console.log(`Damaged strings: ${damagedCount}`);
  console.log(`Exact English carry-overs: ${exactEnglishCount}`);
  console.log(`Medical homonym violations: ${medicalHomonymCount}`);
  console.log(
    `Subtitle medical homonym violations: ${subtitleMedicalHomonym.length}`,
  );
  console.log("");
  console.log("Medical homonym rules");
  for (const rule of MEDICAL_HOMONYM_RULES) {
    console.log(`- ${rule.term}: ${rule.guidance}`);
  }

  for (const result of results) {
    if (
      result.missing.length === 0 &&
      result.missingLiteral.length === 0 &&
      result.damaged.length === 0 &&
      result.exactEnglish.length === 0 &&
      result.medicalHomonym.length === 0
    ) {
      continue;
    }

    console.log("");
    console.log(`## ${result.fileName}`);

    if (result.missing.length) {
      console.log(`Missing (${result.missing.length})`);
      result.missing.slice(0, 40).forEach((key) => console.log(`- ${key}`));
    }

    if (result.missingLiteral.length) {
      console.log(`Missing literal (${result.missingLiteral.length})`);
      result.missingLiteral
        .slice(0, 40)
        .forEach((key) => console.log(`- i18nLiteral.${key}`));
    }

    if (result.damaged.length) {
      console.log(`Damaged (${result.damaged.length})`);
      result.damaged
        .slice(0, 20)
        .forEach((entry) =>
          console.log(`- ${entry.key}: ${JSON.stringify(entry.value)}`),
        );
    }

    if (result.exactEnglish.length) {
      console.log(`Exact English (${result.exactEnglish.length})`);
      result.exactEnglish.slice(0, 40).forEach((entry) => {
        console.log(`- ${entry.key}: ${JSON.stringify(entry.value)}`);
        entry.homonymRules.forEach((rule) => {
          console.log(`  rule: ${rule.guidance}`);
        });
      });
    }

    if (result.medicalHomonym.length) {
      console.log(`Medical homonym (${result.medicalHomonym.length})`);
      result.medicalHomonym.slice(0, 40).forEach((entry) => {
        console.log(`- ${entry.key}: ${JSON.stringify(entry.value)}`);
        console.log(`  source: ${JSON.stringify(entry.source)}`);
        console.log(`  term: ${entry.term}; forbidden: ${entry.pattern}`);
      });
    }
  }

  if (subtitleMedicalHomonym.length) {
    console.log("");
    console.log("## video-subtitles");
    console.log(`Medical homonym (${subtitleMedicalHomonym.length})`);
    subtitleMedicalHomonym.slice(0, 80).forEach((entry) => {
      console.log(
        `- ${entry.file} cue ${entry.cue}: ${JSON.stringify(entry.value)}`,
      );
      console.log(`  source: ${JSON.stringify(entry.source)}`);
      console.log(`  term: ${entry.term}; forbidden: ${entry.pattern}`);
    });
  }

  const coverageIssues = REPORT_COVERAGE
    ? await printCoverage(englishDict, localeFiles)
    : 0;

  if (
    coverageIssues > 0 ||
    missingEnglish.length > 0 ||
    missingCount > 0 ||
    missingLiteralCount > 0 ||
    damagedCount > 0 ||
    medicalHomonymCount > 0 ||
    subtitleMedicalHomonym.length > 0 ||
    (STRICT_ENGLISH && exactEnglishCount > 0)
  ) {
    process.exitCode = 1;
  }
}

main();
