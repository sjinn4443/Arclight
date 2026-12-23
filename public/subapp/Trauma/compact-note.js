// Shared, local-only referral preview. Patient data lives only in the open dialog.
(function () {
  "use strict";
  const alphabet = new Set(
    Array.from(
      "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ\u00a7¿abcdefghijklmnopqrstuvwxyzäöñüà",
    ),
  );
  const extension = new Set(Array.from("\f^{}\\[~]|€"));

  function measure(text) {
    const chars = Array.from(text);
    const gsm = chars.every((c) => alphabet.has(c) || extension.has(c));
    const limit = gsm ? 160 : 70;
    const units = chars.map((c) =>
      gsm ? (extension.has(c) ? 2 : 1) : c.length,
    );
    const total = units.reduce((a, b) => a + b, 0);
    const capacity = total <= limit ? limit : gsm ? 153 : 67;
    let parts = total ? 1 : 0;
    let used = 0;
    for (const size of units) {
      if (used + size > capacity) {
        parts++;
        used = 0;
      }
      used += size;
    }
    return {
      characters: chars.length,
      total,
      limit,
      parts,
      encoding: gsm ? "GSM-7" : "Unicode",
    };
  }

  function line(value) {
    return String(value ?? "")
      .trim()
      .replace(/\s+/g, " ");
  }

  function compose(fields, summary) {
    const phone = line(fields.phone).replace(/\s+/g, "");
    return [
      fields.id && "ID " + fields.id,
      phone && "Tel " + phone,
      fields.age && "Age " + fields.age,
      fields.sex,
      summary,
      fields.note,
      fields.from && "From " + fields.from,
    ]
      .map(line)
      .filter(Boolean)
      .join("; ");
  }

  function open(findings) {
    if (document.getElementById("compactNote") || !findings) return;
    const summary = findings
      .filter(Boolean)
      .map((value) => line(value).replace(/[.]$/, ""))
      .filter(Boolean)
      .join("; ")
      .replace(/≤/g, "<=")
      .replace(/≥/g, ">=")
      .replace(/[–—]/g, "-")
      .replace(/ · /g, "; ");
    if (!summary) return;
    const dialog = document.createElement("dialog");
    dialog.id = "compactNote";
    dialog.setAttribute("aria-labelledby", "compactTitle");
    // The template is static. Patient details and app results only go into text/value properties.
    dialog.innerHTML = `
      <form autocomplete="off">
        <header><h2 id="compactTitle">Compact referral</h2>
          <button type="button" aria-label="Close compact referral" class="cn-close" autofocus>&times;</button>
        </header>
        <div class="cn-body">
          <div class="cn-fields">
            <label>Patient ID<input name="id" autocomplete="off" spellcheck="false"></label>
            <label>Telephone<input name="phone" type="tel" autocomplete="off"></label>
            <label>Age<input name="age" type="text" placeholder="Years or months" autocomplete="off"></label>
            <label>Sex<select name="sex"><option value="">Not stated</option><option>F</option><option>M</option></select></label>
          </div>
          <label>From<input name="from" placeholder="Name and clinic" autocomplete="off"></label>
          <label>Provisional diagnosis or note<input name="note" autocomplete="off"></label>
          <label>Message<textarea rows="5" readonly spellcheck="false" name="preview"></textarea></label>
          <p class="cn-count" aria-live="polite"></p>
          <p class="cn-privacy">Optional details. Check the note before sharing through an approved channel.</p>
        </div>
        <footer><span role="status"></span><button class="cn-copy" type="button">Copy note</button></footer>
      </form>`;
    const form = dialog.querySelector("form");
    const preview = form.elements.namedItem("preview");
    const status = dialog.querySelector('[role="status"]');
    const counter = dialog.querySelector(".cn-count");
    const opener = document.activeElement;

    function refresh() {
      const fields = Object.fromEntries(
        [...new FormData(form)].map(([key, value]) => [key, line(value)]),
      );
      preview.value = compose(fields, summary);
      const { characters, total, limit, parts, encoding } = measure(
        preview.value,
      );
      const units = characters === total ? "" : characters + " chars · ";
      counter.textContent =
        units +
        total +
        "/" +
        limit +
        " " +
        encoding +
        " · " +
        parts +
        (parts === 1 ? " SMS" : " SMS parts");
      counter.classList.toggle("cn-long", parts > 1);
      status.textContent = "";
    }

    async function copy() {
      const message = preview.value;
      let copied = false;
      try {
        await navigator.clipboard.writeText(message);
        copied = true;
      } catch {
        if (!dialog.open || message !== preview.value) return;
        preview.focus();
        preview.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          /* Leave the message selected. */
        }
      }
      if (dialog.open && message === preview.value) {
        status.textContent = copied
          ? "Copied."
          : "Select and copy the message.";
      }
    }

    const viewport = window.visualViewport;
    function fit() {
      if (!viewport) return;
      dialog.style.setProperty("--cn-height", viewport.height + "px");
      dialog.style.top = viewport.offsetTop + "px";
      dialog.style.bottom =
        window.innerHeight - viewport.offsetTop - viewport.height + "px";
      const active = document.activeElement;
      if (dialog.contains(active)) active.scrollIntoView({ block: "nearest" });
    }
    function close() {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      window.removeEventListener("pagehide", close);
      if (dialog.open) dialog.close();
      form.reset();
      dialog.remove();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    }
    // A report underneath can have its own focus trap and Escape handler.
    dialog.addEventListener("focusin", (event) => event.stopPropagation());
    dialog.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      close();
    });
    dialog.querySelector(".cn-close").addEventListener("click", close);
    dialog.querySelector(".cn-copy").addEventListener("click", copy);
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", refresh);
    window.addEventListener("pagehide", close);
    document.body.append(dialog);
    refresh();
    dialog.showModal();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    fit();
  }

  function cancelOnLeave(button, cancel) {
    document.addEventListener(
      "click",
      (event) => {
        if (!button.contains(event.target)) cancel();
      },
      true,
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") cancel();
      },
      true,
    );
    document.addEventListener("change", cancel);
    document.addEventListener("visibilitychange", cancel);
    window.addEventListener("pagehide", cancel);
  }

  const api = { open, measure, compose, cancelOnLeave };
  if (typeof window !== "undefined") window.ArclightNote = api;
})();
