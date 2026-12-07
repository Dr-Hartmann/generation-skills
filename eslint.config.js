import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import globals from "globals";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import shell from "@eslint/shell";
import sonarjs from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig } from "eslint/config";

const tooling = JSON.parse(
  readFileSync(fileURLToPath(new URL("./tooling.json", import.meta.url)), "utf8"),
);

const jsonConfigs = [
  ["json", "json/json"],
  ["jsonc", "json/jsonc"],
  ["json5", "json/json5"],
].map(([extension, language]) => ({
  files: [tooling.files[extension]],
  plugins: { json },
  language,
  extends: ["json/recommended"],
}));

export default defineConfig([
  {
    ignores: tooling.eslint.ignores,
  },
  {
    files: [tooling.files.javascript],
    plugins: {
      js,
      sonarjs,
      unicorn,
      "@stylistic": stylistic,
    },
    extends: ["js/recommended"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        APP_CONFIG: "readonly",
      },
    },
    rules: tooling.eslint.rules,
  },
  ...jsonConfigs,
  {
    files: [tooling.files.markdown],
    plugins: { markdown },
    language: "markdown/gfm",
    extends: ["markdown/recommended"],
  },
  {
    files: [tooling.files.shell],
    plugins: { shell },
    language: "shell/bash",
    extends: ["shell/recommended"],
  },
]);
