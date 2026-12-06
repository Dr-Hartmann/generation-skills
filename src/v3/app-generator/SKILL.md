---
name: app-generator-v3
description: Generate standalone framed HTML mini-apps with vertical and horizontal layouts, synchronized liquid-glass subtitles, and unified playback and slide controls.
---

# App Generator v3

## Mandatory rule

Use the v3 generator for every v3 mini-app. It is the only supported source of the shared document, framed layout, orientation behavior, grid background, subtitle window, modal, keyboard handlers, and playback runtime.

The CLI is file-based and requires explicit `--config`, `--scene`, and `--output` paths. Do not hand-assemble a replacement HTML shell.

## Inputs

Prepare two files outside the repository:

- A JSON file containing the title, optional description, optional theme, optional `subtitle_glass_opacity`, and ordered slide data.
- A JavaScript file assigning `window.AppScene`.

Each slide contains a unique non-empty `heading`, an `additional_text` string (empty when unnecessary), and one synchronized non-empty `subtitle`.

The optional `subtitle_glass_opacity` is a topic-level override from 0 to 1 inclusive. When omitted, the generator injects its built-in default automatically. Do not read or pass shared generator defaults.

## Workflow

Run from the repository root:

```bash
python src/v3/app-generator/scripts/generate_app.py \
  --config "$WORK_DIR/scene.json" \
  --scene "$WORK_DIR/scene.js" \
  --output "$WORK_DIR/<topic-title>.html"
python src/v3/app-generator/scripts/validate_app.py "$WORK_DIR/<topic-title>.html"
python src/v3/app-generator/scripts/check_html_a11y.py "$WORK_DIR/<topic-title>.html"
npx html-validate "$WORK_DIR/<topic-title>.html"
```

All inputs and generated outputs remain outside the repository. The files under `examples/` are maintainer and CI fixtures, not task inputs. Deliver the standalone HTML file for human review.

## Scene API

Canvas:

```js
window.AppScene = {
  draw(context, frame) {
    // Draw synchronously from the supplied frame.
  },
};
```

DOM or hybrid:

```js
window.AppScene = {
  mount(root, api) {
    // root is the scene-owned ShadowRoot.
  },
  render(frame) {
    // Update the scene from the supplied frame.
  },
};
```

At least one supported render path is required. Optional methods are `init(api)`, `resize(viewport)`, `reset()`, and `destroy()`.

The scene must use the entire visual stage: `frame.width` and `frame.height` are the full drawable dimensions. In vertical mode, the shared subtitle is a centered foreground overlay above the scene. Do not reserve a central subtitle-safe region, reduce the Canvas, or place the whole animation only below the subtitle. Render across the full stage; the subtitle may cover part of the visualization. Keep essential labels and data legible through composition rather than by shrinking the scene.

## Shared runtime semantics

- AUTO enables timed slide advancement.
- STEP disables automatic advancement only; it does not pause playback or block manual navigation.
- Left Arrow and Right Arrow navigate in both modes.
- Previous and next navigation wrap around with modulo arithmetic.
- Play/Pause is independent of the AUTO/STEP setting.
- Orientation may be automatic or explicitly vertical/horizontal.
- One shared control-modal component provides Play/Pause, previous/next, AUTO/STEP, speed, orientation, and Reset.

Do not create a second timer, animation loop, slide index, application modal, keyboard handler, or shared subtitle.

## Ownership boundaries

The generator owns the document, frame shell, orientation layout, subtitle window, modal, playback state, keyboard behavior, Canvas sizing, and resize observation. Scene-specific markup and styles must stay inside the supplied ShadowRoot.

Do not modify document-level elements, global layout, shared controls, or subtitle state from the scene renderer. Do not load required local assets through fetch, XHR, or dynamic import.
