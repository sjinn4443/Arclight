require("dotenv").config();
const {
  installSafeConsole,
  logServerError,
  sanitizeStructuredLogPayload,
} = require("./security/safe-logging.cjs");

installSafeConsole();

const {
  assertRuntimeConfig,
  resolveTrustProxy,
} = require("./security/runtime-config.cjs");

assertRuntimeConfig();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const fs = require("fs");
const crypto = require("crypto");
const { execSync } = require("child_process");
const { isSubappDevelopmentAsset } = require("./utils/subapp-assets.cjs");
const {
  createAdminAuthenticator,
  createGatewayAuthenticator,
  readReportRoles,
} = require("./security/report-admin-auth.cjs");
const {
  EMERGENCY_MODE_OFF,
  EMERGENCY_MODE_READONLY,
  EMERGENCY_MODE_LOCKDOWN,
  getEmergencyMode,
  writesAllowed,
} = require("./security/emergency-mode.cjs");
const { applyMainAppCsp, applyReportsCsp } = require("./security/csp.cjs");
const {
  appVersionRateLimiter,
  adminActorRateLimiter,
  locationLookupRateLimiter,
  offlineManifestRateLimiter,
  sensitiveRateLimiter,
  telemetryProfileRateLimiter,
  telemetryRefreshRateLimiter,
  trackingRateLimiter,
} = require("./security/rateLimit.cjs");
const {
  injectNonceIntoHtml,
  resolveStaticHtmlFile,
  sendHtmlFileWithNonce,
} = require("./security/html-response.cjs");
const {
  getRequestHost,
  isLocalHost,
  sanitizeTelemetryPayload,
} = require("./security/telemetry-policy.cjs");
const {
  ensureTelemetryState,
  evaluateTelemetryWriteRequest,
} = require("./security/telemetry-guard.cjs");
const { enrichIp } = require("./utils/ipEnricher.cjs");
const {
  collectOfflineAssetManifest,
  createManifestState,
  readOfflineAssetManifest,
} = require("./utils/offline-manifest.cjs");

const prod = process.env.NODE_ENV === "production";
const HOST = process.env.HOST || (prod ? "0.0.0.0" : "127.0.0.1");
const serveDist =
  String(process.env.SERVE_DIST || "").toLowerCase() === "1" ||
  String(process.env.SERVE_DIST || "").toLowerCase() === "true";
const {
  isLocalOnlyLessonAsset,
  canServeLocalLessons,
  renderLocalLessonHtml,
} = require("./utils/local-only-lessons.cjs");
const allowLocalLessons = (req) =>
  canServeLocalLessons(req, { production: prod, serveDist });

function resolveStaticRootDir() {
  const envCandidate = String(
    process.env.STATIC_ROOT_DIR || process.env.BUILD_OUTPUT_DIR || "",
  ).trim();
  if (!envCandidate) {
    return path.join(__dirname, prod || serveDist ? "dist" : "public");
  }
  return path.isAbsolute(envCandidate)
    ? envCandidate
    : path.join(__dirname, envCandidate);
}

const app = express();
app.disable("x-powered-by");

const staticRoot = resolveStaticRootDir();
const rootRobotsPath = path.join(__dirname, "robots.txt");
const rootSitemapPath = path.join(__dirname, "sitemap.xml");

async function resolveOfflineManifestState() {
  let manifest;
  if (prod || serveDist) {
    try {
      manifest = await readOfflineAssetManifest(staticRoot);
    } catch (error) {
      logServerError(
        "[offline-assets] build manifest unavailable; generating once",
        error,
        {},
        { includeStack: false },
      );
    }
  }
  manifest = manifest || (await collectOfflineAssetManifest(staticRoot));
  return createManifestState(manifest);
}

let offlineManifestStatePromise;
function getOfflineManifestState() {
  offlineManifestStatePromise ||= resolveOfflineManifestState();
  return offlineManifestStatePromise;
}

