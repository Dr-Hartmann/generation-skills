"""Run Ruff on Python files discovered from tooling.json globs."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG_PATH = ROOT / "tooling.json"
RUFF_CONFIG_PATH = ROOT / "pyproject.toml"


def main() -> int:
    try:
        tooling = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
        settings = tooling["ruff"]
        include = tooling["files"]["python"]
        excluded = set(settings.get("excludeDirectories", []))
        python_files = sorted(
            str(path.relative_to(ROOT))
            for path in ROOT.glob(include)
            if path.is_file()
            and not excluded.intersection(path.relative_to(ROOT).parts)
        )
        if not python_files:
            print(f"No Python files matched {include}.", file=sys.stderr)
            return 1

        for sync_script in ("sync-ruff-config.py", "sync-editor-settings.py"):
            sync = subprocess.run(
                [sys.executable, str(ROOT / "scripts" / sync_script), "--check"],
                cwd=ROOT,
                check=False,
            )
            if sync.returncode:
                return sync.returncode

        common = ["--config", str(RUFF_CONFIG_PATH)]
        check = subprocess.run(
            ["ruff", "check", *common, *python_files],
            cwd=ROOT,
            check=False,
        )
        if check.returncode:
            return check.returncode

        formatted = subprocess.run(
            ["ruff", "format", "--check", *common, *python_files],
            cwd=ROOT,
            check=False,
        )
        return formatted.returncode
    except (KeyError, OSError, TypeError, json.JSONDecodeError) as error:
        print(f"Python lint configuration failed: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
