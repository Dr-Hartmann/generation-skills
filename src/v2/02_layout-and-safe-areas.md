# Layout, Responsiveness, and Reserved Safe Areas

## Generator Responsibilities

The shared HTML layout, document dimensions, mobile and desktop columns, reserved safe areas, portrait-frame mode, subtitles, controls, and Canvas sizing are implemented by app-generator. Do not recreate or override these features in the scene renderer or by changing the generator-owned page styles. Scene-specific styles are allowed inside the supplied ShadowRoot.

Canonical layout parameters are stored in **src/v2/app-generator/config/app-spec.json** and loaded automatically by the generator. The identifiers below are a human-readable index, not values to copy into generation inputs:

- **LAY-01** — responsive breakpoint.
- **LAY-02** — mobile right reserved area.
- **LAY-03** and **LAY-04** — left and top insets.
- **LAY-05** — bottom reserved area.
- **LAY-06** — desktop sidebar width.
- **LAY-07** — portrait-frame aspect ratio.
- **LAY-08** — subtitle-to-controls gap.
- **LAY-09** — visualization fitting rule.

## Scene Requirements

The runtime passes visualization dimensions in CSS pixels through `frame.width` and `frame.height` to both supported render paths: Canvas `draw(ctx, frame)` and isolated DOM `render(frame)`.

The runtime-provided `frame.width` and `frame.height` describe the entire drawable visualization area. In mobile layouts, the shared subtitle is a foreground overlay near the lower edge of that area; it does not reserve a strip of Canvas space. Render the scene across the full frame, including the area behind the subtitle. Do not shrink the scene, leave an empty subtitle-safe band, or place the whole animation only above or below the subtitle. Keep essential details legible where practical, while leaving subtitle placement and styling to the generator.

The scene must:

- Calculate Canvas coordinates relative to `frame.width` and `frame.height`.
- Preserve the proportions of important visual objects in both Canvas and DOM layouts.
- Respect `frame.fit` and avoid clipping essential content.
- Avoid duplicating application-level UI, HTML subtitles, or shared controls. Topic-specific interactions are allowed inside the supplied ShadowRoot.
- Never change Canvas dimensions, shared application geometry, or the generator-owned resize behavior.
- Keep all scene-owned DOM inside the supplied ShadowRoot and all visual content inside the visualization area.

The generator manages devicePixelRatio, the Canvas backing buffer, and resize observation. When the viewport or device orientation changes, the scene receives updated dimensions through its `resize(viewport)` method and subsequent frame values.

## Reserved Safe Areas and Layout Profiles

The default `shorts` profile keeps mobile right and bottom areas free for social-platform overlays. The optional `immersive` profile sets both reserved dimensions to zero and uses the full available viewport. Select the profile in topic data with `layout_profile`; do not hardcode offsets inside the scene.

The shared runtime applies the selected profile to the application shell, settings and details dialogs, and visualization sizing. Both profiles continue to respect device safe-area insets.

## Desktop and Portrait-Frame Modes

The generator creates the desktop two-column layout and right sidebar. The scene must not depend on the sidebar position or calculate sidebar dimensions.

When portrait-frame mode is enabled, the generator changes the available visualization area and supplies the updated width and height through frame. Do not create a second 9:16 frame in Canvas or CSS.

## Prohibited Scene Implementations

In the scene renderer, do not:

- Create a custom ResizeObserver or window resize handler.
- Change canvas.width, canvas.height, Canvas CSS dimensions, or container geometry.
- Create a requestAnimationFrame loop.
- Position subtitles or application controls.
- Draw Canvas content outside the logical Canvas area or place DOM content outside the supplied ShadowRoot.
