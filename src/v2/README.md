# Version 2 — Interactive Mini-App Generator

Version 2 produces standalone HTML mini-apps that accompany short educational and explanatory videos. The output is one self-contained HTML file with embedded CSS and JavaScript.

## Required workflow

1. Read [AGENT.md](AGENT.md) and [app-generator/SKILL.md](app-generator/SKILL.md).
2. Read the applicable topic brief under [src/v3/](../v3/) when the task identifies one.
3. Consult [the parameter registry](00_parameter-registry.md) and numbered specifications for human-readable behavior only. Do not extract machine parameters from Markdown or copy them into topic JSON or tool arguments; the generator loads `app-generator/config/app-spec.json` automatically.
5. Prepare topic data (`title`, ordered slide headings, `additional_text`, and synchronized subtitles) and the `window.AppScene` renderer in files outside the repository.
6. Generate the application using the file-based CLI and explicit input/output paths.
7. Run the generator validator and accessibility/HTML checks.
8. Deliver the standalone HTML file to the human for review.

Do not manually create the shared HTML structure, metadata, CSS, controls, settings dialog, keyboard handlers, or animation loop.

## Components

- [`app-generator/config/app-spec.json`](app-generator/config/app-spec.json) — canonical parameter values.
- [`app-generator/templates/`](app-generator/templates/) — shared document, styles, and runtime.
- [`app-generator/scripts/generate_app.py`](app-generator/scripts/generate_app.py) — builds the standalone HTML.
- [`app-generator/scripts/validate_app.py`](app-generator/scripts/validate_app.py) — validates generated HTML.
- [`app-generator/scripts/check_html_a11y.py`](app-generator/scripts/check_html_a11y.py) — checks semantic HTML and accessible names.
- [`app-generator/examples/`](app-generator/examples/) — reference inputs for maintainers and CI only.
- [`app-generator/tests/`](app-generator/tests/) — generator regression tests.
- [`00_parameter-registry.md`](00_parameter-registry.md) and `01_*.md`–`08_*.md` — documented output, layout, visual, playback, subtitle, interface, scene code, and acceptance requirements.

## Generator invocation

The generator has no stdin/inline mode. It requires explicit files:

```bash
python src/v2/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/result.html
```

Input files and generated output must remain outside the repository during agent work. Validate the output:

```bash
python src/v2/app-generator/scripts/validate_app.py /tmp/mini-app/result.html
python src/v2/app-generator/scripts/check_html_a11y.py /tmp/mini-app/result.html
npx html-validate /tmp/mini-app/result.html
```

The `done/` directory is the archive of completed v2 deliverables and their briefs; it is not a generation workspace. Agents must not overwrite archived deliverables. A human maintainer decides whether a generated application is ready to be added to [done/](done/).

## Requirement priority

1. `app-generator/config/app-spec.json` — canonical configuration.
2. `app-generator/templates/` and `app-generator/scripts/` — shared implementation and generation behavior.
3. Numbered `*.md` files in this directory — documented output and scene requirements.
4. The explicitly selected brief under `src/v3/` — topic-specific content requirements.
5. `examples/` and `done/` — non-normative reference material; `done/` contains completed human-facing deliverables.

## Creative autonomy

The generator standardizes application infrastructure, not the artistic direction of individual scenes. Each slide should use the representation that best communicates its idea. A mini-app may combine Canvas, isolated DOM/SVG, and scene-specific interactions inside the supplied ShadowRoot.

The shared shell remains generator-owned. Topic-specific content and interactions belong in the scene renderer.
