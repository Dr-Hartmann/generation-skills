# Shared Control Modal and Keyboard Shortcuts

All application-level controls are consolidated into one shared modal. Do not create another settings dialog, details dialog, or competing application-level modal.

The shared modal provides playback, previous/next navigation, AUTO/STEP, playback speed, orientation, Reset, the current slide indicator, and keyboard guidance. Topic-specific interactions are allowed only inside the scene and must not duplicate shared controls.

Use native dialog semantics, an accessible title, accessible button names, visible focus indication, Escape-to-close behavior, Tab focus containment, backdrop click-to-close, an inert background while open, and focus restoration to the opener.

The shared keyboard shortcuts are:

| Key | Behavior |
| --- | --- |
| Space | Show or hide the control-modal launcher. |
| Right Arrow | Advance one slide in AUTO or STEP. |
| Left Arrow | Move one slide backward in AUTO or STEP. |
| R | Reset the sequence. |
| S | Toggle AUTO/STEP without changing Play/Pause. |
| V | Toggle vertical/horizontal orientation. |
| Escape | Close the open control modal. |

Shortcuts must not activate while focus is inside a button, link, form field, editable region, or the control modal.
