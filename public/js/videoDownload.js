import { NATIVE_LANGUAGE_NAMES } from "./language-names.js";

const endpoint = "/api/app/video-download";
const copy = {
  title: "Download video",
  quality: "Download quality",
  low: "Low",
  high: "High",
  original: "Original quality",
  subtitleLanguage: "Subtitle language",
  noSubtitles: "No subtitles",
  save: "Download MP4",
  loading: "Loading download options…",
  preparing: "Preparing MP4…",
  started: "Download started.",
  unavailable:
    "Download options are unavailable. Check your connection and reopen Download video.",
  busy: "The download service is busy. Try again in a moment.",
  failed: "Could not download the MP4. Try again.",
};

function text(key) {
  return window.I18N?.t?.("videoDownload." + key, copy[key]) || copy[key];
}

function caption(key, fallback = copy[key]) {
  const node = document.createElement("span");
  node.dataset.i18n = key.includes(".") ? key : "videoDownload." + key;
  node.textContent = window.I18N?.t?.(node.dataset.i18n, fallback) || fallback;
  return node;
}

const baseLanguage = (language) => language?.toLowerCase().split(/[-_]/)[0];
const languageName = (language) =>
  NATIVE_LANGUAGE_NAMES[baseLanguage(language)] || language;

function getSource(video) {
  if (!video) return "";
  for (const src of [
    video.getAttribute("src"),
    video.currentSrc,
    ...Array.from(video.querySelectorAll("source"), (source) => source.src),
  ]) {
    if (!src) continue;
    const url = new URL(src, document.baseURI);
    if (url.origin === location.origin && /\.mp4$/i.test(url.pathname)) {
      return decodeURIComponent(url.pathname);
    }
  }
  return "";
}

function addSelect(form, id, label, fallback) {
  const wrapper = document.createElement("label");
  const select = document.createElement("select");
  const name = caption(label, fallback);
  name.id = id;
  select.setAttribute("aria-labelledby", id);
  wrapper.append(name, select);
  form.append(wrapper);
  return select;
}

export function createVideoDownloadControl(page, signal) {
  const root = document.createElement("div");
  root.className = "video-download";
  const toggle = document.createElement("button");
  toggle.className = "video-download__button";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/></svg>';
  toggle.append(caption("title"));

  const panel = document.createElement("div");
  panel.id = page.id + "-video-download";
  panel.hidden = true;
  toggle.setAttribute("aria-controls", panel.id);
  const form = document.createElement("form");
  form.hidden = true;
  const quality = addSelect(form, panel.id + "-quality", "quality");
  const audio = addSelect(
    form,
    panel.id + "-narration",
    "videoControls.narrationLanguage",
    "Narration language",
  );
  const subtitles = addSelect(
    form,
    panel.id + "-subtitles",
    "subtitleLanguage",
  );
  const submit = document.createElement("button");
  submit.className = "video-download__button video-download__submit";
  submit.type = "submit";
  submit.append(caption("save"));
  form.append(submit);
  const status = document.createElement("p");
  status.className = "video-download__status";
  status.setAttribute("role", "status");
  panel.append(form, status);
  root.append(toggle, panel);

  let options;
  let loading = false;

  function updateStatus(key) {
    status.textContent = key ? text(key) : "";
  }

  toggle.addEventListener("click", async () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
    if (panel.hidden || submit.disabled || loading) return;
    const video = page.querySelector(
      ".video-container > video, .ear-content-body video",
    );
    const source = getSource(video);
    if (options && options.requestedSource === source) return;
    form.hidden = true;
    loading = true;
    updateStatus("loading");
    try {
      const query = new URLSearchParams({ page: page.id, source });
      const response = await fetch(endpoint + "?" + query, { signal });
      if (!response.ok) throw new Error();
      const available = await response.json();
      options = { ...available, requestedSource: source };
      const previousQuality = quality.value;
      quality.replaceChildren(
        ...options.qualities.map((tier) => new Option(text(tier), tier)),
      );
      if (options.qualities.includes(previousQuality))
        quality.value = previousQuality;
      const choices = options.audio.map(
        (code) => new Option(languageName(code), code),
      );
      if (options.originalAudio) {
        const original =
          window.I18N?.t?.("videoControls.originalAudio", "Original audio") ||
          "Original audio";
        choices.unshift(
          new Option(
            options.originalAudio === "und"
              ? original
              : languageName(options.originalAudio) + " · " + original,
            "original",
          ),
        );
      }
      audio.replaceChildren(...choices);
      const preferred = baseLanguage(
        window.I18N?.getLanguage?.() || document.documentElement.lang,
      );
      const selection = video?.dataset.narrationSelection;
      const activeNarration = selection === "off" ? "original" : selection;
      audio.value =
        choices.find(({ value }) => value === activeNarration)?.value ||
        options.audio.find((code) => baseLanguage(code) === preferred) ||
        options.defaultAudio;
      subtitles.replaceChildren(
        new Option(text("noSubtitles"), "none"),
        ...options.subtitles.map(
          (code) => new Option(languageName(code), code),
        ),
      );
      const currentSubtitle = video?.querySelector("track[default]")?.srclang;
      subtitles.value =
        [currentSubtitle, preferred, options.defaultSubtitle]
          .map(baseLanguage)
          .find((code) => options.subtitles.includes(code)) || "none";
      form.hidden = false;
      updateStatus("");
    } catch {
      options = null;
      if (!signal?.aborted) updateStatus("unavailable");
    } finally {
      loading = false;
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!options || submit.disabled) return;
    submit.disabled = true;
    quality.disabled = true;
    audio.disabled = true;
    subtitles.disabled = true;
    updateStatus("preparing");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: page.id,
          source: options.source,
          quality: quality.value,
          audio: audio.value,
          subtitle: subtitles.value,
        }),
        signal,
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        updateStatus(error.error === "busy" ? "busy" : "failed");
        return;
      }
      const disposition = response.headers.get("Content-Disposition") || "";
      const encodedName = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
      const filename = encodedName
        ? decodeURIComponent(encodedName)
        : /filename="([^"]+)"/i.exec(disposition)?.[1];
      const blob = await response.blob();
      if (signal?.aborted) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || "arclight-video.mp4";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      updateStatus("started");
    } catch {
      if (!signal?.aborted) updateStatus("failed");
    } finally {
      submit.disabled = false;
      quality.disabled = false;
      audio.disabled = false;
      subtitles.disabled = false;
    }
  });

  return root;
}
