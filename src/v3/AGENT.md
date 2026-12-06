# Version 3 Agent Guide

## Purpose and responsibilities

Version 3 creates a standalone interactive mini-app with a framed visual stage, vertical and horizontal presentation modes, a grid background, a dedicated subtitle window, and one shared control modal.

The generator owns the document, frame geometry, orientation layout, subtitle component, modal, playback state, slide navigation, keyboard shortcuts, resize behavior, and animation loop. The task renderer owns only the topic visualization and local interactions inside its Canvas or ShadowRoot.

## Before generation

1. Read this guide and [README.md](README.md).
2. Read [app-generator/SKILL.md](app-generator/SKILL.md).
3. Read the selected topic brief under `src/v3/`.
4. Consult numbered specifications only for human-readable explanations of behaviour. Shared parameter values are injected by the generator; do not read configuration files or reproduce those values in task inputs.

Topic briefs define subject matter. They do not override the shared layout, subtitle, modal, or playback contract.

## Inputs and output

Prepare two files outside the repository:

- A JSON file containing title, optional description, optional theme, optional `subtitle_glass_opacity`, and ordered steps.
- A JavaScript file assigning the scene API to `window.AppScene`.

Each step must contain a unique non-empty `heading`, an `additional_text` string (empty when unnecessary), and a non-empty synchronized `subtitle`.

Use only the file-based CLI:

```bash
python src/v3/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/<topic-title>.html
```

Inputs and output stay outside the repository during content-generation tasks. Do not edit completed deliverables or assemble HTML manually.

## Scene API

Canvas-only:

```js
window.AppScene = {
  draw(context, frame) {
    // Draw synchronously from the supplied frame.
  },
};
```

DOM-only or hybrid:

```js
window.AppScene = {
  mount(root, api) {
    // root is the ShadowRoot owned by the scene.
  },
  render(frame) {
    // Update the scene from the current runtime frame.
  },
};
```

At least one path is required: `draw(context, frame)`, or both `mount(root, api)` and `render(frame)`. Optional methods are `init(api)`, `resize(viewport)`, `reset()`, and `destroy()`.

The frame includes slide data and indices, dimensions, elapsed and delta time, transition progress, playback speed, orientation, palette, and visualization fit. See [07_scene-code-architecture.md](07_scene-code-architecture.md).

## Playback semantics

AUTO enables timed slide advancement. STEP only disables automatic slide advancement; it does not pause playback or restrict manual navigation. Left Arrow and Right Arrow work in both modes. Navigation wraps around the slide sequence using modulo arithmetic.

The single control modal exposes Play/Pause, previous/next, AUTO/STEP, speed, orientation, and Reset. Do not add a competing modal or application-level control bar.

## Non-negotiable scene restrictions

The topic renderer must not:

- Modify document-level `html`, `head`, `body`, metadata, or the shared application shell.
- Replace or duplicate the shared subtitle window or control modal.
- Register global keyboard handlers for shared application controls.
- Create a second animation loop, playback timer, slide counter, or playback state machine.
- Change shared Canvas dimensions or frame geometry.
- Reserve a no-draw region for the centered subtitle or constrain the scene to the area below it. The scene must use the full `frame.width` × `frame.height`; in vertical mode the shared subtitle is a foreground overlay and may cover part of the visualization.
- Load required local resources through fetch, XHR, or dynamic import.

Canvas `draw` must be synchronous and derive from the supplied frame. DOM `render` must update mounted content from the supplied frame. Do not maintain duplicate subtitle, heading, or slide state.

## Build and verification

```bash
python -m unittest discover -s src/v3/app-generator/tests -v
python src/v3/app-generator/scripts/generate_app.py \
  --config src/v3/app-generator/examples/scene.json \
  --scene src/v3/app-generator/examples/scene.js \
  --output /tmp/v3-generator-example.html
python src/v3/app-generator/scripts/validate_app.py /tmp/v3-generator-example.html
python src/v3/app-generator/scripts/check_html_a11y.py /tmp/v3-generator-example.html
npx html-validate /tmp/v3-generator-example.html
```

Verify both orientations, resizing, subtitle placement, glass transparency, modal focus behavior, AUTO/STEP, Play/Pause, forward/back navigation, wraparound, Reset, shortcuts, and browser-console errors. Report only checks actually performed.