function toIsoDateString(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  const plainOrIsoLike = /^(\d{4}-\d{2}-\d{2})(?:$|[T\s])/.exec(trimmed);
  if (plainOrIsoLike) return plainOrIsoLike[1];

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function parsePositiveInt(value) {
  const raw = String(value ?? "").trim();
  if (!/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function getIsoDateFromMtime(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat || Number.isNaN(stat.mtimeMs)) return null;
    return new Date(stat.mtimeMs).toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

function resolveVersionMetadataFromVersionFile() {
  const candidatePaths = [
    path.join(staticRoot, "version.json"),
    path.join(__dirname, "dist", "version.json"),
    path.join(__dirname, "public", "version.json"),
    path.join(__dirname, "version.json"),
  ];

  let best = null;
  for (const p of candidatePaths) {
    try {
      const raw = fs.readFileSync(p, "utf8");
      const payload = JSON.parse(raw);
      const versionDate = toIsoDateString(payload?.versionDate);
      if (!versionDate) continue;

      const versionSequence =
        parsePositiveInt(
          payload?.versionSequence ??
            payload?.pushNumber ??
            payload?.buildNumber,
        ) || null;

      const value = {
        versionDate,
        versionSequence,
      };
      if (!best) {
        best = value;
        continue;
      }

      const valueSeq = value.versionSequence || 0;
      const bestSeq = best.versionSequence || 0;
      if (value.versionDate > best.versionDate) {
        best = value;
        continue;
      }
      if (value.versionDate === best.versionDate && valueSeq > bestSeq) {
        best = value;
      }
    } catch {
      // Ignore invalid or missing version files.
    }
  }

  return best;
}

function resolveVersionDateFromStaticFiles() {
  const candidatePaths = [
    path.join(staticRoot, "index.html"),
    path.join(staticRoot, "js", "main.js"),
    path.join(staticRoot, "js", "menu.js"),
    path.join(staticRoot, "html", "menu.html"),
  ];

  let latestMs = -1;
  for (const p of candidatePaths) {
    try {
      const stat = fs.statSync(p);
      if (stat.mtimeMs > latestMs) latestMs = stat.mtimeMs;
    } catch {
      // Ignore missing files.
    }
  }

  if (latestMs < 0) return null;
  return new Date(latestMs).toISOString().slice(0, 10);
}

function resolveAppVersionDate(versionMetadataFromFile = null) {
  const envCandidates = [
    process.env.APP_VERSION_DATE,
    process.env.APP_PUSH_DATE,
    process.env.SOURCE_COMMIT_DATE,
    process.env.COMMIT_DATE,
  ];

  for (const candidate of envCandidates) {
    const normalized = toIsoDateString(candidate);
    if (normalized) return normalized;
  }

  if (versionMetadataFromFile?.versionDate) {
    return versionMetadataFromFile.versionDate;
  }

  try {
    const gitIso = execSync("git log -1 --format=%cI", {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
    }).trim();
    const normalized = toIsoDateString(gitIso);
    if (normalized) return normalized;
  } catch {
    // Ignore git lookup errors.
  }

  const staticDate = resolveVersionDateFromStaticFiles();
  if (staticDate) return staticDate;

  const packageDate = getIsoDateFromMtime(path.join(__dirname, "package.json"));
  if (packageDate) return packageDate;

  return null;
}

function resolveVersionSequenceFromGit(versionDate) {
  if (!versionDate) return null;

  try {
    const gitCommitDates = execSync("git log --first-parent --format=%cI", {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
    })
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);

    let count = 0;
    for (const commitIso of gitCommitDates) {
      if (toIsoDateString(commitIso) === versionDate) count += 1;
    }
    return count > 0 ? count : null;
  } catch {
    return null;
  }
}

function resolveAppVersionSequence(
  versionDate,
  versionMetadataFromFile = null,
) {
  const envCandidates = [
    process.env.APP_VERSION_SEQUENCE,
    process.env.APP_PUSH_NUMBER,
  ];

  for (const candidate of envCandidates) {
    const normalized = parsePositiveInt(candidate);
    if (normalized) return normalized;
  }

  const metadataCount =
    versionMetadataFromFile?.versionDate === versionDate
      ? parsePositiveInt(versionMetadataFromFile?.versionSequence)
      : null;

  const gitCount = resolveVersionSequenceFromGit(versionDate);
  if (metadataCount && gitCount) return Math.max(metadataCount, gitCount);
  if (metadataCount) return metadataCount;
  if (gitCount) return gitCount;

  return 1;
}

function resolveCurrentAppVersion() {
  const versionMetadataFromFile = resolveVersionMetadataFromVersionFile();
  const versionDate = resolveAppVersionDate(versionMetadataFromFile);
  const versionSequence = resolveAppVersionSequence(
    versionDate,
    versionMetadataFromFile,
  );
  return { versionDate, versionSequence };
}

const currentAppVersion = Object.freeze(resolveCurrentAppVersion());

function isEnabled(value) {
  return ["1", "true", "yes", "on"].includes(
    String(value || "")
      .trim()
      .toLowerCase(),
  );
}

const DEFAULT_EMERGENCY_MESSAGE =
  "We\u2019re currently performing maintenance. Some features may be unavailable.";

function getEmergencyMessage(mode = getEmergencyMode()) {
  const trimmed = String(process.env.EMERGENCY_MESSAGE || "").trim();
  if (trimmed) return trimmed;
  if (mode === EMERGENCY_MODE_LOCKDOWN) {
    return "Access is temporarily restricted while maintenance is in progress. Please try again later.";
  }
  return DEFAULT_EMERGENCY_MESSAGE;
}

function normalizeClientIp(value) {
  const raw = String(value || "")
    .trim()
    .toLowerCase();
  if (!raw) return "unknown";
  if (raw.startsWith("::ffff:")) return raw.slice(7);
  return raw;
}

function parseAllowedIps(value) {
  return String(value || "")
    .split(",")
    .map((entry) => normalizeClientIp(entry))
    .filter((entry) => entry && entry !== "unknown");
}

function getClientIp(req) {
  return normalizeClientIp(
    req.ip || req.connection?.remoteAddress || "unknown",
  );
}

function isLoopbackClientIp(ip) {
  const value = normalizeClientIp(ip);
  return value === "::1" || value === "127.0.0.1";
}

function getAdminAllowedIps() {
  return parseAllowedIps(process.env.ADMIN_ALLOWED_IPS);
}

function isAdminRoute(req) {
  return [
    /^\/(?:html\/)?reports\.html\/?$/i,
    /^\/api\/dev\/(?:users|ip-locations)\/?$/i,
  ].some((route) => route.test(req.path));
}

function isEmergencyWriteRoute(req) {
  return (
    (req.method === "POST" &&
      (req.path === "/api/app/profile" ||
        req.path === "/api/app/refresh" ||
        req.path === "/track")) ||
    (req.method === "DELETE" && req.path.startsWith("/api/dev/users/")) ||
    !["GET", "HEAD", "OPTIONS"].includes(req.method) ||
    /^\/api\/reminders(?:\/|$)/i.test(req.path)
  );
}

function requestAcceptsHtml(req) {
  if (req.path === "/" || req.path.endsWith(".html")) return true;
  if (path.extname(req.path || "")) return false;
  return req.accepts(["html", "json", "text"]) === "html";
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderNotFoundPage() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Not Found</title>
  </head>
  <body>
    <main>
      <h1>Not Found</h1>
      <p>The requested resource could not be found.</p>
    </main>
  </body>
  </html>`;
}

function getEmergencyPageConfig(mode = getEmergencyMode()) {
  if (mode === EMERGENCY_MODE_LOCKDOWN) {
    return {
      badge: "Restricted Access",
      title: "Arclight Restricted Access",
      heading: "Access to Arclight app is temporarily restricted.",
      backgroundGlow: "rgba(185, 28, 28, 0.12)",
      backgroundStart: "#f6f2ed",
      backgroundEnd: "#eee8df",
      panel: "rgba(255, 255, 255, 0.94)",
      text: "#172033",
      muted: "#536072",
      accent: "#b91c1c",
      border: "rgba(23, 32, 51, 0.08)",
      shadow: "0 30px 90px rgba(23, 32, 51, 0.14)",
      badgeBackground: "rgba(185, 28, 28, 0.1)",
    };
  }

  return {
    badge: "Maintenance",
    title: "Arclight Maintenance",
    heading: "Arclight is temporarily unavailable.",
    backgroundGlow: "rgba(185, 28, 28, 0.11)",
    backgroundStart: "#f7f3ee",
    backgroundEnd: "#efebe4",
    panel: "rgba(255, 255, 255, 0.95)",
    text: "#142033",
    muted: "#536174",
    accent: "#b91c1c",
    border: "rgba(20, 32, 51, 0.08)",
    shadow: "0 32px 90px rgba(20, 32, 51, 0.14)",
    badgeBackground: "rgba(185, 28, 28, 0.1)",
  };
}

function renderEmergencyPage(mode = getEmergencyMode()) {
  const config = getEmergencyPageConfig(mode);
  const message = escapeHtml(getEmergencyMessage(mode));
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${config.title}</title>
    <style>
      :root {
        color-scheme: light;
        --bg-start: ${config.backgroundStart};
        --bg-end: ${config.backgroundEnd};
        --panel: ${config.panel};
        --text: ${config.text};
        --muted: ${config.muted};
        --accent: ${config.accent};
        --border: ${config.border};
        --shadow: ${config.shadow};
        --glow: ${config.backgroundGlow};
        --badge-bg: ${config.badgeBackground};
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        background:
          radial-gradient(circle at 50% 18%, var(--glow), transparent 38%),
          linear-gradient(160deg, var(--bg-start) 0%, var(--bg-end) 100%);
        color: var(--text);
        font-family: Inter, "Segoe UI", Arial, sans-serif;
      }
      main {
        width: min(100%, 638px);
        padding: clamp(32px, 5vw, 42px);
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--panel);
        box-shadow: var(--shadow);
      }
      h1 {
        margin: 0 0 12px;
        max-width: 520px;
        font-size: clamp(2.25rem, 5vw, 3.25rem);
        font-weight: 800;
        line-height: 1.05;
        letter-spacing: 0;
      }
      p {
        margin: 0;
        max-width: 560px;
        color: var(--muted);
        font-size: 1.02rem;
        line-height: 1.7;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 18px;
        padding: 10px 14px;
        border-radius: 999px;
        background: var(--badge-bg);
        color: var(--accent);
        font-size: 0.8rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .dot {
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: currentColor;
      }
    </style>
  </head>
  <body>
    <main>
      <div class="badge"><span class="dot"></span>${config.badge}</div>
      <h1>${config.heading}</h1>
      <p>${message}</p>
    </main>
  </body>
  </html>`;
}

function logStructuredEvent(event, req, extra = {}) {
  const payload = sanitizeStructuredLogPayload({
    ts: new Date().toISOString(),
    event,
    mode: getEmergencyMode(),
    method: req?.method || null,
    path: req?.path || req?.originalUrl || null,
    ip: req ? getClientIp(req) : null,
    host: req ? getRequestHost(req) : null,
    ...extra,
  });
  console.log(JSON.stringify(payload));
}

function sendEmergencyHtml(req, res, mode = getEmergencyMode()) {
  res.status(503);
  res.set("Cache-Control", "no-store");
  res.type("html");
  if (req.method === "HEAD") return res.end();
  return res.send(
    injectNonceIntoHtml(renderEmergencyPage(mode), res.locals?.cspNonce),
  );
}

function sendEmergencyJson(req, res, mode = getEmergencyMode()) {
  res.status(503);
  res.set("Cache-Control", "no-store");
  return res.json({
    error: "security_maintenance",
    message: getEmergencyMessage(mode),
    emergencyMode: mode,
  });
}

function sendEmergencyText(req, res, mode = getEmergencyMode()) {
  res.status(503);
  res.set("Cache-Control", "no-store");
  res.type("text/plain");
  if (req.method === "HEAD") return res.end();
  return res.send(getEmergencyMessage(mode));
}

function isAdminIpAllowed(req) {
  const clientIp = getClientIp(req);
  if (!prod && isLoopbackClientIp(clientIp)) return true;
  const allowedIps = getAdminAllowedIps();
  return allowedIps.includes(clientIp);
}

function configuredHosts(value) {
  return new Set(
    String(value || "")
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
}

const publicIngressHosts = configuredHosts(process.env.APP_ALLOWED_HOSTS);
const reportIngressHosts = configuredHosts(process.env.REPORTS_ADMIN_HOSTS);

function requestIngressHost(req) {
  try {
    const host = new URL("http://" + req.get("host"));
    if (
      host.username ||
      host.password ||
      host.pathname !== "/" ||
      host.search ||
      host.hash
    )
      return "";
    return host.hostname.toLowerCase();
  } catch {
    return "";
  }
}

function requireReportHost(req, res, next) {
  if (
    reportIngressHosts.size &&
    !reportIngressHosts.has(requestIngressHost(req))
  )
    return res.status(404).end();
  next();
}

function requireAdminIp(req, res, next) {
  if (isAdminIpAllowed(req)) return next();
  logStructuredEvent("admin_ip_blocked", req);
  return res.status(403).send("Forbidden.");
}

function emergencyGate(req, res, next) {
  const mode = getEmergencyMode();
  const isRead = req.method === "GET" || req.method === "HEAD";
  if (
    mode === EMERGENCY_MODE_OFF ||
    (isRead && /^\/(?:healthz|readyz)\/?$/i.test(req.path))
  )
    return next();

  logStructuredEvent("emergency_mode_active", req);

  if (mode === EMERGENCY_MODE_READONLY) {
    if (isEmergencyWriteRoute(req)) {
      logStructuredEvent("emergency_block", req, {
        reason: "readonly_write_block",
        responseType: "json",
      });
      return sendEmergencyJson(req, res, mode);
    }
    return next();
  }

  if (isRead && isAdminRoute(req)) return next();

  if (/^\/(?:api(?:\/|$)|track\/?$)/i.test(req.path)) {
    logStructuredEvent("emergency_block", req, {
      reason: `${mode}_api_block`,
      responseType: "json",
    });
    return sendEmergencyJson(req, res, mode);
  }

  if (requestAcceptsHtml(req)) {
    logStructuredEvent("emergency_block", req, {
      reason: `${mode}_html_block`,
      responseType: "html",
    });
    return sendEmergencyHtml(req, res, mode);
  }

  logStructuredEvent("emergency_block", req, {
    reason: `${mode}_asset_block`,
    responseType: "text",
  });
  return sendEmergencyText(req, res, mode);
}

function canDeleteReports(req) {
  if (!writesAllowed() || storage.reportsDeleteAvailable === false)
    return false;
  if (
    isEnabled(process.env.REPORTS_ALLOW_DELETE) &&
    (!prod || req.auth?.permissions.includes("delete"))
  )
    return true;

  if (!prod && isLoopbackClientIp(getClientIp(req))) {
    return isEnabled(process.env.REPORTS_ALLOW_LOCAL_DELETE);
  }

  return false;
}

const PORT = process.env.PORT || (prod ? 8080 : 3000);

app.set("trust proxy", resolveTrustProxy());

const storage = require("./storage/index.cjs");

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    hsts: prod
      ? {
          maxAge: 15552000,
          includeSubDomains: true,
          preload: false,
        }
      : false,
  }),
);
app.use((req, res, next) => {
  res.locals.cspNonce = crypto.randomBytes(16).toString("base64");
  next();
});
app.use((req, res, next) => {
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.set("Permissions-Policy", "geolocation=(self), camera=(), microphone=()");
  next();
});
app.use((req, res, next) => {
  const probe =
    /^(GET|HEAD)$/.test(req.method) &&
    /^\/(?:healthz|readyz)\/?$/i.test(req.path);
  if (publicIngressHosts.size && !probe) {
    const host = requestIngressHost(req);
    if (!publicIngressHosts.has(host) && !reportIngressHosts.has(host))
      return res.status(421).end();
  }
  next();
});
app.use(applyMainAppCsp);
app.use(
  ["/reports.html", "/html/reports.html", "/api/dev"],
  (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    applyReportsCsp(req, res, next);
  },
);
app.use(
  ["/reports.html", "/html/reports.html", "/api/dev"],
  sensitiveRateLimiter,
);
app.use(emergencyGate);
app.use(
  "/api/reminders",
  require("./security/reminder-api.cjs").createReminderRouter(),
);
app.use(express.json({ limit: "100kb" }));
app.use(ensureTelemetryState);
require("./utils/video-download.cjs").registerVideoDownloads(app, {
  staticRoot,
  serveSplitMedia: prod || serveDist,
  logError: logServerError,
});

