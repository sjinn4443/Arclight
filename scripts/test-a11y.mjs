#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { JSDOM } from "jsdom";
import { applyMediaA11y } from "../public/js/mediaA11y.js";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");

function walk(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, exts, out);
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

function normalizeText(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

const contentNamedControls =
  'button, a[href], summary, [role="button"], [role="link"], [role="switch"], [role="tab"], [role="radio"], [role="checkbox"]';
const namedControls = [
  contentNamedControls,
  'input:not([type="hidden"]), select, textarea, [contenteditable="true"]',
  '[role="combobox"], [role="searchbox"], [role="slider"]',
  'dialog, [role="dialog"], [role="alertdialog"], [role="progressbar"]',
].join(", ");

function labelIds(element) {
  return normalizeText(element.getAttribute("aria-labelledby"))
    .split(" ")
    .filter(Boolean);
}

function labelText(node, referenced = false) {
  if (node.nodeType === 3) return node.textContent;
  if (
    node.nodeType !== 1 ||
    node.matches("script, style") ||
    (!referenced && node.matches('[hidden], [aria-hidden="true"]'))
  ) {
    return "";
  }
  return (
    node.getAttribute("aria-label") ||
    node.getAttribute("alt") ||
    [...node.childNodes].map((child) => labelText(child)).join(" ")
  );
}

function hasControlName(element, doc) {
  return [
    labelIds(element)
      .map((id) => doc.getElementById(id))
      .filter(Boolean)
      .map((label) => labelText(label, true))
      .join(" "),
    element.getAttribute("aria-label"),
    [...(element.labels || [])].map((label) => labelText(label)).join(" "),
    element.matches(contentNamedControls) ? labelText(element, true) : "",
    element.matches(
      'input[type="button"], input[type="submit"], input[type="reset"]',
    )
      ? element.value
      : "",
    element.matches('input[type="image"]') ? element.alt : "",
    element.getAttribute("title"),
  ].some((name) => /[\p{L}\p{N}]/u.test(normalizeText(name)));
}

function isDecorativeImage(img) {
  return (
    img.getAttribute("alt") === "" ||
    img.getAttribute("aria-hidden") === "true" ||
    img.getAttribute("role") === "presentation"
  );
}

function isHiddenMedia(el) {
  return el.getAttribute("aria-hidden") === "true";
}

const htmlFiles = walk(PUBLIC_DIR, [".html"]);
const findings = [];

for (const file of htmlFiles) {
  const src = fs.readFileSync(file, "utf8");
  const dom = new JSDOM(src);
  const doc = dom.window.document;

  applyMediaA11y(doc);

  doc.querySelectorAll("img").forEach((img) => {
    if (isDecorativeImage(img)) return;
    if (img.getAttribute("alt") || img.getAttribute("aria-label")) return;
    findings.push({
      file,
      type: "img-missing-name",
      snippet: img.outerHTML.slice(0, 160),
    });
  });

  doc.querySelectorAll("video").forEach((video) => {
    if (isHiddenMedia(video)) return;
    if (
      video.getAttribute("aria-label") ||
      video.getAttribute("aria-labelledby") ||
      video.getAttribute("title")
    ) {
      return;
    }
    findings.push({
      file,
      type: "video-missing-name",
      snippet: video.outerHTML.slice(0, 160),
    });
  });

  doc.querySelectorAll("iframe").forEach((iframe) => {
    if (
      iframe.getAttribute("aria-label") ||
      iframe.getAttribute("aria-labelledby") ||
      iframe.getAttribute("title")
    ) {
      return;
    }
    findings.push({
      file,
      type: "iframe-missing-name",
      snippet: iframe.outerHTML.slice(0, 160),
    });
  });

  doc.querySelectorAll("[aria-labelledby]").forEach((element) => {
    const missing = labelIds(element).filter((id) => !doc.getElementById(id));
    if (missing.length === 0) return;
    findings.push({
      file,
      type: `missing-labelledby-target (${missing.join(", ")})`,
      snippet: element.outerHTML.slice(0, 160),
    });
  });

  doc.querySelectorAll(namedControls).forEach((element) => {
    if (
      element.matches('[aria-hidden="true"], input[type="file"][hidden]') ||
      (element.matches('dialog, [role="dialog"][hidden]') &&
        !normalizeText(element.textContent) &&
        !element.hasAttribute("open") &&
        !element.hasAttribute("aria-labelledby")) ||
      hasControlName(element, doc)
    ) {
      return;
    }
    findings.push({
      file,
      type: `${element.getAttribute("role") || element.localName}-missing-name`,
      snippet: element.outerHTML.slice(0, 160),
    });
  });
  dom.window.close();
}

if (findings.length) {
  console.log("Accessibility audit failed");
  findings.forEach((finding) => {
    console.log(`${finding.type}: ${path.relative(ROOT, finding.file)}`);
    console.log(`  ${finding.snippet}`);
  });
  process.exit(1);
}

console.log(`Accessibility audit passed for ${htmlFiles.length} HTML files.`);
