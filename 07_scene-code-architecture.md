# Scene Code Architecture and Technical Requirements

## Separation of Responsibilities

The app-generator owns the shared runtime, DOM, controls, step state, timers, transitions, settings, Canvas dimensions, keyboard shortcuts, and rendering loop.

For a specific topic, the agent prepares only two logical inputs **in memory**:

- Topic data: the mini-video title, description, ordered slides with unique `heading`, `additional_text`, and synchronized `subtitle` fields, plus optional topic-specific slide data.
- Canvas renderer source: the `window.AppScene` object with topic-specific drawing behavior.

Do not create per-task `scene.json` or `scene.js` files. Pass both inputs through the generator's `--inline` mode. Do not create a second runtime or rewrite the generator's standard features.

## Required Scene API

The in-memory Canvas renderer source must define the following API:

```js
window.AppScene = {
  draw(ctx, frame) {
    // Draw the current frame synchronously.
  },
};
```

The draw function receives the Canvas 2D context and a frame object. The exact frame properties are documented in **app-generator/README.md** and **AGENT.md**.

The runtime passes each slide as `frame.step`. Its content fields are:

- `frame.step.heading` — the current slide's unique, concise heading. Render it as the main heading in the Canvas scene.
- `frame.step.additional_text` — supplementary slide text. It is preserved in the input and passed through by the runtime; the shared interface does not render it yet.
- `frame.step.subtitle` — the synchronized subtitle displayed by the shared interface.

The function must:

- Render only the state supplied through frame.
- Avoid mutating frame or shared runtime state.
- Avoid controlling the current step or subtitles.
- Avoid registering DOM event handlers.
- Avoid starting timers or requestAnimationFrame.
- Avoid changing Canvas dimensions or styles.
- Avoid loading required local assets through fetch, XHR, or dynamic import.

The generator embeds the supplied renderer source as a classic inline script. Do not use ES module import/export statements or include a closing script tag in the source.

## Optional Scene Methods

The AppScene object may also define:

- **init(api)** — one-time initialization after the DOM and Canvas have been prepared and measured. The API includes width, height, steps, setMode, setPlaying, setSpeed, setVideoMode, nextStep, and reset.
- **resize(viewport)** — notification when the visualization dimensions change. The viewport object contains width, height, and pixelRatio.
- **reset()** — reset topic-specific internal state when the application Reset action is invoked.

These methods must not create competing controls, playback loops, or step models. Use the shared API only when scene-specific initialization requires it.

## Topic-Specific Visual Elements and Animation

The agent may and should add topic-specific visual elements that improve explanation and visual continuity: diagrams, cards, labels, icons, charts, connecting lines, markers, highlights, and transition effects. These elements are drawn inside the supplied Canvas by the scene renderer.

Use `frame.elapsedMs`, `frame.deltaMs`, `frame.transitionProgress`, and `frame.stepIndex` to drive scene animation. Use the existing `draw(ctx, frame)` lifecycle; do not create another `requestAnimationFrame` loop, timer, or playback state machine.

Do not alter the shared application shell or any template-owned elements. Topic-specific visuals must not replace, restyle, move, or cover the standard title, subtitles, controls, settings dialog, or reserved safe areas. Do not add custom DOM controls or standalone HTML/CSS.

## Canvas and Coordinates

The generator controls Canvas CSS dimensions, backing-buffer dimensions, devicePixelRatio, and ResizeObserver. The scene receives current width and height in every frame.

Place graphics using coordinates relative to frame.width and frame.height. Preserve proportions and respect frame.fit. Do not calculate the browser window or device dimensions independently.

Use the Canvas context supplied to draw. Avoid retaining the context between frames. Scope temporary context changes with save() and restore() so that rendering state does not leak between drawing operations.

## Reliability and Determinism

The scene should be deterministic for a given frame: identical frame values should produce identical visual output.

Validate the presence of topic-specific data before using it, and guard calculations that could produce invalid coordinates. Do not access undocumented runtime fields.

Fix scene-specific errors in the Canvas renderer source. Do not conceal them by replacing or duplicating shared runtime behavior.