app.get(
  "/api/app/offline-assets",
  offlineManifestRateLimiter,
  async (req, res) => {
    try {
      const state = await getOfflineManifestState();
      res.set("Cache-Control", prod ? "public, max-age=300" : "no-cache");
      res.set("ETag", state.etag);
      if (req.headers["if-none-match"] === state.etag) {
        return res.status(304).end();
      }
      res.type("application/json");
      return res.send(state.serialized);
    } catch (error) {
      logServerError("[offline-assets] failed to collect static assets", error);
      return res
        .status(500)
        .json({ error: "Failed to collect offline assets" });
    }
  },
);

app.get("/shell-assets.json", async (req, res, next) => {
  if (prod || serveDist) return next();
  try {
    const { manifest } = await getOfflineManifestState();
    const { isPackAsset } = require("./scripts/package-distribution.cjs");
    res.json({
      urls: manifest.urls.filter(
        (url) => !isPackAsset(url) && url !== "/sw.js",
      ),
    });
  } catch (error) {
    next(error);
  }
});

app.use((req, res, next) => {
  if (!isLocalOnlyLessonAsset(req.path)) return next();
  res.set("Cache-Control", "no-store");
  if (!allowLocalLessons(req)) return res.status(404).end();
  next();
});
app.use("/js", express.static(path.join(staticRoot, "js")));
app.use("/favicons", express.static(path.join(staticRoot, "favicons")));
app.get("/robots.txt", (req, res, next) => {
  if (!fs.existsSync(rootRobotsPath)) return next();
  return res.sendFile(rootRobotsPath);
});
app.get("/sitemap.xml", (req, res, next) => {
  if (!fs.existsSync(rootSitemapPath)) return next();
  return res.sendFile(rootSitemapPath);
});

