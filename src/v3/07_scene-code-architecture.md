# Scene Code Architecture

## Separation of responsibilities

The generator owns the outer document, frame shell, orientation classes, subtitle component, control modal, slide state, playback timers, keyboard shortcuts, Canvas sizing, and resize observer.

For each topic, prepare topic JSON containing title, description, optional theme, optional `subtitle_glass_opacity`, and ordered steps, plus a JavaScript file assigning `window.AppScene`.

Pass these files using `--config` and `--scene`, and set `--output` to a path outside the repository.

## Supported scene APIs

Canvas:

```js
window.AppScene = {
  draw(context, frame) {
    // Render synchronously from frame.
  },
};
```

Isolated DOM or hybrid:

```js
window.AppScene = {
  mount(root, api) {
    // root is the ShadowRoot owned by the scene.
  },
  render(frame) {
    // Update mounted content from frame.
  },
};
```

At least one rendering path is required. Optional methods are `init(api)`, `resize(viewport)`, `reset()`, and `destroy()`.

## Frame contract

The frame contains current and transition slide data, step indices, CSS-pixel width and height, `elapsedMs`, `deltaMs`, `transitionProgress`, `speed`, `orientation`, `isVertical`, `videoMode`, `palette`, and `fit`.

During a transition, `step` and `toStep` describe the destination while `fromStep` identifies the origin. Use `transitionProgress` to animate between them.

## Shadow DOM ownership

For DOM scenes, the runtime creates a ShadowRoot in the scene host and passes it to `mount(root, api)`. Scene-specific markup, style elements, SVG, and local event handlers belong inside this root.

The renderer must not modify document-level elements or metadata; create app-level subtitles, modal controls, keyboard handlers or settings; change shared Canvas dimensions or resize behavior; fetch required local assets; or create a competing requestAnimationFrame loop/playback timer.

## Canvas and lifecycle

The generator owns Canvas CSS dimensions, backing-buffer dimensions, devicePixelRatio, and ResizeObserver. Use the supplied context only during `draw` and scope state changes with `save()` and `restore()`.

`init` and `mount` run once before the first scene render. `resize` receives current dimensions and pixel ratio. `reset` runs when the shared Reset action is activated. `destroy` runs when the document is unloaded.

Canvas `draw` must be synchronous. DOM `render` must derive its result from the supplied frame and must not maintain duplicate playback or subtitle state.
