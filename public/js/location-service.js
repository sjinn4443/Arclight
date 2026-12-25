/**
 * @fileoverview This file manages location services, including IP-based geolocation,
 * precise browser geolocation, reverse geocoding, and updating UI elements related to location.
 * It also handles caching of location data and dispatching location update events.
 */

// ---------- Constants ----------
const GEO_CACHE_KEY = "profileGeo";
const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// LocalStorage key used by the app for user-selected location
const LS_KEY_USER_LOCATION = "userLocation";
function locationText(key, fallback) {
  return window.I18N?.t?.(`i18nExtra.${key}`, fallback) || fallback;
}

function confirmPreciseLocationDisclosure() {
  const existing = document.getElementById("preciseLocationConsentOverlay");
  existing?.remove();

  return new Promise((resolve) => {
    const overlay = document.createElement("div");
    overlay.id = "preciseLocationConsentOverlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "preciseLocationConsentTitle");
    overlay.setAttribute("aria-describedby", "preciseLocationConsentText");

    const modal = document.createElement("div");
    modal.className = "guest-modal precise-location-consent";

    const title = document.createElement("h2");
    title.id = "preciseLocationConsentTitle";
    title.className = "guest-modal__title";
    title.textContent = locationText(
      "location_precise_title",
      "Share precise location?",
    );

    const body = document.createElement("p");
    body.id = "preciseLocationConsentText";
    body.className = "guest-modal__text";
    body.textContent = locationText(
      "location_precise_disclosure",
      "With your permission, this device sends your precise coordinates directly to BigDataCloud to name the area. Arclight does not send or store those coordinates on its server.",
    );

    const actions = document.createElement("div");
    actions.className = "precise-location-consent__actions";
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "precise-location-consent__cancel";
    cancel.textContent = locationText("location_precise_cancel", "Cancel");
    const accept = document.createElement("button");
    accept.type = "button";
    accept.className =
      "guest-modal__cta btn-primary precise-location-consent__continue";
    accept.textContent = locationText("location_precise_continue", "Continue");
    actions.append(cancel, accept);
    modal.append(title, body, actions);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const finish = (accepted) => {
      document.removeEventListener("keydown", onKeydown);
      overlay.remove();
      resolve(accepted);
    };
    const onKeydown = (event) => {
      if (event.key === "Escape") finish(false);
    };
    cancel.addEventListener("click", () => finish(false), { once: true });
    accept.addEventListener("click", () => finish(true), { once: true });
    document.addEventListener("keydown", onKeydown);
    accept.focus();
  });
}

// ---------- Classification ----------
function classifyCountry(iso2) {
  if (!iso2) return "MI";
  const HI = new Set([
    "UK",
    "US",
    "CA",
    "DE",
    "FR",
    "SE",
    "NO",
    "DK",
    "NL",
    "FI",
    "AU",
    "NZ",
    "JP",
    "KR",
    "SG",
    "IE",
    "CH",
    "AT",
    "BE",
    "LU",
    "IS",
    "IT",
    "ES",
    "PT",
  ]);
  const LI = new Set([
    "AF",
    "CF",
    "SO",
    "SS",
    "ML",
    "NE",
    "TD",
    "BI",
    "CD",
    "ET",
    "LR",
    "MG",
    "MW",
    "MZ",
    "NI",
    "PK",
    "SL",
    "SY",
    "UG",
    "YE",
    "ZM",
  ]);
  const VLI = new Set(["SS", "SO", "YE"]);
  if (VLI.has(iso2)) return "VLI";
  if (LI.has(iso2)) return "LI";
  if (HI.has(iso2)) return "HI";
  return "MI";
}

// ---------- Storage ----------
function withoutCoordinates(data) {
  const filtered = { ...data };
  for (const key of ["lat", "lon", "latitude", "longitude"])
    delete filtered[key];
  return filtered;
}

function readStoredLocation(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    if (!data || typeof data !== "object") return null;
    if (!["lat", "lon", "latitude", "longitude"].some((name) => name in data))
      return data;
    const filtered = withoutCoordinates(data);
    if (filtered.isPrecise || filtered.source === "gps")
      filtered.area =
        [filtered.city, filtered.country].filter(Boolean).join(", ") || null;
    try {
      localStorage.setItem(key, JSON.stringify(filtered));
    } catch {
      // A blocked storage write still permits a safe value for this read.
    }
    return filtered;
  } catch {
    return null;
  }
}
function _readCache() {
  return readStoredLocation(GEO_CACHE_KEY);
}
function _writeCache(data) {
  try {
    localStorage.setItem(
      GEO_CACHE_KEY,
      JSON.stringify(withoutCoordinates(data)),
    );
  } catch {
    void 0;
  }
}
function getCachedGeo() {
  const data = _readCache();
  if (!data) return null;
  // If a precise location was set, always return it regardless of TTL
  if (data.isPrecise) return data;
  // Otherwise, apply TTL for non-precise (IP-based) data
  if (!data.ts || Date.now() - data.ts > GEO_CACHE_TTL_MS) return null;
  return data;
}