async function initStorageWithRetry() {
  const maxAttempts = 10;
  const baseDelayMs = 1500;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (!writesAllowed()) return;
    try {
      await storage.init();
      console.log(`[storage] init ok (attempt ${attempt})`);
      return;
    } catch (err) {
      lastError = err;
      logServerError("[storage] init failed", err, {
        attempt,
        maxAttempts,
      });
      const delay = baseDelayMs * attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  logServerError(
    "[storage] init failed permanently; continuing without DB-backed telemetry",
    lastError || new Error("storage init failed permanently"),
    { attempts: maxAttempts },
    { includeStack: false },
  );
}

initStorageWithRetry();

function telemetryWriteGuard(req, res, next) {
  const decision = evaluateTelemetryWriteRequest(req);
  res.locals.telemetryWriteDecision = decision;
  req.telemetryWriteAllowed = decision.allowed === true;

  if (decision.allowed) return next();

  if (decision.mode === "silent_skip") {
    if (
      process.env.NODE_ENV === "production" &&
      !isLocalHost(getRequestHost(req))
    ) {
      logStructuredEvent("telemetry_write_skipped", req, {
        reason: decision.reason,
      });
    }
    return next();
  }

  logStructuredEvent("telemetry_write_blocked", req, {
    reason: decision.reason,
  });
  return res.status(403).json({
    error: "telemetry_forbidden",
    reason: decision.reason,
  });
}

app.get("/healthz", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({ ok: true, emergencyMode: getEmergencyMode() });
});

