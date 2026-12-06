# Version 3 — Framed Interactive Mini-App Generator

Version 3 creates standalone HTML mini-apps for educational and explanatory video. It retains the v2 scene API and file-based generation workflow, while adding a framed stage, vertical/horizontal presentation, grid backdrop, a separate liquid-glass subtitle window, and one reusable control modal.

## Required workflow

1. Read [AGENT.md](AGENT.md) and [app-generator/SKILL.md](app-generator/SKILL.md).
2. Read the selected topic brief under this directory.
3. Provide topic content only; the generator injects its shared frame, palette, typography, timing, and playback defaults. The parameter registry and numbered specifications are human-readable references, not runtime inputs.
4. Prepare topic data and the `window.AppScene` renderer outside the repository.
5. Generate the application through the file-based CLI.
6. Run generator, accessibility, semantic HTML, and regression checks.
7. Deliver the standalone HTML file for human review.

Do not hand-author the shared document, framed layout, grid background, subtitle component, control modal, playback runtime, or keyboard handlers.

## Components

- `app-generator/config/app-spec.json` — canonical dimensions, colors, timings, and subtitle-glass defaults.
- `app-generator/templates/` — shared document, styles, runtime, and UI components.
- `app-generator/templates/components/control-modal.*` — the single modal component for playback and navigation.
- `app-generator/scripts/` — generation and structural validation.
- `app-generator/examples/` — maintainer and CI fixtures only.
- `app-generator/tests/` — generator regression tests.
- `00_parameter-registry.md` and `01–08` specifications — normative design and implementation requirements.

## Generator invocation

```bash
python src/v3/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/result.html
python src/v3/app-generator/scripts/validate_app.py /tmp/mini-app/result.html
python src/v3/app-generator/scripts/check_html_a11y.py /tmp/mini-app/result.html
npx html-validate /tmp/mini-app/result.html
```

Keep task inputs and generated outputs outside the repository. The files in `examples/` are fixtures and must not be copied as task inputs.

## Requirement priority

1. Generator-owned defaults in `app-generator/scripts/defaults.py` — injected automatically; agents do not read or pass these values.
2. `app-generator/templates/` and `app-generator/scripts/` — shared implementation.
3. Numbered specifications — human-readable behaviour and requirements; runtime parameters are supplied by the generator.
4. The selected topic brief — subject content.
5. `examples/` — maintainer fixtures only.

Topic-specific rendering belongs inside the supplied Canvas or ShadowRoot. The generator owns the shared shell and playback system.
