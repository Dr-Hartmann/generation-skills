# Version 2 — Interactive Mini-App Generator

Version 2 produces standalone HTML mini-apps that accompany short educational and explanatory videos. The output is one self-contained HTML file with embedded CSS and JavaScript.

## Required workflow

1. Read [AGENT.md](AGENT.md) and [app-generator/SKILL.md](app-generator/SKILL.md).
2. Read the applicable topic brief under [src/v3/](../v3/) when the task identifies one.
3. Consult numbered specifications for product behavior and acceptance requirements only.
4. Follow the skill to prepare topic data and the scene renderer outside the repository.
5. Generate and validate the application using the skill's workflow.
6. Deliver the standalone HTML file to the human for review.

Do not manually create the shared HTML structure, metadata, CSS, controls, settings dialog, keyboard handlers, or animation loop.

## Components

- `app-generator/config/` — canonical machine-readable settings loaded by the generator.
- `app-generator/templates/` — shared document, styles, and runtime.
- `app-generator/scripts/generate_app.py` — builds the standalone HTML.
- `app-generator/scripts/validate_app.py` — validates generated HTML structure.
- `app-generator/examples/` — reference inputs for maintainers and CI only.
- `app-generator/tests/` — generator regression tests.
- Numbered specifications — documented output, layout, visual, playback, subtitle, interface, scene code, and acceptance requirements.

## Tool usage

The v2 skill is the sole detailed reference for generator arguments, accepted input fields, scene APIs, and validation commands. This README intentionally describes the project at a higher level to avoid maintaining a second tool reference.

The `done/` directory is the archive of completed v2 deliverables and their briefs; it is not a generation workspace. Agents must not overwrite archived deliverables. A human maintainer decides whether a generated application is ready to be added to [done/](done/).

## Creative autonomy

The generator standardizes application infrastructure, not the artistic direction of individual scenes. Each slide should use the representation that best communicates its idea. A mini-app may combine Canvas, isolated DOM/SVG, and scene-specific interactions inside the supplied ShadowRoot.

The shared shell remains generator-owned. Topic-specific content and interactions belong in the scene renderer.
