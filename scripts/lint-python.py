"""Run Ruff lint checks on Python files discovered from tooling.json globs."""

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
        include = tooling["files"]["python"]
        python_files = sorted(
            str(path.relative_to(ROOT))
            for path in ROOT.glob(include)
            if path.is_file()
        )
        if not python_files:
            print(f"No Python files matched {include}.", file=sys.stderr)
            return 1

        sync = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "sync-ruff-config.py"), "--check"],
            cwd=ROOT,
            check=False,
        )
        if sync.returncode:
            return sync.returncode

        return subprocess.run(
            ["ruff", "check", "--config", str(RUFF_CONFIG_PATH), *python_files],
            cwd=ROOT,
            check=False,
        ).returncode
    except (KeyError, OSError, TypeError, json.JSONDecodeError) as error:
        print(f"Python lint configuration failed: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
