const rateLimit = require("express-rate-limit");
const { createClient } = require("redis");

let redis;
let connecting;

async function sendRateLimitCommand(...args) {
  if (!redis) {
    redis = createClient({
      url: process.env.REDIS_URL,
      disableOfflineQueue: true,
      commandsQueueMaxLength: 128,
      socket: { connectTimeout: 2000 },
    });
    redis.on("error", () => {
      // Consumers see an unavailable request budget. Keep connection details out of logs.
    });
  }
  if (!redis.isOpen) {
    connecting = redis.connect();
    void connecting.catch(() => {});
  }
  if (!redis.isReady) {
    let timer;
    try {
      await Promise.race([
        connecting,
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("Request limit store unavailable")),
            2000,
          );
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  return redis.sendCommand(args, { abortSignal: AbortSignal.timeout(2000) });
}

// One atomic update sets both the count and its fixed window, even across replicas.
const incrementBudget = `
  local hits = redis.call("INCR", KEYS[1])
  if hits == 1 then redis.call("PEXPIRE", KEYS[1], ARGV[1]) end
  return { hits, redis.call("PTTL", KEYS[1]) }
`;
const refundBudget = `
  local hits = tonumber(redis.call("GET", KEYS[1]) or "0")
  if hits > 1 then redis.call("DECR", KEYS[1])
  elseif hits == 1 then redis.call("DEL", KEYS[1]) end
  return 1
`;

class SharedRequestBudget {
  constructor(scope) {
    this.prefix = "arclight:rate:" + scope + ":";
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  async increment(key) {
    const [totalHits, ttl] = await sendRateLimitCommand(
      "EVAL",
      incrementBudget,
      "1",
      this.prefix + key,
      String(this.windowMs),
    );
    return { totalHits, resetTime: new Date(Date.now() + Math.max(0, ttl)) };
  }

  async decrement(key) {
    await sendRateLimitCommand("EVAL", refundBudget, "1", this.prefix + key);
  }

  async resetKey(key) {
    await sendRateLimitCommand("DEL", this.prefix + key);
  }
}

function sharedRateLimitOptions(scope) {
  if (process.env.NODE_ENV !== "production" || !process.env.REDIS_URL)
    return {};

  return { store: new SharedRequestBudget(scope) };
}

// Limit rejected requests before performing authentication.
const sensitiveRateLimiter = rateLimit({
  ...sharedRateLimitOptions("admin-ip"),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit unauthorised requests before verifying an administrator.
  skipSuccessfulRequests: true,
  message:
    "Too many requests to this sensitive endpoint, please try again after 15 minutes",
  standardHeaders: true,
  legacyHeaders: false,
});

const adminActorRateLimiter = rateLimit({
  ...sharedRateLimitOptions("admin-actor"),
  windowMs: 15 * 60 * 1000,
  max: 120,
  keyGenerator: (req) => req.auth.user,
  standardHeaders: true,
  legacyHeaders: false,
});

function createTelemetryRateLimiter({
  scope,
  max = 15,
  message = "Too many telemetry writes from this IP, please slow down.",
} = {}) {
  return rateLimit({
    ...sharedRateLimitOptions(scope),
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.telemetryWriteAllowed !== true,
    handler: (req, res, next, options) => {
      res.status(options.statusCode).json({
        error: "rate_limited",
        message,
      });
    },
  });
}

function createApiReadRateLimiter({ max, message }) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next, options) => {
      res.status(options.statusCode).json({
        error: "rate_limited",
        message,
      });
    },
  });
}

const telemetryProfileRateLimiter = createTelemetryRateLimiter({
  scope: "profile",
  max: 15,
  message: "Too many profile updates from this IP, please try again later.",
});

const telemetryRefreshRateLimiter = createTelemetryRateLimiter({
  scope: "refresh",
  max: 15,
  message: "Too many refresh updates from this IP, please try again later.",
});

const trackingRateLimiter = createTelemetryRateLimiter({
  scope: "tracking",
  max: 15,
  message: "Too many tracking writes from this IP, please try again later.",
});

const offlineManifestRateLimiter = createApiReadRateLimiter({
  max: 60,
  message: "Too many offline manifest requests. Please try again later.",
});

const appVersionRateLimiter = createApiReadRateLimiter({
  max: 120,
  message: "Too many version requests. Please try again later.",
});

const locationLookupRateLimiter = createApiReadRateLimiter({
  max: 30,
  message: "Too many location requests. Please try again later.",
});

function createDownloadRateLimiter(scope, limit) {
  return rateLimit({
    ...sharedRateLimitOptions("download-" + scope),
    windowMs: 60_000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res, _next, options) =>
      res.status(options.statusCode).json({ error: "rate_limited" }),
  });
}

module.exports = {
  createDownloadRateLimiter,
  sharedRateLimitOptions,
  adminActorRateLimiter,
  appVersionRateLimiter,
  locationLookupRateLimiter,
  offlineManifestRateLimiter,
  sensitiveRateLimiter,
  telemetryProfileRateLimiter,
  telemetryRefreshRateLimiter,
  trackingRateLimiter,
};
