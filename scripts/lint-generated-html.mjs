import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = resolve(import.meta.dirname, "..");
const python =
  process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const tempDir = await mkdtemp(join(tmpdir(), "generation-skills-check-"));
const output = join(tempDir, "example.html");

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
  });
  if (result.error) {
    console.error("Could not run " + command + ": " + result.error.message);
    return false;
  }
  if (result.status !== 0) return false;
  return true;
}

try {
  const commands = [
    [
      python,
      [
        "app-generator/scripts/generate_app.py",
        "--config",
        "app-generator/examples/scene.json",
        "--scene",
        "app-generator/examples/scene.js",
        "--output",
        output,
      ],
    ],
    [python, ["app-generator/scripts/validate_app.py", output]],
    [python, ["app-generator/scripts/check_html_a11y.py", output]],
    ["html-validate", [output]],
  ];

  for (const [command, args] of commands) {
    if (!run(command, args)) {
      process.exitCode = 1;
      break;
    }
  }
} finally {
  await rm(tempDir, { recursive: true, force: true });
}

if (process.exitCode) process.exit(process.exitCode);