let readinessProbe;
app.get("/readyz", async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!storage.checkReadiness)
    return res.status(503).json({ ok: false, database: "not_configured" });

  if (!readinessProbe) {
    let timer;
    const query = storage.checkReadiness().catch(() => false);
    readinessProbe = Promise.race([
      query,
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(false), 2500);
      }),
    ]);
    void query.finally(() => {
      clearTimeout(timer);
      readinessProbe = null;
    });
  }
  const ok = await readinessProbe;
  return res
    .status(ok ? 200 : 503)
    .json({ ok, database: ok ? "ready" : "unavailable" });
});

app.get("/api/app/version", appVersionRateLimiter, (req, res) => {
  res.set("Cache-Control", "public, max-age=300");
  res.json({
    versionDate: currentAppVersion.versionDate,
    versionSequence: currentAppVersion.versionSequence,
  });
});

app.post(
  "/api/app/profile",
  telemetryWriteGuard,
  telemetryProfileRateLimiter,
  async (req, res) => {
    try {
      const payload = sanitizeTelemetryPayload(req.body || {});
      if (!res.locals.telemetryWriteDecision?.allowed) {
        return res.json({ ok: true, stored: false });
      }

      await storage.saveProfile({
        ...payload,
        profile_id: res.locals.telemetryWriteDecision.subjectId,
      });
      return res.json({ ok: true, stored: true });
    } catch (error) {
      logServerError("[api/app/profile] save failed", error);
      return res.status(500).json({ error: "save failed" });
    }
  },
);

