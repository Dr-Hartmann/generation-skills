---
name: app-generator
description: Generate one standalone HTML mini-app with visualization, synchronized subtitles, step-by-step animation, and shared playback settings. Use this skill for every HTML mini-app creation task in this repository.
---

# App Generator

## Mandatory Rule

Use app-generator before creating an HTML mini-app. It is the only supported source of the shared document structure, metadata, styles, responsive layout, controls, settings dialog, keyboard shortcuts, and playback runtime.

The agent must not generate or modify the shared application shell independently. Do not create custom html, head, body, meta, style, or script elements; Play/Pause controls; settings dialogs; application keyboard handlers; timers; or a shared requestAnimationFrame loop.

## Agent Responsibilities

Do **not** create per-task `scene.json` or `scene.js` files. Build the topic data object and the JavaScript source for `window.AppScene` in memory, then pass both to the generator through its `--inline` standard-input mode. The only file produced for delivery is the final standalone HTML document.

The topic data object contains the mini-video title, a concise description, optional theme and layout_profile settings, and the configured number of ordered slides. Every slide must contain:

- `heading` — a short, non-empty heading that is unique within the mini-video.
- `additional_text` — a string for supplementary slide text; use `""` when no additional text is needed.
- `subtitle` — one concise subtitle synchronized with that slide.

The scene renderer is the window.AppScene object. It may use Canvas through draw(ctx, frame), an isolated DOM scene through mount(root, api) and render(frame), or a hybrid of both. The root passed to mount is a scene-owned ShadowRoot. Its HTML, SVG, CSS, animations, and local event handlers are allowed there; they cannot reach into or restyle the shared application shell. The shared player and playback controls remain generator-owned.

The generator enforces slide-count and subtitle-length limits from `config/app-spec.json`. Read the current configuration instead of hardcoding numeric limits in task instructions. Headings should form a coherent progression from general to specific; each slide should express one complete thought, and headings must not duplicate one another.

The runtime passes the complete slide object through `frame.step`. Render `frame.step.heading` as the slide heading in the Canvas scene. The `additional_text` field is part of the data contract and is passed through unchanged. The shared interface displays it in the desktop details panel and in the mobile **Подробнее** dialog. Keep it empty when supplementary text is not required; do not substitute it for or duplicate the synchronized `subtitle`.

Choose the representation that best explains each slide. Canvas, SVG, HTML, CSS, charts, timelines, spatial scenes, visual metaphors, and interactive experiments are valid inside the isolated scene root. Different slides may use different compositions and interaction patterns. Use the supplied frame values for animation. Do not implement a second playback loop or replace the shared Play/Pause, settings, AUTO/STEP, Reset, subtitle, or step-indicator controls. Do not edit or replace elements supplied by the shared templates.

Use `frame.palette` for shared design tokens. Keep the scene renderer in memory; do not create standalone JavaScript or CSS files.

## Workflow

Run from the repository root. Pass a valid JSON object through standard input, then the exact separator line `---APP-SCENE-JS---`, followed by the JavaScript source that defines `window.AppScene`:

```bash
python app-generator/scripts/generate_app.py --inline <<'APP'
<valid topic JSON object>
---APP-SCENE-JS---
<window.AppScene JavaScript source>
APP
```

The generator validates both inputs in memory and writes only the final HTML file to `dist/<original-topic-title>.html`. Use the original mini-video title verbatim as the filename stem; do not substitute a slug, generic name, model name, or date. Characters that the file system forbids in a filename are replaced with hyphens. Do not pass a custom output name and do not create separate input files.

Then validate the result:

```bash
python app-generator/scripts/validate_app.py "dist/<original-topic-title>.html"
```

The repository's files in `examples/` are reference inputs for maintainers and automated tests, not files to copy or create for an individual mini-video.

Use theme to override only the palette tokens needed by the topic; unspecified tokens retain canonical defaults. Supported values are simple CSS colors. Use layout_profile "shorts" to reserve social-platform overlay areas or "immersive" to use the full available viewport. The default profile is configured in app-spec.json.

## Source Priority

1. **config/app-spec.json** — canonical parameter values and options.
2. **templates/** — shared HTML, CSS, and JavaScript implementation.
3. **scripts/** — generation and validation behavior.
4. **In-memory topic data and scene renderer** — content and rendering for the specific topic.

If an old instruction, extracted component, or archived HTML example conflicts with app-generator, follow app-generator and update the affected documentation when appropriate. Do not copy shared code from **Done (don't touch)/** or deprecated UI components.
