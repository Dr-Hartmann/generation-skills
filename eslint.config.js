import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import globals from "globals";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import shell from "@eslint/shell";
import sonarjs from "eslint-plugin-sonarjs";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import { defineConfig } from "eslint/config";

const tooling = JSON.parse(
  readFileSync(fileURLToPath(new URL("./tooling.json", import.meta.url)), "utf8"),
);

export default defineConfig([
  {
    ignores: tooling.eslint.ignores,
  },
  {
    files: [tooling.files.javascript],
    plugins: { js, sonarjs, unicorn: eslintPluginUnicorn },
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
  {
    files: [tooling.files.json],
    plugins: { json },
    language: "json/json",
    extends: ["json/recommended"],
  },
  {
    files: [tooling.files.jsonc],
    plugins: { json },
    language: "json/jsonc",
    extends: ["json/recommended"],
  },
  {
    files: [tooling.files.json5],
    plugins: { json },
    language: "json/json5",
    extends: ["json/recommended"],
  },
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
