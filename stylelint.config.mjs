/** @type {import("stylelint").Config} */
export default {
  rules: {
    "no-duplicate-selectors": true,
    "declaration-property-value-disallowed-list": {
      transition: [String.raw`/\ball\b/i`],
    },
  },
};