// ---------- Reverse geocode (BigDataCloud, no key) ----------
async function reverseGeocode(lat, lon, lang = "en") {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=${encodeURIComponent(lang)}`;
  const r = await fetch(url, { method: "GET" });
  if (!r.ok) throw new Error("reverse geocode failed");
  const d = await r.json();

  const city = d.city || d.principalSubdivisionLocality || null;
  const region = d.principalSubdivision || d.region || null;
  const area = [...new Set([city, region, d.countryCode].filter(Boolean))].join(
    ", ",
  );

  return {
    area,
    // fields expected elsewhere in the code:
    countryName: d.countryName,
    countryCode: d.countryCode,
    city,
    locality: d.locality ?? null,
    principalSubdivisionLocality: d.principalSubdivisionLocality ?? null,
    region: d.principalSubdivision || d.region || null,
    raw: d,
  };
}

// ---------- Core: initialize from IP (and refine if lat/lon present) ----------
export async function initializeLocation() {
  // 1) Check for a previously saved precise location
  const rawCached = _readCache();
  if (rawCached?.isPrecise) {
    dispatchLocationUpdated(rawCached);
    return rawCached;
  }

  // 2) If no precise location, seed from the server-side IP lookup
  try {
    const res = await fetch("/api/location/ip", {
      credentials: "same-origin",
    });
    if (!res.ok) throw new Error("ip lookup failed");
    const info = await res.json();

    const iso2 = (
      info && (info.countryCode || info.country)
        ? String(info.countryCode || info.country)
        : "GB"
    ).toUpperCase();
    // Make a readable country name from ISO2 (e.g., "GB" -> "United Kingdom")
    let countryName = String(info?.countryName || "").trim() || null;
    try {
      countryName ||= new Intl.DisplayNames(["en"], { type: "region" }).of(
        iso2,
      );
    } catch {
      countryName ||= iso2;
    }

    const payload = {
      iso2, // "GB"
      country: countryName || iso2,
      city: null,
      area: null,
      classification: classifyCountry(iso2),
      ts: Date.now(),
    };

    _writeCache(payload);
    dispatchLocationUpdated(payload);
    return payload; // <-- important: return the object you just saved/dispatched
  } catch {
    // 3) Fallback (no IP info)
    const fallback = {
      iso2: "GB",
      country: "United Kingdom",
      city: null,
      area: null,
      classification: "HI",
      ts: Date.now(),
    };
    _writeCache(fallback);
    dispatchLocationUpdated(fallback);
    return fallback;
  }
}

// ---------- Precise browser geolocation path (ONE definition) ----------
export async function refineWithBrowserLocation() {
  if (!(await confirmPreciseLocationDisclosure())) return null;
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.warn("geolocation unsupported");
      return resolve(null);
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        let reverse = null;
        try {
          reverse = await reverseGeocode(lat, lon); // BigDataCloud
        } catch (e) {
          console.warn("Reverse geocode failed", e);
        }

        const saved = _readCache() || {};

        // ISO2 from reverse (preferred) or saved cache, then convert to readable name
        const iso2 = (reverse?.countryCode || saved.iso2 || "GB").toUpperCase();

        let countryName;
        try {
          countryName =
            new Intl.DisplayNames(["en"], { type: "region" }).of(iso2) || iso2;
        } catch {
          countryName = iso2;
        }

        // Prefer reverse-geocoded locality for city; fall back to saved city
        const merged = {
          ...saved,
          iso2,
          country: reverse?.countryName || countryName, // prefer BigDataCloud’s full name
          city: reverse?.city || saved.city || null, // prefer reverse geocoded city
          area: reverse?.area ?? saved.area ?? null, // Use the detailed area from reverseGeocode
          classification: classifyCountry(iso2),
          ts: Date.now(),
          isPrecise: true, // Mark this as a precise, user-confirmed location
        };

        _writeCache(merged);
        document.dispatchEvent(
          new CustomEvent("location:updated", { detail: merged }),
        );
        resolve(merged);
      },
      (_) => {
        console.warn("Browser geolocation denied/failed", _);
        resolve(null);
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 0 },
    );
  });
}

// ---------- Read helpers for UI ----------
export function getCurrentCountryCode() {
  const data = _readCache(); // Directly read from localStorage
  return data?.iso2 || "GB";
}
export function getCurrentCountryName() {
  const data = _readCache(); // Directly read from localStorage
  return data?.country || data?.iso2 || "GB";
}
export function getCurrentArea() {
  const data = _readCache(); // Directly read from localStorage
  return data?.area || data?.city || null; // Prefer area, then city
}
export function getCurrentClassification() {
  return getCachedGeo()?.classification || null;
}

// ---------- Event dispatcher ----------
export function dispatchLocationUpdated(detail) {
  document.dispatchEvent(new CustomEvent("location:updated", { detail }));
}

// ===== Precise Location Flow =====

// Set UI busy state (e.g., disable button, show spinner)
function setUIBusy(isBusy) {
  const btn = document.querySelector(
    '#checkLocationBtn, [data-action="checklocation"]',
  );
  if (!btn) return;
  btn.disabled = !!isBusy;
  btn.dataset.loading = isBusy ? "1" : "0"; // if you style [data-loading="1"] as a spinner

  // Add/remove animation classes
  if (isBusy) {
    btn.classList.add("checking-location");
  } else {
    btn.classList.remove("checking-location");
  }
}

// Update the UI elements that display location information.
// This function now also handles making the profile location visible and highlighting it.
export function updateLocationUI(area, from = "gps") {
  const nodes = [
    document.querySelector("#ipLocationText"),
    document.querySelector('[data-role="ip-location-text"]'),
    document.querySelector(".ip-location .text"),
    document.querySelector("#locationText"),
    document.querySelector("#profileLocation"), // Target the menu label element
  ].filter(Boolean);

  const displayArea = normaliseAreaForDisplay(area) || "Location unavailable";
  const profileDisplay = formatProfileLocationDisplay(area);

  nodes.forEach((n) => {
    if (n.id === "profileLocation") {
      n.removeAttribute("data-i18n");
      n.setAttribute("data-i18n-skip", "");
      n.textContent = profileDisplay;
    } else {
      n.textContent = displayArea;
    }
    // Ensure the profile location becomes visible if the HTML hid it
    if (n.id === "profileLocation") {
      n.style.visibility = "visible";
    }
  });

  // Tiny inline feedback toast
  const toast = document.createElement("span");
  toast.textContent = from === "gps" ? " ✓ updated" : " ✓";
  toast.style.marginLeft = "6px";
  toast.style.opacity = "0.85";
  // Append toast to the first valid node found
  if (nodes.length > 0) {
    nodes[0].appendChild(toast);
    setTimeout(() => toast.remove(), 1500);
  }

  // Highlight the profile location briefly on successful GPS update
  if (from === "gps" && area) {
    const profileLocationEl = document.querySelector("#profileLocation");
    if (profileLocationEl) {
      profileLocationEl.classList.add("highlighted");
      setTimeout(() => {
        profileLocationEl.classList.remove("highlighted");
      }, 1000); // Highlight for 1 second
    }
  }
}

// Safe wrapper to store the latest user-selected location
function saveUserLocationToLocalStorage({ area, city, country, source }) {
  try {
    const payload = {
      area,
      city,
      country,
      source, // 'gps' | 'ip'
      ts: Date.now(),
    };
    localStorage.setItem(LS_KEY_USER_LOCATION, JSON.stringify(payload));
  } catch {
    void 0;
  }
}

// Main entry when user clicks "Check Location"
export async function handleCheckLocationClick() {
  try {
    setUIBusy(true);

    // 1) Get precise GPS
    const coords = await requestPreciseLocation();
    if (!coords) return;

    // 2) Reverse-geocode to a readable area
    const { area, countryCode, countryName, city } = await reverseGeocode(
      coords.latitude,
      coords.longitude,
    );

    saveUserLocationToLocalStorage({
      area,
      city,
      country: countryName,
      source: "gps",
    });

    const prev = _readCache() || {};
    const iso2 = (countryCode || prev.iso2 || "GB").toUpperCase();

    let countryDisplayName;
    try {
      countryDisplayName =
        new Intl.DisplayNames(["en"], { type: "region" }).of(iso2) || iso2;
    } catch {
      countryDisplayName = iso2;
    }

    const precise = {
      ...prev,
      iso2,
      country: countryName || countryDisplayName, // prefer BigDataCloud’s full name
      city: city || prev.city || null, // prefer reverse geocoded city
      area: area ?? prev.area ?? null, // Use the detailed area from reverseGeocode
      classification: classifyCountry(iso2),
      ts: Date.now(),
      isPrecise: true, // persist as the authoritative, user-confirmed location
    };

    _writeCache(precise);
    document.dispatchEvent(
      new CustomEvent("location:updated", { detail: precise }),
    );

    // 5) Update the visible UI immediately
    updateLocationUI(area, "gps");

    // 6) Mark button as used and fade it out
    markPreciseLocationButtonUsed();
  } catch (err) {
    console.error("checklocation failed:", err);
    updateLocationUI("Unable to get precise location");
  } finally {
    setUIBusy(false);
  }
}

const LS_KEY_PRECISE_BTN_USED = "preciseLocationButtonUsed";

function markPreciseLocationButtonUsed() {
  try {
    localStorage.setItem(LS_KEY_PRECISE_BTN_USED, "1");
  } catch {
    /* noop */
  }

  const btn = document.querySelector("#checkLocationBtn");
  if (!btn) return;

  btn.classList.add("fading-out");
  // After fade, remove from layout
  setTimeout(() => {
    btn.classList.add("is-hidden");
  }, 420);
}

// Event listener for the "Check Location" button
document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.matches('#checkLocationBtn, [data-action="checklocation"]')) {
    e.preventDefault();
    handleCheckLocationClick();
  }
});

// ---------- Helper to request precise browser location ----------
async function requestPreciseLocation() {
  if (!("geolocation" in navigator)) {
    throw new Error("Geolocation not supported");
  }
  if (!(await confirmPreciseLocationDisclosure())) return null;
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      (err) => reject(err),
      {
        enableHighAccuracy: true,
        timeout: 15000, // 15s
        maximumAge: 0,
      },
    );
  });
}

// ---- Hydrate the menu label from cache on load (prefer precise) ----
function hydrateProfileLocationFromCache() {
  try {
    const userLoc = readStoredLocation(LS_KEY_USER_LOCATION);
    const profGeo = _readCache();

    // Prefer the most recent precise/user-confirmed area, then any cached area/city
    const area =
      (profGeo?.isPrecise && profGeo?.area) ||
      userLoc?.area ||
      profGeo?.area ||
      profGeo?.city ||
      null;
    const iso = (profGeo?.iso2 || profGeo?.countryCode || "").toUpperCase();
    const region =
      profGeo?.region ||
      profGeo?.state ||
      profGeo?.admin1 ||
      profGeo?.admin ||
      null;
    const label = [area, region, iso].filter(Boolean).join(", ");

    if (label) {
      updateLocationUI(label, "cache"); // Use 'cache' to indicate source
    }

    // If a precise location was already saved, hide the button
    if (
      profGeo?.isPrecise ||
      localStorage.getItem(LS_KEY_PRECISE_BTN_USED) === "1"
    ) {
      const btn = document.querySelector("#checkLocationBtn");
      btn?.classList.add("is-hidden");
    }
  } catch (e) {
    console.error("Failed to hydrate profile location from cache:", e);
    /* noop */
  }
}

// Clear coordinates stored by earlier versions as soon as this module loads.
readStoredLocation(LS_KEY_USER_LOCATION);
_readCache();

// Run hydrate once the DOM is ready
document.addEventListener("DOMContentLoaded", hydrateProfileLocationFromCache);

// Also listen for app-wide location updates to refresh the menu label if needed
document.addEventListener("location:updated", (e) => {
  const newest = e?.detail;
  if (!newest) return;
  const area = newest.area || newest.city || null;
  const region =
    newest.region || newest.state || newest.admin1 || newest.admin || null;
  const iso = (newest.iso2 || newest.countryCode || "").toUpperCase();
  const label = [area, region, iso].filter(Boolean).join(", ");
  if (label) {
    // Use 'event' to indicate source, or 'cache' if it's from profileGeo.isPrecise
    const source = newest.isPrecise ? "cache" : "event";
    updateLocationUI(label, source);
  }
});

function formatProfileLocationDisplay(area) {
  const displayArea = normaliseAreaForDisplay(area);
  if (!displayArea) {
    return (
      window.I18N?.t?.(
        "i18nLiteral.Location unavailable",
        "Location unavailable",
      ) || "Location unavailable"
    );
  }
  const areaOnly = displayArea.replace(/^Location:\s*/i, "");
  const template =
    window.I18N?.t?.("i18nLiteral.Location: …", "Location: …") || "Location: …";
  return /…|\.\.\./.test(template)
    ? template.replace(/…|\.\.\./, areaOnly)
    : `${template} ${areaOnly}`;
}

function normaliseAreaForDisplay(area) {
  if (!area) return area;
  // Swap trailing ", GB" or standalone "GB" to "UK"
  return area.replace(/,\s*GB\b/g, ", UK").replace(/\bGB\b/g, "UK");
}
