import { readFile } from "node:fs/promises";
import stylelint from "stylelint";

const cssPath = new URL("../app-generator/templates/app.css", import.meta.url);
const template = await readFile(cssPath, "utf8");

const sampleValues = {
  ROOT_HEIGHT_FALLBACK: "100%",
  ROOT_HEIGHT_DYNAMIC: "100dvh",
  PAGE_OVERFLOW: "hidden",
  FONT_FAMILY: "system-ui",
  SIDEBAR_WIDTH: "280px",
  PORTRAIT_ASPECT_RATIO: "9 / 16",
  SUBTITLE_SIZE: "18px",
  ...Object.fromEntries(
    [
      "BACKGROUND",
      "PANEL",
      "ACCENT",
      "ACCENT_DARK",
      "TEXT",
      "MUTED",
      "SUBTITLE_BG",
      "MODAL_SCRIM",
      "BORDER",
      "CONTROL_BG",
      "DANGER",
      "ACCENT_SOFT",
      "ACCENT_GLOW",
      "CONTROL_HOVER",
      "DIALOG_SHADOW",
      "KEYBOARD_BG",
    ].map((name) => ["COLOR_" + name, "#222222"]),
  ),
};

const css = template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_token, name) => {
  if (name in sampleValues) return sampleValues[name];
  if (name.endsWith("_WEIGHT")) return "700";
  if (name.endsWith("_MS")) return "180";
  return "1";
});

const reducedMotion = css.match(
  /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/i,
);

const motionErrors = [];
if (!reducedMotion) {
  motionErrors.push("Missing @media (prefers-reduced-motion: reduce) block.");
} else {
  for (const property of ["animation-duration", "transition-duration"]) {
    if (!new RegExp(property + String.raw`\s*:`).test(reducedMotion[1])) {
      motionErrors.push("Reduced-motion block must set " + property + ".");
    }
  }
}

if (motionErrors.length) {
  for (const error of motionErrors) console.error("CSS accessibility: " + error);
  process.exitCode = 1;
}

const result = await stylelint.lint({
  code: css,
  codeFilename: "app-generator/templates/app.css",
  config: {
    rules: {
      "no-duplicate-selectors": true,
      "declaration-property-value-disallowed-list": {
        transition: [String.raw`/\ball\b/i`],
      },
    },
  },
});

for (const item of result.results) {
  for (const warning of item.warnings) {
    console.error(
      item.source + ":" + warning.line + ":" + warning.column + " " +
      warning.text + " (" + warning.rule + ")",
    );
  }
}

if (result.errored) process.exitCode = 1;
