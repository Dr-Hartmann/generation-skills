import sonarjs from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";

export default [
  {
    ignores: ["**/node_modules/**", "**/dist/**", "Done (don't touch)/**"],
  },
  {
    files: ["app-generator/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: {
        APP_CONFIG: "readonly",
        Element: "readonly",
        HTMLElement: "readonly",
        ResizeObserver: "readonly",
        cancelAnimationFrame: "readonly",
        console: "readonly",
        document: "readonly",
        requestAnimationFrame: "readonly",
        setTimeout: "readonly",
        window: "readonly",
      },
    },
    plugins: {
      sonarjs,
      unicorn,
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }],
      "no-void": "error",
      "no-nested-ternary": "error",
      "no-useless-return": "error",
      "prefer-object-spread": "error",
      "sonarjs/no-nested-functions": "error",
      "unicorn/no-for-loop": "error",
      "unicorn/prefer-dom-node-dataset": "error",
      "unicorn/prefer-dom-node-remove": "error",
      "unicorn/prefer-includes": "error",
      "unicorn/prefer-number-properties": "error",
    },
  },
  {
    // The runtime deliberately closes over the app state inside its IIFE.
    // The no-nested-functions rule is for scene code, not this event-driven runtime.
    files: ["app-generator/templates/runtime.js"],
    rules: {
      "sonarjs/no-nested-functions": "off",
    },
  },
];