app.post(
  "/api/app/refresh",
  telemetryWriteGuard,
  telemetryRefreshRateLimiter,
  async (req, res) => {
    try {
      const payload = sanitizeTelemetryPayload(req.body || {});
      if (!res.locals.telemetryWriteDecision?.allowed) {
        return res.json({ ok: true, stored: false });
      }

      await storage.bumpRefresh({
        ...payload,
        profile_id: res.locals.telemetryWriteDecision.subjectId,
      });
      return res.json({ ok: true, stored: true });
    } catch (error) {
      logServerError("[api/app/refresh] save failed", error);
      return res.status(500).json({ error: "refresh failed" });
    }
  },
);

app.get("/api/location/ip", locationLookupRateLimiter, async (req, res) => {
  try {
    const result = await enrichIp(getClientIp(req));
    const payload = {
      source: result.source,
      countryCode: result.countryCode,
      countryName: result.countryName,
    };
    res.set("Cache-Control", "no-store");
    return res.json(payload);
  } catch (error) {
    logServerError("[location] lookup failed", error);
    return res.status(500).json({ error: "lookup failed" });
  }
});

const authenticateAdmin = createAdminAuthenticator();
const authenticateGateway = createGatewayAuthenticator();
const reportRoles = readReportRoles();

async function reportAuth(req, res, next) {
  if (prod && !authenticateGateway) {
    logStructuredEvent("admin_auth_failed", req, {
      reason: "mfa_gateway_not_configured",
    });
    return res.status(403).send("Forbidden.");
  }

  const header = req.get("authorization");
  const actor = authenticateGateway
    ? await authenticateGateway(req.get("x-arclight-admin-assertion"))
    : authenticateAdmin(header, isLoopbackClientIp(getClientIp(req)));
  const permissions = actor
    ? reportRoles.get(actor) || (authenticateGateway ? [] : ["read"])
    : [];
  if (actor && permissions.includes("read")) {
    req.auth = { user: actor, permissions };
    const route = req.route.path;
    res.once("finish", () => {
      logStructuredEvent("admin_access", req, {
        path: route,
        actor,
        status: res.statusCode,
      });
    });
    return next();
  }

  logStructuredEvent("admin_auth_failed", req, {
    reason: actor
      ? "missing_role"
      : authenticateGateway
        ? "invalid_assertion"
        : header
          ? "invalid_password"
          : "missing_credentials",
  });
  if (!authenticateGateway)
    res.set("WWW-Authenticate", 'Basic realm="Arclight Dev Dashboard"');
  return res.status(actor ? 403 : 401).send("Authentication required.");
}

