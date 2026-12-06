# Scene Code Architecture and Technical Requirements

## Separation of Responsibilities

The app-generator owns the shared runtime, outer DOM, application controls, step state, playback timers, transitions, settings, visualization dimensions, keyboard shortcuts, and the animation loop.

For a specific topic, the agent prepares two explicit input files outside the repository:

- Topic data JSON: title, description, optional theme, optional layout_profile, ordered slides, supplementary text, subtitles, and optional topic-specific fields.
- Scene renderer JavaScript: a window.AppScene object using Canvas, an isolated DOM scene, or both.

Pass the files through the required --config and --scene arguments and specify the output with --output. Do not place per-task scene.json or scene.js files in the repository. Do not create a second runtime or rewrite the generator's standard features.

## Supported Scene APIs

Canvas-only:

```js
window.AppScene = {
  draw(ctx, frame) {
    // Draw the supplied frame synchronously.
  },
};
```

Isolated DOM or hybrid:

```js
window.AppScene = {
  mount(root, api) {
    // root is the ShadowRoot owned by this scene.
  },
  render(frame) {
    // Update the scene from the current runtime frame.
  },
};
```

At least one path is required: draw(ctx, frame), or both mount(root, api) and render(frame). mount runs once after initialization. render runs on each runtime animation tick. A scene may implement draw and mount/render together when useful.

## Frame Contract

The runtime supplies:

- stepIndex, step — the destination/current slide.
- fromStepIndex, fromStep — the origin slide during a transition.
- toStepIndex, toStep — the destination slide during a transition.
- width, height — available visualization dimensions in CSS pixels.
- elapsedMs, deltaMs — runtime animation time and frame delta.
- transitionProgress — transition progress from 0 to 1.
- speed, videoMode — current playback and display settings.
- palette — resolved canonical and topic-specific palette tokens.
- fit — configured visualization fitting rule.

Outside a transition, fromStep, toStep, and step refer to the current slide. During a transition, step/toStep identify the destination and fromStep identifies the origin. Use transitionProgress to animate between them.

## Scene Data

The runtime passes the complete slide object as frame.step, frame.fromStep, and frame.toStep. Do not maintain duplicate arrays for headings, supplementary text, or subtitles.

The shared interface displays additional_text below the subtitle in the desktop details panel and through a mobile details dialog. The Canvas or DOM scene may include text that is part of its illustration, but should not duplicate the standard subtitle.

## Isolated DOM Ownership

The runtime creates one ShadowRoot inside the scene host and passes it to mount(root, api). The scene may create HTML, SVG, style elements, local controls, and event handlers inside this root. Shadow DOM isolates topic styles and markup from the outer application.

The agent must not:

- Modify document-level html, head, body, metadata, shared shell, or template-owned elements.
- Create replacement Play/Pause, settings, AUTO/STEP, Reset, subtitle, or step-indicator controls.
- Register global keyboard handlers for application controls.
- Create a competing requestAnimationFrame loop, playback timer, step counter, or playback state machine.
- Change Canvas dimensions or shared application geometry.
- Load required local resources through fetch, XHR, or dynamic import.

The init/mount API exposes the measured width and height, steps, read-only getState(), and documented shared actions. Use shared actions only when a scene interaction genuinely needs to request a step or change application playback.

## Lifecycle

- init(api) — optional one-time initialization after the application is measured.
- mount(root, api) — optional one-time initialization of the isolated DOM scene.
- resize(viewport) — optional notification when visualization dimensions change.
- reset() — optional reset of scene-local state when the shared Reset action is invoked.
- destroy() — optional cleanup when the document is unloaded.

The runtime calls init and mount before the first scene render. resize receives width, height, and pixelRatio. Do not create an independent resize observer.

## Canvas and Coordinates

The generator controls Canvas CSS dimensions, backing-buffer dimensions, devicePixelRatio, and ResizeObserver. Use the Canvas context supplied to draw. Avoid retaining the context between frames. Scope temporary context changes with save() and restore(). For DOM scenes, size content relative to the ShadowRoot host and adapt it to the measured viewport.

## Reliability and Determinism

Canvas draw must be synchronous and deterministic for the supplied frame. DOM render should update the mounted scene from the supplied frame and avoid maintaining a second playback state. Guard calculations that could produce invalid dimensions or coordinates. Fix scene-specific errors in the renderer rather than replacing or duplicating shared runtime behavior.
