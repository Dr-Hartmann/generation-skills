"""Run Ruff with the repository's JSON-defined settings."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CONFIG_PATH = ROOT / "tooling.json"


def main() -> int:
    try:
        tooling = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
        settings = tooling["ruff"]
        include = tooling["files"]["python"]
        common = [
            "--target-version",
            settings["targetVersion"],
            "--line-length",
            str(settings["lineLength"]),
            "--include",
            include,
        ]
        check = subprocess.run(
            [
                "ruff",
                "check",
                *common,
                "--select",
                ",".join(settings["select"]),
                ".",
            ],
            cwd=ROOT,
            check=False,
        )
        if check.returncode:
            return check.returncode

        formatted = subprocess.run(
            ["ruff", "format", "--check", *common, "."],
            cwd=ROOT,
            check=False,
        )
        return formatted.returncode
    except (KeyError, OSError, TypeError, json.JSONDecodeError) as error:
        print(f"Python lint configuration failed: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
