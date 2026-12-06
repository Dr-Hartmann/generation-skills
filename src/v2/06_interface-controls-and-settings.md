# Interface, Controls, and Settings

## Shared Interface Ownership

The shared interface is implemented by:

- **src/v2/app-generator/templates/document.html** — document structure and interface elements.
- **src/v2/app-generator/templates/app.css** — layout, visual states, and responsive styling.
- **src/v2/app-generator/templates/runtime.js** — control behavior, state synchronization, and keyboard handling.

The generator owns the application title, visualization area, HTML subtitles, details presentation, control bar, Play/Pause button, settings button, settings dialog, AUTO/STEP selector, next-step button, playback-speed selector, portrait-frame toggle, Reset button, and current-step indicator.

Do not create, duplicate, or override any of these shared elements in the topic scene. Scene-specific HTML, SVG, CSS, local controls, and event handlers are allowed only inside the supplied ShadowRoot. Do not add global CSS, replacement playback controls, application-level dialogs, or keyboard handlers for shared application behavior.

The shared details presentation displays additional_text in the desktop sidebar and through a mobile details dialog. A topic scene may provide its own explanatory interaction inside its ShadowRoot, but must not remove or replace this standard content access.

## Settings Dialog and Accessibility

The settings dialog is managed by the runtime. Its supported behavior includes:

- Opening and closing through the settings and close buttons.
- Closing when the user clicks the backdrop outside the dialog.
- Closing with Escape.
- Confining Tab navigation to the dialog while it is open.
- Making the application root inert while the dialog is open.
- Restoring focus to the element that opened the dialog.
- Keeping accessible names, dialog semantics, expanded state, and pressed state synchronized.

Do not implement a second focus manager or modal lifecycle inside the topic scene.

## Keyboard Shortcuts

Playback shortcuts are enabled only at desktop viewport widths, using the breakpoint configured in app-spec.json. They are ignored while the user is interacting with an editable or interactive element. While either dialog is open, playback shortcuts are suppressed; Escape closes the open dialog and Tab navigation remains available. Escape works at mobile and desktop viewport widths.

| Key         | Behavior                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------- |
| Space       | Show or hide the control bar. It does not pause or resume playback.                       |
| Right Arrow | Advance one step in STEP mode; wrap from the final step to the first when no transition is active. |
| Left Arrow  | Move one step backward in STEP mode; wrap from the first step to the final when no transition is active. |
| R           | Reset the sequence.                                                                       |
| S           | Toggle between AUTO and STEP.                                                             |
| V           | Toggle portrait-frame mode.                                                               |
| Escape      | Close the open settings or details dialog.                                                |

Do not assume playback shortcuts are available on mobile layouts; Escape remains available while a settings or details dialog is open. Do not reimplement their behavior in the scene renderer.

## Canonical Parameters

Interface dimensions, colors, typography, animation, responsive breakpoints, and touch-target sizes are configured in **src/v2/app-generator/config/app-spec.json** and implemented by the generator templates.

If the interface must change, update the canonical configuration or shared templates, add or update regression tests, and synchronize this document. Never patch one generated HTML file to change shared interface behavior.
