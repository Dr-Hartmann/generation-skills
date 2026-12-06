import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const tooling = JSON.parse(
  readFileSync(fileURLToPath(new URL("./tooling.json", import.meta.url)), "utf8"),
);
const rules = structuredClone(tooling.stylelint.rules);

for (const [property, patterns] of Object.entries(
  rules["declaration-property-value-disallowed-list"] ?? {},
)) {
  rules["declaration-property-value-disallowed-list"][property] = patterns.map(
    ({ pattern, flags = "" }) => new RegExp(pattern, flags),
  );
}

/** @type {import("stylelint").Config} */
export default { rules };
