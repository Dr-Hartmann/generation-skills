---
name: app-generator
description: Generate one standalone HTML mini-app with visualization, synchronized subtitles, step-by-step animation, and shared playback settings. Use this skill for every v2 HTML mini-app creation task.
---

# App Generator

## Mandatory rule

Use the v2 app generator before creating an HTML mini-app. It is the only supported source of the shared document structure, metadata, styles, responsive layout, controls, settings dialog, keyboard shortcuts, and playback runtime.

The CLI is file-based only. It requires explicit `--config`, `--scene`, and `--output` paths. There is no inline/stdin mode.

## Agent responsibilities

Prepare the topic JSON and JavaScript source for `window.AppScene` as files in a temporary directory outside the repository. Do not create per-task input files in the repository.

The topic data contains the mini-app title, optional description, optional theme and layout profile, and ordered slides. The generator loads all shared layout, visual, timing, playback, and validation settings from its canonical JSON configuration automatically. Each slide must contain:

- `heading` — a short, non-empty heading that is unique within the mini-app.
- `additional_text` — a string for supplementary slide text; use `""` when no additional text is needed.
- `subtitle` — one concise subtitle synchronized with that slide.

The renderer may use Canvas through `draw(ctx, frame)`, an isolated DOM scene through `mount(root, api)` and `render(frame)`, or a hybrid. The root passed to `mount` is a scene-owned ShadowRoot. Scene-specific HTML, SVG, CSS, animation, and local interactions belong inside it.

The shared player and playback controls remain generator-owned. Do not create custom document structure, metadata, global styles, Play/Pause controls, settings dialogs, application keyboard handlers, timers, or a second animation loop.

The scene must use the complete visualization area described by `frame.width` and `frame.height`. On mobile, the shared subtitle is a foreground overlay over the lower part of the scene; do not reserve space for it, shorten the Canvas, or confine animation to the remaining area. The scene may render behind the subtitle. Keep essential details readable where practical without reducing the drawable area.

## Workflow

Write valid topic JSON to `$WORK_DIR/scene.json` and the renderer source to `$WORK_DIR/scene.js`, where `WORK_DIR` is a temporary directory outside the repository. Then run:

```bash
python src/v2/app-generator/scripts/generate_app.py \
  --config "$WORK_DIR/scene.json" \
  --scene "$WORK_DIR/scene.js" \
  --output "$WORK_DIR/<original-topic-title>.html"
python src/v2/app-generator/scripts/validate_app.py "$WORK_DIR/<original-topic-title>.html"
python src/v2/app-generator/scripts/check_html_a11y.py "$WORK_DIR/<original-topic-title>.html"
npx html-validate "$WORK_DIR/<original-topic-title>.html"
```

Replace the placeholder filename with the original mini-app title. The generator does not derive the output name from topic data; `--output` is mandatory.

Keep all temporary input and output files outside the repository. Deliver the validated HTML file to the human. Do not create commits, push branches, or open/update pull requests. A human may explicitly accept the file and add it to `src/v2/done/`.

The repository examples are maintainer and CI fixtures, not inputs to copy for an individual task. A human maintainer can validate those fixtures with:

```bash
python src/v2/app-generator/scripts/generate_app.py \
  --config src/v2/app-generator/examples/scene.json \
  --scene src/v2/app-generator/examples/scene.js \
  --output /tmp/generator-example.html
```

## Source priority

1. `config/app-spec.json` — canonical machine-readable settings loaded automatically by the generator; not a task input and not a file the agent should read to copy parameter values.
2. `templates/` — shared HTML, CSS, and JavaScript implementation.
3. `scripts/` — generation and validation behavior.
4. Temporary topic data and renderer files — content and rendering for the current task.
5. [Version 2 specifications](../00_parameter-registry.md) — human-readable behaviour and requirements; runtime values are supplied by the generator.
6. [Current topic briefs](../../v3/) — subject-matter input.

If an old instruction or archived HTML example conflicts with the generator contract, follow the canonical configuration and templates. Do not copy shared implementation from completed outputs.