const adminAccess = [
  requireReportHost,
  requireAdminIp,
  reportAuth,
  adminActorRateLimiter,
];

app.get("/reports.html", adminAccess, (req, res) => {
  res.set("Cache-Control", "no-store");
  return sendHtmlFileWithNonce(
    req,
    res,
    path.join(__dirname, "reports", "pages", "reports.html"),
  );
});

app.get("/html/reports.html", adminAccess, (req, res) => {
  res.set("Cache-Control", "no-store");
  return sendHtmlFileWithNonce(
    req,
    res,
    path.join(__dirname, "reports", "pages", "legacy-reports.html"),
  );
});

app.get("/api/dev/users", adminAccess, async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    if (storage.reportsReadAvailable === false)
      return res.status(503).json({ error: "reports_database_not_configured" });
    res.set("X-Reports-Delete-Enabled", canDeleteReports(req) ? "1" : "0");
    const rows = await storage.getUsersForDashboard();
    return res.json(rows);
  } catch (error) {
    logServerError("[api/dev/users] read failed", error);
    return res.status(500).json({ error: "read failed" });
  }
});

app.get("/api/dev/ip-locations", adminAccess, async (req, res) => {
  try {
    res.set("Cache-Control", "no-store");
    if (storage.reportsReadAvailable === false)
      return res.status(503).json({ error: "reports_database_not_configured" });
    const rows = await storage.getIpLocationsForDashboard();
    return res.json(rows);
  } catch (error) {
    logServerError("[api/dev/ip-locations] read failed", error);
    return res.status(500).json({ error: "read failed" });
  }
});

