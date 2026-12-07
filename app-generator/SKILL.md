---
name: app-generator
description: Generate standalone framed HTML mini-apps with vertical and horizontal layouts, synchronized liquid-glass subtitles, and unified playback and slide controls.
---

# App Generator v3

## Authority and boundaries

Use the v3 generator for every v3 mini-app. It is the only supported source of the shared document, framed layout, orientation behavior, grid background, subtitle window, control modal, keyboard handlers, and playback runtime.

This skill is the sole detailed reference for the generator CLI, topic-data schema, generator configuration parameters, scene API, and validation commands. Numbered v3 documents describe product behavior only.

The CLI is file-based. Prepare inputs and outputs outside the repository. Do not hand-assemble a replacement HTML shell.

## Generator command

Run from the repository root:

```bash
python src/v3/app-generator/scripts/generate_app.py \
  --config "$WORK_DIR/scene.json" \
  --scene "$WORK_DIR/scene.js" \
  --output "$WORK_DIR/<topic-title>.html"
python src/v3/app-generator/scripts/validate_app.py "$WORK_DIR/<topic-title>.html"
python -m unittest discover -s src/v3/app-generator/tests -v
```

The generator requires these arguments:

- `--config`: path to the topic JSON file.
- `--scene`: path to the JavaScript file assigning `window.AppScene`.
- `--output`: path for the generated standalone HTML.
- `--force`: optional flag that allows replacing an existing output file.

The generator refuses to overwrite an existing file unless `--force` is supplied. The generator automatically loads its shared configuration; agents must not extract shared defaults and copy them into topic inputs.

## Topic-data schema

Create one JSON object with the following supported properties:

| Property                 | Type   | Meaning                                                                                                |
| ------------------------ | ------ | ------------------------------------------------------------------------------------------------------ |
| `title`                  | string | Mini-app title; required, non-empty, and at most 120 characters.                                       |
| `description`            | string | Optional document description; defaults to an empty string and is limited to 300 characters.           |
| `theme`                  | object | Optional palette overrides. Keys must be supported palette names and values must be simple CSS colors. |
| `subtitle_glass_opacity` | number | Optional topic-level glass-opacity override in the inclusive range 0–1.                                |
| `steps`                  | array  | Ordered slide data; required. The generator enforces the shared minimum and maximum slide count.       |

Each item in `steps` is an object containing:

| Property          | Type   | Meaning                                                                       |
| ----------------- | ------ | ----------------------------------------------------------------------------- |
| `heading`         | string | Required, non-empty, unique slide heading.                                    |
| `additional_text` | string | Required string for supplementary text; use an empty string when unnecessary. |
| `subtitle`        | string | Required, non-empty text synchronized with the current slide.                 |

The default glass opacity is injected automatically when `subtitle_glass_opacity` is omitted. Do not hard-code shared defaults in topic data or scene code. Subtitle count and length constraints are enforced from the shared configuration and must not be copied into task briefs.

The supported `theme` palette keys are: `background`, `panel`, `accent`, `accent_dark`, `text`, `muted_text`, `subtitle_glass_color`, `grid_line`, `frame_border`, `modal_scrim`, `border`, `control_background`, `control_hover`, `keyboard_background`, `danger`, `accent_soft`, `accent_glow`, and `dialog_shadow`.

## Shared generator configuration

The generator loads the machine-readable specification from `app-generator/config/app-spec.json`. It owns all shared defaults and applies them automatically. The following configuration keys describe internal generator behavior; they are not topic-input properties and must not be passed to the generator as per-task overrides.

| Configuration path                                                                                                                   | Responsibility                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `language`, `meta.viewport`                                                                                                          | Document language and viewport metadata.                                   |
| `layout.root_height_fallback`, `layout.root_height_dynamic`, `layout.page_overflow`                                                  | Root sizing and document overflow.                                         |
| `layout.vertical_aspect_ratio`, `layout.horizontal_aspect_ratio`                                                                     | Frame proportions for both orientations.                                   |
| `layout.sidebar_width`, `layout.frame_padding_px`, `layout.frame_border_width_px`, `layout.frame_border_radius_px`                   | Shared frame geometry and horizontal subtitle column.                      |
| `layout.grid_size_px`, `layout.visualization_fit`                                                                                    | Background grid and scene fitting behavior.                                |
| `controls.min_touch_target_px`, `controls.modal_max_height_dvh`                                                                      | Control hit-target and modal sizing constraints.                           |
| `palette.*`                                                                                                                          | Shared frame, background, control, text, border, accent, and modal colors. |
| `typography.font_family`, `typography.heading_weight`, `typography.body_weight`, `typography.subtitle_size`                          | Shared application typography.                                             |
| `animation.auto_start_delay_ms`, `animation.speeds`, `animation.default_speed`                                                       | Playback startup and speed choices.                                        |
| `animation.auto_step_interval_ms`, `animation.step_transition_ms`, `animation.subtitle_transition_ms`, `animation.modal_entry_scale` | Automatic advancement and interface transition behavior.                   |
| `subtitles.min_steps`, `subtitles.max_steps`, `subtitles.max_words`                                                                  | Slide-count and subtitle-length validation limits.                         |
| `subtitles.glass_opacity`, `subtitles.glass_blur_px`                                                                                 | Default subtitle glass appearance.                                         |
| `test_viewports.vertical_phone`, `test_viewports.horizontal_phone`, `test_viewports.desktop`                                         | Standard viewport sizes for manual review.                                 |
| `behavior.default_mode`, `behavior.default_orientation`                                                                              | Initial playback mode and orientation.                                     |

