# Version 3 — Framed Interactive Mini-App Generator

Version 3 creates standalone mini-apps for educational and explanatory video. It adds a shared framed stage, vertical and horizontal presentation, a grid backdrop, a separate subtitle window, and one reusable control modal.

## Required workflow

1. Read [AGENT.md](AGENT.md) and [app-generator/SKILL.md](app-generator/SKILL.md).
2. Read the selected topic brief under this directory.
3. Use the numbered documents for user-visible behavior and design requirements only.
4. Follow the skill to prepare the topic and scene, generate the application, and validate it.
5. Keep temporary files outside the repository and deliver the standalone HTML file for human review.

The skill is the sole detailed reference for tool arguments, input schemas, internal configuration, renderer interfaces, and validation commands. Other documents intentionally avoid duplicating those details.

## Components

- `app-generator/config/` — machine-readable settings loaded automatically by the generator.
- `app-generator/templates/` — shared document, styles, runtime, and UI components.
- `app-generator/scripts/` — generation and structural validation.
- `app-generator/examples/` — maintainer and CI fixtures only.
- `app-generator/tests/` — generator regression tests.
- `00_project-overview.md` and `01–08` documents — high-level product behavior and acceptance criteria.

Do not hand-author the shared document, framed layout, grid background, subtitle component, control modal, playback runtime, or keyboard handlers. Topic-specific rendering belongs inside the supplied scene scope.