app.delete("/api/dev/users/:anonId", adminAccess, async (req, res) => {
  try {
    if (!canDeleteReports(req)) {
      return res.status(403).json({ error: "Reports delete is disabled" });
    }

    const anonId = String(req.params.anonId || "").trim();
    if (!anonId) return res.status(400).json({ error: "Missing anon_id" });

    const deleted = await storage.deleteUserForDashboard(anonId, {
      user: req.auth.user,
      ip: getClientIp(req),
      host: getRequestHost(req),
      environment: process.env.NODE_ENV || "development",
    });

    if (!deleted) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(204).end();
  } catch (error) {
    logServerError("[dev] delete user failed", error);
    return res.status(500).json({ error: "Failed to delete user" });
  }
});

app.use((req, res, next) => {
  if (isSubappDevelopmentAsset(req.path)) return res.status(404).end();
  next();
});

app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();

  const htmlFile = [
    resolveStaticHtmlFile(staticRoot, req.path),
    prod || serveDist
      ? resolveStaticHtmlFile(`${staticRoot}-media`, req.path)
      : null,
  ].find((candidate) => candidate && fs.existsSync(candidate));
  if (!htmlFile) return next();

  return sendHtmlFileWithNonce(req, res, htmlFile, 200, (html) =>
    renderLocalLessonHtml(html, staticRoot, allowLocalLessons(req)),
  );
});

app.use(express.static(staticRoot));
if (prod || serveDist) app.use(express.static(`${staticRoot}-media`));

app.post(
  "/track",
  telemetryWriteGuard,
  trackingRateLimiter,
  async (req, res) => {
    try {
      if (!res.locals.telemetryWriteDecision?.allowed) {
        return res.status(204).end();
      }

      await storage.saveIp(getClientIp(req));
      return res.status(204).end();
    } catch (error) {
      logServerError("[track] save failed", error);
      return res.status(204).end();
    }
  },
);

app.use((req, res) => {
  res.set("Cache-Control", "no-store");

  if (req.path === "/track" || req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Not found" });
  }

  if (requestAcceptsHtml(req)) {
    res.status(404);
    res.type("html");
    if (req.method === "HEAD") return res.end();
    return res.send(renderNotFoundPage());
  }

  res.status(404);
  res.type("text/plain");
  if (req.method === "HEAD") return res.end();
  return res.send("Not found.");
});

let server;
let stopReminders = () => {};
let telemetryCleanup;
if (require.main === module) {
  server = app.listen(PORT, HOST, () => {
    console.log(`Arclight app listening on http://${HOST}:${PORT}`);
    stopReminders =
      require("./utils/practice-reminder-scheduler.cjs").startPracticeReminderScheduler();
    let pruning = false;
    telemetryCleanup = setInterval(
      async () => {
        if (pruning || !writesAllowed()) return;
        pruning = true;
        try {
          await storage.prune();
        } catch (error) {
          logServerError("[storage] scheduled retention cleanup failed", error);
        } finally {
          pruning = false;
        }
      },
      60 * 60 * 1000,
    );
    telemetryCleanup.unref();
  });
}

module.exports = {
  app,
  closeServer: () => {
    stopReminders();
    clearInterval(telemetryCleanup);
    return server?.close();
  },
};
