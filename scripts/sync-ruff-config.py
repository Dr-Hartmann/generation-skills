"""Generate Ruff's native TOML configuration from tooling.json."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
TOOLING_PATH = ROOT / "tooling.json"
PYPROJECT_PATH = ROOT / "pyproject.toml"
BEGIN_MARKER = "# BEGIN GENERATED RUFF CONFIG — edit tooling.json, not this block."
END_MARKER = "# END GENERATED RUFF CONFIG"


def render_block(settings: dict[str, Any]) -> str:
    """Render the Ruff configuration supported by both CLI and editor."""
    rules = settings["rules"]
    formatting = settings["format"]
    codes = [rule["code"] for rule in rules]

    if not codes or any(not isinstance(code, str) or not code for code in codes):
        raise ValueError("tooling.json must define non-empty Ruff rule codes.")

    rule_comments = "\n".join(
        f"# {rule['code']}: {rule['description']}" for rule in rules
    )
    selected = ", ".join(json.dumps(code) for code in codes)

    return (
        f"{BEGIN_MARKER}\n"
        "[tool.ruff]\n"
        f"target-version = {json.dumps(settings['targetVersion'])}\n"
        f"line-length = {int(settings['lineLength'])}\n"
        f"indent-width = {int(formatting['indentWidth'])}\n\n"
        "[tool.ruff.lint]\n"
        f"{rule_comments}\n"
        f"select = [{selected}]\n\n"
        "[tool.ruff.format]\n"
        f"quote-style = {json.dumps(formatting['quoteStyle'])}\n"
        f"line-ending = {json.dumps(formatting['lineEnding'])}\n"
        f"docstring-code-format = {str(bool(formatting['docstringCodeFormat'])).lower()}\n"
        f"{END_MARKER}"
    )


def expected_pyproject(source: str, block: str) -> str:
    """Replace the generated block while preserving project metadata."""
    begin_count = source.count(BEGIN_MARKER)
    end_count = source.count(END_MARKER)

    if begin_count != end_count or begin_count > 1:
        raise ValueError("pyproject.toml contains malformed Ruff config markers.")

    if begin_count == 1:
        start = source.index(BEGIN_MARKER)
        finish = source.index(END_MARKER) + len(END_MARKER)
        return source[:start] + block + source[finish:]

    return source.rstrip() + "\n\n" + block + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Synchronize the generated Ruff block in pyproject.toml."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail when pyproject.toml differs from tooling.json.",
    )
    args = parser.parse_args()

    try:
        tooling = json.loads(TOOLING_PATH.read_text(encoding="utf-8"))
        block = render_block(tooling["ruff"])
        current = PYPROJECT_PATH.read_text(encoding="utf-8")
        expected = expected_pyproject(current, block)

        if args.check:
            if current != expected:
                print(
                    "Ruff configuration is out of sync. "
                    "Run: python scripts/sync-ruff-config.py",
                    file=sys.stderr,
                )
                return 1
            print("Generated Ruff configuration is up to date.")
            return 0

        if current != expected:
            PYPROJECT_PATH.write_text(expected, encoding="utf-8", newline="\n")
            print("Updated the generated Ruff configuration in pyproject.toml.")
        else:
            print("Generated Ruff configuration is already up to date.")
        return 0
    except (KeyError, OSError, TypeError, ValueError, json.JSONDecodeError) as error:
        print(f"Ruff configuration sync failed: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
