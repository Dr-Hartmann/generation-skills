# Shared Control Modal and Keyboard Shortcuts

## One shared modal

All application-level controls are consolidated into one modal component. Its markup, styles, and behavior live in separate files under `app-generator/templates/components/control-modal.*`. The generator embeds these files into the final standalone document.

The modal provides Play/Pause, previous/next slide, AUTO/STEP, playback speed, vertical/horizontal orientation, Reset, current slide indicator, and keyboard reference.

Do not create a second settings dialog, details dialog, or competing application-level modal. Topic-specific interactions are allowed only inside the scene ShadowRoot and must not duplicate shared controls.

The modal follows the reference visual language: centered translucent glass surface, blurred backdrop, rounded corners, concise grouped controls, green active state, and a visible close action. It remains scrollable within the configured maximum height.

## Accessibility

The modal uses native dialog semantics, an accessible title, accessible button names, visible focus indication, Escape-to-close behavior, Tab focus containment, backdrop click-to-close, inert background while open, and focus restoration to the opener.

The modal is the only application-level modal in the generated document.

## Keyboard shortcuts

| Key | Behavior |
| --- | --- |
| Space | Show or hide the control-modal launcher. |
| Right Arrow | Advance one slide in AUTO or STEP. |
| Left Arrow | Move one slide backward in AUTO or STEP. |
| R | Reset the sequence. |
| S | Toggle AUTO/STEP without changing Play/Pause. |
| V | Toggle vertical/horizontal orientation. |
| Escape | Close the open control modal. |

Shortcuts must not activate while focus is inside a button, link, form field, editable region, or the control modal. Arrow navigation is independent of the selected playback mode.
