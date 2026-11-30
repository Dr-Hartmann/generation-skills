---
name: app-generator
description: Generate one standalone HTML mini-app with Canvas visualization, synchronized subtitles, step-by-step animation, and shared playback settings. Use this skill for every HTML mini-app creation task in this repository.
---

# App Generator

## Mandatory Rule

Use app-generator before creating an HTML mini-app. It is the only supported source of the shared document structure, metadata, styles, responsive layout, controls, settings dialog, keyboard shortcuts, and playback runtime.

The agent must not generate or modify the shared application shell independently. Do not create custom html, head, body, meta, style, or script elements; Play/Pause controls; settings dialogs; application keyboard handlers; timers; or a shared requestAnimationFrame loop.

## Agent Responsibilities

Create only:

1. **scene.json** — the mini-video topic in `title`, a concise description, and the configured number of ordered slides. Every slide must contain:
   - `heading` — a short, non-empty heading that is unique within the mini-video.
   - `additional_text` — a string for supplementary slide text; use `""` when no additional text is needed.
   - `subtitle` — one concise subtitle synchronized with that slide.
2. **scene.js** — window.AppScene with the synchronous draw(ctx, frame) function.

The current app-spec.json configuration requires 6–10 slides and limits each subtitle to 12 whitespace-separated words. Always read the current configuration instead of assuming these values will remain fixed. Headings should form a coherent progression from general to specific; each slide should express one complete thought, and headings must not duplicate one another.

The runtime passes the complete slide object through `frame.step`. Render `frame.step.heading` as the slide heading in the Canvas scene. The `additional_text` field is part of the data contract and is passed through unchanged, but the shared interface does not render it yet. Keep it empty when supplementary text is not required; do not substitute it for or duplicate the synchronized `subtitle`.

Use frame.palette for shared design tokens. Do not create separate output CSS or JavaScript files.

## Workflow

Run from the repository root:

```bash
python app-generator/scripts/generate_app.py \
  --config <path-to-scene.json> \
  --scene <path-to-scene.js> \
  --output <path-to-output.html>
```

Then validate the result:

```bash
python app-generator/scripts/validate_app.py <path-to-output.html>
```

Use **--force** only when an existing output file is intentionally being replaced.

## Source Priority

1. **config/app-spec.json** — canonical parameter values and options.
2. **templates/** — shared HTML, CSS, and JavaScript implementation.
3. **scripts/** — generation and validation behavior.
4. **scene.json and scene.js** — content and rendering for the specific topic.

If an old instruction, extracted component, or archived HTML example conflicts with app-generator, follow app-generator and update the affected documentation when appropriate. Do not copy shared code from **Done (don't touch)/** or deprecated UI components.
