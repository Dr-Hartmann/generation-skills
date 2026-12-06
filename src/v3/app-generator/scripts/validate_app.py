"""Validate a generated standalone v3 HTML app."""

import argparse
import sys
from pathlib import Path

from generate_app import validate_html


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate generated mini-app HTML.")
    parser.add_argument("html_file", type=Path, help="Generated HTML file.")
    args = parser.parse_args()

    try:
        source = args.html_file.read_text(encoding="utf-8")
        validate_html(source)
    except (OSError, KeyError, TypeError, ValueError) as error:
        print(f"Validation failed: {error}", file=sys.stderr)
        return 1

    print(f"HTML validation OK: {args.html_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
