# V3 App Generator

A deterministic generator for standalone HTML mini-apps. Version 3 provides a centered framed stage, vertical and horizontal orientation, grid backdrop, shared subtitle window with configurable liquid-glass opacity, and one control modal.

## Structure

- `scripts/defaults.py` — generator-owned dimensions, colors, timing, slide limits, and glass defaults, injected automatically.
- `templates/document.html` — standalone document structure.
- `templates/app.css` — frame, grid, stage, subtitle and responsive styles.
- `templates/runtime.js` — orientation, scene lifecycle, slide navigation and playback.
- `templates/components/control-modal.*` — the single shared modal in separate markup, CSS and JavaScript files.
- `scripts/` — input generation and HTML validation.
- `examples/` — CI fixtures.
- `tests/` — regression tests.

## Requirements

Python 3.10 or later and a modern browser with Canvas 2D and requestAnimationFrame support for Canvas scenes. The application has no external runtime dependencies.

## Generate and validate

```bash
python src/v3/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/result.html
python src/v3/app-generator/scripts/validate_app.py /tmp/mini-app/result.html
python src/v3/app-generator/scripts/check_html_a11y.py /tmp/mini-app/result.html
npx html-validate /tmp/mini-app/result.html
python -m unittest discover -s src/v3/app-generator/tests -v
```

The generator refuses to overwrite an existing output unless `--force` is supplied. Keep task input and output files outside the repository.

## Input format

The JSON contains `title`, optional `description`, optional `theme`, optional `subtitle_glass_opacity`, and `steps`. Every step requires a unique `heading`, string `additional_text`, and synchronized `subtitle`.

Glass opacity must be a numeric value from 0 to 1 inclusive. The default is injected by the generator; the topic input may override it.

## Scene contract

The scene API is `window.AppScene`. A scene may implement Canvas `draw(context, frame)`, isolated DOM `mount(root, api)` plus `render(frame)`, or both. The runtime supplies slide data, dimensions, time, transition progress, speed, orientation, palette and fit.

The runtime owns the shared interface and playback. Do not build a competing control modal or animation loop. See the parent v3 specifications and `SKILL.md` for full requirements.