Do not read the configuration file to copy values into a task. This table documents the generator contract; the JSON file remains the runtime source of truth.

## Scene API

Assign one scene object to `window.AppScene`. A Canvas-only scene may provide:

```js
window.AppScene = {
  draw(context, frame) {
    // Render synchronously from the supplied frame.
  },
};
```

An isolated DOM scene may provide:

```js
window.AppScene = {
  mount(root, api) {
    // root is the scene-owned ShadowRoot.
  },
  render(frame) {
    // Update mounted content from the supplied frame.
  },
};
```

At least one rendering path is required: `draw(context, frame)`, or both `mount(root, api)` and `render(frame)`. Optional lifecycle methods are `init(api)`, `resize(viewport)`, `reset()`, and `destroy()`.

### Frame contract

Each Canvas draw or DOM render receives a frame object with these properties:

- `stepIndex`, `step`: current/destination slide index and data.
- `fromStepIndex`, `fromStep`: transition origin.
- `toStepIndex`, `toStep`: transition destination.
- `width`, `height`: full visualization-stage dimensions in CSS pixels.
- `elapsedMs`, `deltaMs`: runtime animation time and elapsed frame delta.
- `transitionProgress`: transition progress from zero to one.
- `speed`: playback multiplier.
- `orientation`, `isVertical`: resolved presentation orientation.
- `videoMode`: compatibility alias for `isVertical`.
- `palette`: resolved visual tokens.
- `fit`: visualization fitting rule.

The visualization stage is the entire drawable area. In vertical mode the shared subtitle is a foreground overlay and may cover part of the scene. Do not reserve a no-draw region or reduce the Canvas size to accommodate it.

### Lifecycle and ownership

- The generator owns the document, frame shell, subtitle component, control modal, slide state, playback, keyboard behavior, Canvas dimensions, device-pixel ratio, and resize observation.
- `init` and `mount` run once before the first scene render.
- `resize` receives the current dimensions and pixel ratio.
- `reset` runs when the shared Reset action is activated.
- `destroy` runs when the document is unloaded.
- Canvas `draw` must be synchronous and use the provided context. Scope Canvas state changes with `save()` and `restore()`.
- DOM `render` must derive its result from the supplied frame and must not maintain duplicate playback or subtitle state.
- Scene-specific markup, SVG, styles, and event handlers belong inside the supplied ShadowRoot.
- Do not modify document-level elements, shared controls, subtitle state, shared Canvas dimensions, or the resize observer.
- Do not create another requestAnimationFrame loop, slide counter, playback timer, or application-level modal.
- Do not load required local resources through fetch, XHR, or dynamic import.

## Runtime semantics

- AUTO enables timed slide advancement. After the final slide, navigation wraps to the first.
- STEP disables automatic slide advancement only. It does not pause/resume playback or restrict manual navigation.
- Play/Pause starts or pauses runtime animation and automatic progression.
- Manual previous/next works in both AUTO and STEP and wraps around the ordered steps.
- Manual navigation starts or resumes playback so the transition can complete.
- Reset returns to the first slide, restores the default playback mode, starts playback, clears transition timing, and invokes `scene.reset()` when provided.
- Reset preserves the selected speed and orientation.
- Switching AUTO/STEP does not reset the current slide or orientation.

The single shared modal provides Play/Pause, previous/next, AUTO/STEP, playback speed, vertical/horizontal orientation, Reset, current slide indicator, and keyboard help. Do not create a competing settings dialog or application-level control bar.

The shared keyboard shortcuts are Space (show/hide the modal launcher), Right/Left Arrow (next/previous slide), R (Reset), S (AUTO/STEP), V (orientation), and Escape (close the modal). Shortcuts must not activate while focus is inside an interactive element or the modal.

## Visual and subtitle requirements

- The page background uses a low-contrast grid with subtle green radial glows.
- The frame and controls use the shared palette and consistent visual language.
- The shared subtitle uses a restrained liquid-glass surface. In vertical mode it overlays the stage; in horizontal mode it is placed in the side column.
- The subtitle surface should follow wrapped text lines. Use inline decoration with `box-decoration-break`; do not replace the shared component with Canvas text.
- Shared typography and subtitles are generator-owned. Topic graphics may use Canvas, SVG, or isolated DOM.
- Scene graphics should use the resolved `frame.palette` and adapt to the available dimensions in both orientations.
- Keep essential visual information legible without reducing the scene's drawable area.

## Validation and delivery

Generate and validate the example or current task using the commands in the first section. For the maintainer fixture, use:

```bash
python src/v3/app-generator/scripts/generate_app.py \
  --config src/v3/app-generator/examples/scene.json \
  --scene src/v3/app-generator/examples/scene.js \
  --output /tmp/v3-generator-example.html
python src/v3/app-generator/scripts/validate_app.py /tmp/v3-generator-example.html
python -m unittest discover -s src/v3/app-generator/tests -v
```

Review the generated app directly in a browser when available. Check both orientations, resizing, safe areas, subtitle placement and synchronization, glass transparency, modal focus behavior, AUTO/STEP, Play/Pause, navigation, wraparound, Reset, shortcuts, and browser-console errors.

Keep all task inputs and generated outputs outside the repository. Deliver the standalone HTML file for human review. Do not create commits, push branches, or open/update pull requests during normal content-generation tasks.
