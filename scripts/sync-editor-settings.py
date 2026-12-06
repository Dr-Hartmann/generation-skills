"""Synchronize VS Code formatting options from tooling.json."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
TOOLING_PATH = ROOT / "tooling.json"
SETTINGS_PATH = ROOT / ".vscode" / "settings.json"


def expected_settings(source: str, formatting: dict[str, Any]) -> str:
    """Apply canonical formatting values while preserving editor integrations."""
    settings = json.loads(source)
    editor = formatting["editor"]
    line_endings = {"lf": "\n", "crlf": "\r\n", "auto": "auto"}

    if editor["endOfLine"] not in line_endings:
        raise ValueError("formatting.editor.endOfLine must be lf, crlf, or auto.")

    settings.update(
        {
            "editor.formatOnSave": bool(editor["formatOnSave"]),
            "editor.formatOnSaveMode": editor["formatOnSaveMode"],
            "editor.insertSpaces": bool(editor["insertSpaces"]),
            "editor.tabSize": int(editor["tabSize"]),
            "files.eol": line_endings[editor["endOfLine"]],
            "files.insertFinalNewline": bool(editor["insertFinalNewline"]),
            "files.trimTrailingWhitespace": bool(editor["trimTrailingWhitespace"]),
        }
    )
    settings.setdefault("[python]", {})["editor.tabSize"] = int(
        formatting["python"]["tabSize"]
    )
    return json.dumps(settings, ensure_ascii=False, indent=2) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Synchronize VS Code formatting options from tooling.json."
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Fail when .vscode/settings.json differs from tooling.json.",
    )
    args = parser.parse_args()

    try:
        tooling = json.loads(TOOLING_PATH.read_text(encoding="utf-8"))
        current = SETTINGS_PATH.read_text(encoding="utf-8")
        expected = expected_settings(current, tooling["formatting"])

        if args.check:
            if current != expected:
                print(
                    "VS Code formatting settings are out of sync. "
                    "Run: python scripts/sync-editor-settings.py",
                    file=sys.stderr,
                )
                return 1
            print("VS Code formatting settings are up to date.")
            return 0

        if current != expected:
            SETTINGS_PATH.write_text(expected, encoding="utf-8", newline="\n")
            print("Updated VS Code formatting settings from tooling.json.")
        else:
            print("VS Code formatting settings are already up to date.")
        return 0
    except (KeyError, OSError, TypeError, ValueError, json.JSONDecodeError) as error:
        print(f"VS Code formatting sync failed: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
