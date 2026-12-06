# Version 2 — Interactive Mini-App Generator

Version 2 produces standalone HTML mini-apps that accompany short educational and explanatory videos. The output is one self-contained HTML file with embedded CSS and JavaScript.

## Required workflow

1. Read [AGENT.md](AGENT.md) and [app-generator/SKILL.md](app-generator/SKILL.md).
2. Read the relevant brief in [Tasks/](Tasks/), when one exists.
3. Read [config/app-spec.json](app-generator/config/app-spec.json) as the canonical source of parameter values.
4. Consult [the parameter registry and specifications](specifications/).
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
- [`specifications/`](specifications/) — requirements for output format, layout, visual system, playback, subtitles, interface, scene code, and acceptance.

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

A human may explicitly accept the completed HTML and add it to [output/](output/) with any accompanying assets. Agents must not commit, push, or open pull requests.

## Requirement priority

1. `app-generator/config/app-spec.json` — canonical configuration.
2. `app-generator/templates/` and `app-generator/scripts/` — shared implementation and generation behavior.
3. `specifications/` — documented output and scene requirements.
4. `Tasks/` — topic-specific content requirements.
5. `examples/` and `output/` — non-normative reference material; output contains completed human-facing deliverables.

## Creative autonomy

The generator standardizes application infrastructure, not the artistic direction of individual scenes. Each slide should use the representation that best communicates its idea. A mini-app may combine Canvas, isolated DOM/SVG, and scene-specific interactions inside the supplied ShadowRoot.

The shared shell remains generator-owned. Topic-specific content and interactions belong in the scene renderer.
