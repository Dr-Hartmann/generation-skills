# Framed Layout, Orientation, and Window Positions

## Outer frame

Every generated app appears inside one centered frame shell. Its orientation is reflected by the `is-vertical` or `is-horizontal` class. Frame dimensions, aspect ratios, padding, border, and corner radius are fixed parameters supplied by the generator.

Vertical mode uses the configured portrait aspect ratio. The title and slide indicator stay in the frame header; the visualization fills the entire main stage; the subtitle window is a centered foreground overlay above the visualization. The scene keeps the full Canvas area behind the subtitle. Do not reserve a central subtitle-safe region, reduce the scene height, or shift the animation into only the area below the subtitle. The overlay may cover part of the scene; compose important details for legibility without shrinking or splitting the animation. The control-modal launcher stays anchored to the visual stage.

Horizontal mode uses the configured landscape aspect ratio. The visualization occupies the main column and the subtitle window sits in a dedicated side column. The subtitle component must not cover the visualization in this mode.

Use available viewport dimensions and safe-area insets. Neither orientation may cause document scrolling, clipped controls, or content outside the frame.

## Automatic and manual orientation

The default orientation is selected by the generator. The `auto` value follows the viewport orientation. Selecting Vertical or Horizontal in the control modal switches to the requested mode. The V hotkey toggles the currently resolved orientation. Resizing in auto mode recalculates the presentation; a manually selected mode remains selected.

Orientation changes update frame geometry, Canvas backing dimensions, and `scene.resize` notifications without resetting the current slide, playback mode, or selected speed.

## Scene requirements

The runtime passes CSS-pixel `width` and `height` and includes `orientation` and `isVertical` in the frame. The renderer must adapt its composition to the available dimensions and preserve the proportions of important visual objects.

The scene must:

- calculate Canvas coordinates relative to `frame.width` and `frame.height`;
- avoid drawing application-level subtitles, controls, or modal elements;
- preserve essential content in both orientations;
- respect `frame.fit`;
- keep scene-owned DOM inside the supplied ShadowRoot;
- never modify the shared frame, Canvas size, or resize observer.

The generator controls devicePixelRatio and Canvas backing-buffer dimensions.
