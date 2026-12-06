# Version 2 Agent Guide

## Purpose and boundaries

Version 2 creates one standalone interactive HTML mini-app for an educational or explanatory video. The generated document contains the shared application shell, styles, controls, settings, playback runtime, topic data, and scene renderer.

The generator owns document metadata, responsive layout, safe areas, shared controls, keyboard behavior, playback state, subtitles, and the animation loop. The task-specific renderer owns only the visualization and local interactions inside its supplied Canvas or ShadowRoot.

## Before generation

1. Read this guide and [README.md](README.md).
2. Read [app-generator/SKILL.md](app-generator/SKILL.md).
3. Read the relevant topic brief under [topic briefs under src/v3/](../v3/).
4. Use numbered specifications only as human-readable descriptions of behavior. Do not extract parameter values from Markdown or copy them into tool arguments or topic JSON; the generator loads the canonical JSON configuration automatically.

Task briefs define subject matter, not HTML, CSS, controls, or shared runtime behavior.

## Inputs and output

Prepare two files outside the repository:

- A JSON topic-data file containing `title`, optional `description`, optional `theme` and `layout_profile`, and ordered `steps`. Shared layout, style, timing, playback values, and validation limits are loaded by the generator from its canonical JSON configuration.
- A JavaScript file assigning the scene API to `window.AppScene`.

Every step must contain a unique non-empty `heading`, an `additional_text` string (use an empty string when not needed), and a non-empty synchronized `subtitle`.

Use the file-based generator only:

```bash
python src/v2/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/<topic-title>.html
```

All input files and the generated result stay outside the repository during agent work. Run the output validator, the accessibility checker, and HTML validation. Deliver the final HTML to the human; do not commit, push, create a branch, or open a pull request.

The repository is read-only during normal generation. A human may explicitly accept the result and place it under `src/v2/done/`.

## Scene API

Canvas-only:

```js
window.AppScene = {
  draw(ctx, frame) {
    // Draw synchronously from the supplied frame.
  },
};
```

DOM-only or hybrid:

```js
window.AppScene = {
  mount(root, api) {
    // Build scene-owned markup inside the supplied ShadowRoot.
  },
  render(frame) {
    // Update the scene from the current runtime frame.
  },
};
```

At least one path is required: `draw(ctx, frame)`, or both `mount(root, api)` and `render(frame)`. Optional methods are `init(api)`, `resize(viewport)`, `reset()`, and `destroy()`.

The runtime supplies slide data, step indices, visualization dimensions, elapsed and delta time, transition progress, playback speed, portrait mode, resolved palette, and visualization fit through the frame object. See [the scene architecture specification](07_scene-code-architecture.md) for the full contract.

## Non-negotiable scene restrictions

The topic renderer must not:

- Modify document-level `html`, `head`, `body`, metadata, or the shared application shell.
- Replace Play/Pause, settings, AUTO/STEP, Reset, subtitles, or the step indicator.
- Register global keyboard handlers for shared application controls.
- Create a second animation loop, playback timer, step counter, or playback state machine.
- Change shared Canvas dimensions or application geometry.
- Reserve a subtitle-only strip or constrain animation to the area above or below it. The scene must use the full `frame.width` × `frame.height`; on mobile, the shared subtitle is a foreground overlay.
- Load required local resources through fetch, XHR, or dynamic import.

Canvas `draw` must be synchronous and derive its output from the supplied frame. DOM `render` must update the mounted scene from the supplied frame. Do not duplicate heading, subtitle, or additional-text state.

## Build and verification

Run from the repository root:

```bash
python -m unittest discover -s src/v2/app-generator/tests -v
python src/v2/app-generator/scripts/generate_app.py \
  --config src/v2/app-generator/examples/scene.json \
  --scene src/v2/app-generator/examples/scene.js \
  --output /tmp/generator-example.html
python src/v2/app-generator/scripts/validate_app.py /tmp/generator-example.html
python src/v2/app-generator/scripts/check_html_a11y.py /tmp/generator-example.html
npx html-validate /tmp/generator-example.html
```

These example inputs are maintainer/CI fixtures. Do not copy them as per-task inputs.

Verify the generated HTML in a browser when available. Check mobile and desktop layout, reserved safe areas, portrait-frame mode, scene lifecycle, AUTO/STEP, Play/Pause, Reset, settings focus behavior, keyboard shortcuts, and browser-console errors. Report only checks that were actually performed.

## Source of truth

1. `app-generator/config/app-spec.json` — canonical machine-readable settings, loaded by the generator; agents must not read it to copy values into task inputs or tool arguments.
2. `app-generator/templates/` — shared document, CSS, and runtime.
3. `app-generator/scripts/` — generation and validation.
4. `specifications/` — human-readable requirements and behaviour; they are not a source of runtime parameters.
5. `../v3/` — current topic briefs, when one is selected for the task.
6. `examples/` and `done/` — non-normative reference inputs and completed deliverables.
