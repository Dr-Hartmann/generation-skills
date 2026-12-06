# App Generator

A deterministic generator for standalone HTML mini-apps. It produces the shared document, metadata, interface, CSS, responsive layout, settings dialog, controls, keyboard handling, and animation runtime.

## Requirements

- Python 3.10 or later.
- No third-party Python packages.
- A modern browser with requestAnimationFrame support. Canvas 2D is required only for Canvas scenes.

## Input files

The CLI accepts topic data and scene-renderer source from explicit files. It does not provide an inline or stdin input mode.

The JSON input contains only topic data: the mini-app title, an optional description, optional `theme` and `layout_profile` overrides, and ordered slides. Every slide contains a unique heading, an `additional_text` string (empty when not needed), and a synchronized subtitle. Shared layout, palette, timing, and playback defaults are injected by the generator.

The JavaScript input assigns a scene API to `window.AppScene`. It may use Canvas through `draw(ctx, frame)`, isolated DOM through `mount(root, api)` and `render(frame)`, or both.

## Generation

All three paths are required:

```bash
python src/v2/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/result.html
```

The generator validates both input files and writes a single standalone HTML document to the requested output path. It creates the parent directory as needed and refuses to overwrite an existing file unless `--force` is supplied.

During agent work, keep input files and generated output in a temporary directory outside the repository. Deliver the final HTML to the human. Do not commit the temporary inputs or publish generated output through a branch or pull request. A human may explicitly accept an artifact and add it to `src/v2/done/`.

Validate the output:

```bash
python src/v2/app-generator/scripts/validate_app.py /tmp/mini-app/result.html
python src/v2/app-generator/scripts/check_html_a11y.py /tmp/mini-app/result.html
npx html-validate /tmp/mini-app/result.html
```

## Maintainer fixtures

The files in `examples/` are reference inputs for maintainers and CI, not per-task working files.

```bash
python src/v2/app-generator/scripts/generate_app.py \
  --config src/v2/app-generator/examples/scene.json \
  --scene src/v2/app-generator/examples/scene.js \
  --output /tmp/generator-example.html
python -m unittest discover -s src/v2/app-generator/tests -v
```

## Scene API and boundaries

```js
window.AppScene = {
  draw(ctx, frame) {
    // Render the current logical step.
  },
};
```

For DOM-only or hybrid scenes, implement `mount(root, api)` and `render(frame)`. The supplied root is a scene-owned ShadowRoot; all scene-specific markup, styles, SVG, and local event handlers belong there.

The shared runtime owns the outer document, responsive shell, playback state, subtitles, settings, controls, and animation loop. Do not replace shared UI or create a second requestAnimationFrame loop. See [the scene architecture specification](../07_scene-code-architecture.md) for the complete frame and lifecycle contracts.

## Generator-owned defaults

Shared generation parameters are defined inside `scripts/defaults.py` and injected by the generator. They are not part of topic JSON, are not exposed as task-level overrides, and do not need to be read by the agent. Text specifications document the behaviour for people; they are not runtime configuration.

Do not edit generated HTML manually. Change the input files or canonical templates, regenerate, validate, and return the resulting file to the human.
