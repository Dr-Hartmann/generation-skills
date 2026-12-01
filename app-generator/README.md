# App Generator

A deterministic generator for standalone HTML mini-apps. It provides the shared document, metadata, interface, CSS, responsive layout, settings dialog, controls, keyboard handling, and animation runtime.

## Requirements

- Python 3.10 or later.
- No third-party Python packages.
- A browser with requestAnimationFrame support. Canvas 2D is required only for Canvas scenes. ResizeObserver is used when available, with window resize handling as a fallback.

## Topic Input

For each mini-video, the agent prepares two logical inputs **in memory**: topic data (a JSON object) and a JavaScript source string defining `window.AppScene`. Do not create per-task `scene.json` or `scene.js` files. The files in `examples/` are reference inputs for maintainers and automated tests only.

The topic data contains the mini-video title, description, and ordered slides. Each slide contains a unique heading, an additional_text string (which may be empty), and a synchronized subtitle.

The following is a shortened schema illustration; the complete input must contain the configured number of slides:

```json
{
  "title": "Тема миниролика",
  "description": "Краткое описание темы.",
  "steps": [
    {
      "heading": "Заголовок слайда",
      "additional_text": "",
      "subtitle": "Краткий синхронизированный субтитр."
    }
  ]
}
```

The slide count is controlled by `config/app-spec.json`. Every heading must be non-empty and unique within the mini-video; read the current limits from that file rather than hardcoding them in task instructions. The shared runtime passes the complete slide object to `frame.step`. It uses `heading` as topic data for the scene; `additional_text` is rendered by the standard desktop details panel and mobile **Подробнее** dialog. Synchronized subtitles remain a separate field.

## Generation

For an agent-created mini-video, run from the repository root and pass the JSON object and renderer source through standard input. A line containing `---APP-SCENE-JS---` separates the JSON from the JavaScript:

```bash
python app-generator/scripts/generate_app.py --inline <<'APP'
<valid topic JSON object>
---APP-SCENE-JS---
<window.AppScene JavaScript source>
APP
```

In inline mode, the generator validates both inputs in memory and writes the final document to `dist/<original-topic-title>.html`. Use the original mini-video title verbatim as the filename stem; do not substitute a slug, generic name, model name, or date. Characters forbidden by the file system are replaced with hyphens. The generator creates the output directory as needed and refuses to overwrite an existing file unless `--force` is supplied.

Validate the generated output:

```bash
python app-generator/scripts/validate_app.py "dist/<original-topic-title>.html"
```

The repository examples remain available for maintainer checks and CI. Their file-based invocation is not the workflow for creating a new mini-video.

The result is one HTML file with embedded CSS and JavaScript. It opens directly in a browser; no local server, bundler, or additional local assets are required.

## Scene API

```js
window.AppScene = {
  draw(ctx, frame) {
    // Render the current logical step.
  },
};
```

The frame object contains:

- **stepIndex** — zero-based index of the step being drawn.
- **step** — complete data object for the current slide, including `heading`, `additional_text`, and `subtitle`.
- **width**, **height** — available visualization dimensions in CSS pixels. For Canvas scenes, these are the Canvas drawing-area dimensions.
- **elapsedMs**, **deltaMs** — runtime animation time and frame delta.
- **transitionProgress** — transition progress from 0 to 1.
- **speed**, **videoMode** — current playback and display settings.
- **palette** — canonical colors from app-spec.json.
- **fit** — configured visualization fitting rule.

For Canvas scenes, draw(ctx, frame) is synchronous. For DOM scenes, mount(root, api) runs once with a scene-owned ShadowRoot and render(frame) receives the current frame on each animation tick. A scene may implement both paths.

The ShadowRoot is the only DOM area owned by the topic scene. Its HTML, CSS, SVG, and local event handlers are allowed; they cannot restyle or replace the application shell. The shared runtime continues to own playback, step state, subtitles, settings, controls, and the animation loop. Do not create a second requestAnimationFrame loop.

The frame includes step, fromStep, toStep, stepIndex, fromStepIndex, dimensions, elapsed time, transition progress, speed, video mode, palette, and fit. During a transition, step/toStep identify the destination while fromStep identifies the origin.

Optional methods:

- init(api) — called once after the application has been measured. The API provides live width/height getters, steps, read-only getState(), and the shared controls API.
- resize(viewport) — called after initialization when the visualization size changes.
- reset() — called when the shared Reset action is invoked.
- destroy() — called when the document is unloaded.

Topic data may also include theme (partial palette overrides) and layout_profile ("shorts" or "immersive"). Theme values are validated as simple CSS colors.

Example DOM-only scene:

```js
window.AppScene = {
  mount(root, api) {
    root.innerHTML = `
      <style>
        :host { display: block; height: 100%; color: white; }
        button { border-radius: 12px; padding: 12px; }
      </style>
      <main aria-label="Интерактивная сцена">
        <button type="button" id="choice">Исследовать</button>
        <p id="result">Выберите действие.</p>
      </main>
    `;
    root.getElementById("choice").addEventListener("click", () => {
      root.getElementById("result").textContent = "Выбор принят.";
    });
  },
  render(frame) {
    // Update the scene from frame.step and frame.elapsedMs.
  },
};
```

The generator still owns the top-level document, responsive shell, global controls, and playback state.

The runtime calls init before the first scene draw. It then calls resize with the initial viewport. On later size changes, resize is called before the next draw.

## What the Generator Owns

The only canonical parameter source is **config/app-spec.json**. The document template, CSS template, and runtime use this specification. The generator creates the complete viewport meta element, metadata, DOM structure, CSS, and standard JavaScript runtime.

Input validation checks the topic title and description, configured slide count, non-empty and unique slide headings, the additional_text string field, subtitle length, and scene API shape. Output validation checks the document structure, required elements, unique IDs, metadata, embedded CSS/JavaScript, external assets, and viewport meta element.

Do not edit generated HTML manually. Change the in-memory topic data or scene renderer and generate the file again. Do not modify shared templates to add topic-specific visuals; add those visuals inside the scene renderer.
