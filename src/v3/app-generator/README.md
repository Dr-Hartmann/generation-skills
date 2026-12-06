# V3 App Generator

A deterministic generator for standalone HTML mini-apps. Version 3 provides a centered framed stage, vertical and horizontal presentation, a grid backdrop, a shared subtitle window, and one control modal.

## Structure

- `config/` — machine-readable defaults loaded automatically by the generator.
- `templates/` — standalone document structure, shared styles, runtime, and UI components.
- `scripts/` — input generation and structural validation.
- `examples/` — CI fixtures for maintainers.
- `tests/` — generator regression tests.
- `SKILL.md` — the authoritative reference for command arguments, accepted input schema, scene API, and validation workflow.

## Requirements

Python 3.10 or later and a modern browser with Canvas 2D and requestAnimationFrame support for Canvas scenes. The generated application has no external runtime dependencies.

This README describes the project structure only. Do not duplicate tool arguments, input fields, or runtime parameter definitions here; those details belong exclusively in `SKILL.md`.
