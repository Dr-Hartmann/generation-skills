import js from "@eslint/js";
import globals from "globals";
import json from "@eslint/json";
import markdown from "@eslint/markdown";
import css from "@eslint/css";
import shell from "@eslint/shell";
import sonarjs from "eslint-plugin-sonarjs";
import eslintPluginUnicorn from "eslint-plugin-unicorn";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "package-lock.json",
      "src/v2/app-generator/templates/app.css",
      "src/v3/app-generator/templates/app.css",
    ],
  },
  {
    files: ["**/*.{js,mjs,cjs}"],
    plugins: { js, sonarjs, unicorn: eslintPluginUnicorn },
    extends: ["js/recommended"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        APP_CONFIG: "readonly",
      },
    },
    rules: {
      "unicorn/prefer-number-properties": "error",
      "unicorn/prefer-dom-node-dataset": "error",
      "unicorn/prefer-dom-node-remove": "error",
      "unicorn/prefer-includes": "error",
      // The scene API intentionally exports AppScene on the browser global.
      "unicorn/no-global-object-property-assignment": "off",
    },
  },
  {
    files: [
      "src/v2/app-generator/examples/**/*.js",
      "src/v3/app-generator/examples/**/*.js",
    ],
    rules: {
      "sonarjs/no-nested-functions": "error",
    },
  },
  {
    files: ["**/*.json"],
    plugins: { json },
    language: "json/json",
    extends: ["json/recommended"],
  },
  {
    files: ["**/*.jsonc"],
    plugins: { json },
    language: "json/jsonc",
    extends: ["json/recommended"],
  },
  {
    files: ["**/*.json5"],
    plugins: { json },
    language: "json/json5",
    extends: ["json/recommended"],
  },
  {
    files: ["**/*.md"],
    plugins: { markdown },
    language: "markdown/gfm",
    extends: ["markdown/recommended"],
  },
  {
    files: ["**/*.css"],
    plugins: { css },
    language: "css/css",
    extends: ["css/recommended"],
  },
  {
    files: ["**/*.sh", "**/*.bash"],
    plugins: { shell },
    language: "shell/bash",
    extends: ["shell/recommended"],
  },
]);
