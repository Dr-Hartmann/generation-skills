import { readFileSync, globSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const tooling = JSON.parse(
  readFileSync(resolve(root, "tooling.json"), "utf8"),
);
const files = globSync(tooling.files.css, {
  cwd: root,
  exclude: ["**/node_modules/**", "**/.git/**"],
});

if (files.length === 0) {
  console.error(`No CSS files matched ${tooling.files.css}.`);
  process.exit(1);
}

const tokenPattern = new RegExp(tooling.css.templateTokens.pattern, "g");
let failed = false;

for (const relativePath of files) {
  const absolutePath = resolve(root, relativePath);
  const source = readFileSync(absolutePath, "utf8");
  const lintInput = source.replace(
    tokenPattern,
    tooling.css.templateTokens.replacement,
  );
  const result = spawnSync(
    "stylelint",
    ["--stdin", "--stdin-filename", relativePath],
    { input: lintInput, encoding: "utf8", cwd: root },
  );

  if (result.error) {
    console.error(`Could not run Stylelint for ${relativePath}: ${result.error.message}`);
    failed = true;
    continue;
  }

  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) failed = true;
}

process.exitCode = Number(failed);
