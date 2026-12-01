# Validation and Acceptance Criteria

## Mandatory Generation and Validation

Every application must be built through app-generator. Do not submit manually assembled HTML.

For a new mini-video, pass the topic JSON object and scene renderer source through standard input. Separate them with the exact line `---APP-SCENE-JS---`:

```bash
python app-generator/scripts/generate_app.py --inline <<'APP'
<valid topic JSON object>
---APP-SCENE-JS---
<window.AppScene JavaScript source>
APP
```

The generator writes the final file as `dist/<original-topic-title>.html`; do not create separate `scene.json` or `scene.js` files. Validate the generated file:

```bash
python app-generator/scripts/validate_app.py "dist/<original-topic-title>.html"
```

If generation or validation fails, fix the in-memory topic data or the canonical template first. Do not disable the validator or edit generated HTML manually.

Run the generator unit tests when the environment supports Python:

```bash
python -m unittest discover -s app-generator/tests -v
```

## Viewport Checks

Verify the application at **TEST-01**, **TEST-02**, and **TEST-03** from **app-generator/config/app-spec.json**.

At each viewport, check:

- The main document does not scroll.
- The title, Canvas, subtitles, and controls are not clipped.
- Visualization proportions are preserved.
- Neighboring elements do not overlap.
- Resizing and device-orientation changes update the layout correctly.
- Text remains readable and active states remain visible.

## Mobile Layout

On the mobile layout, verify:

- The vertical order is title, Canvas, subtitles, then controls.
- For the shorts profile, the right reserved area defined by LAY-02 contains no application content.
- For the shorts profile, the bottom reserved area defined by LAY-05 remains empty.
- Device safe-area insets are respected.
- The subtitle-to-controls spacing follows LAY-08.
- No sidebar, decorative element, or modal backdrop intrudes into a reserved area.

In portrait-frame mode, verify that the frame, subtitles, and controls fit within the available area. Reserved areas remain empty for shorts and may be fully used by the immersive profile.

## Desktop Layout

On the desktop layout, verify:

- The two-column layout is present.
- The Canvas is on the left and the sidebar on the right, using LAY-06.
- Subtitles appear in the sidebar in the standard desktop mode.
- Hover and focus-visible states are visible.
- Keyboard shortcuts work only in their supported desktop context.

## Functional Scenarios

### AUTO

1. Open the generated HTML file.
2. Verify that automatic playback starts after the configured ANI-01 delay.
3. Verify automatic progression through all steps and wraparound from the last step to the first.
4. Confirm that the Canvas, step indicator, and subtitle represent the same logical step.
5. Verify that Play/Pause stops and resumes playback, including an in-progress transition.

### STEP

1. Open settings and select STEP.
2. Verify that the current logical step is preserved.
3. Activate the next-step control.
4. Verify that exactly one transition starts.
5. Verify that additional requests are ignored while the transition is active.
6. Verify that playback pauses when the transition completes.
7. At the final step, verify that the next-step control is disabled and there is no automatic wraparound.

### Settings, Reset, and Keyboard

Verify all playback speeds listed in ANI-03, Reset, portrait-frame mode, and the supported ways of opening and closing the settings dialog.

Verify Space, Right Arrow, R, S, V, and Escape on desktop. Confirm that Space hides only the control bar, that application shortcuts do not interfere with editable or interactive controls, and that Escape closes the settings dialog.

Verify that Reset returns to the first step and the configured default playback mode while preserving the selected speed and portrait-frame setting.

## Slide Content Checks

Before accepting generated content, verify that:

- The topic title identifies the mini-video as a whole.
- The final HTML filename uses the original topic title as its filename stem.
- The slide count satisfies the limits configured in `app-spec.json`.
- Every slide has a non-empty heading.
- No two slide headings repeat, including differences limited to case or surrounding whitespace.
- Every slide has an `additional_text` string; an empty string is valid.
- Each slide has one non-empty synchronized subtitle within the configured word limit.
- Each slide communicates one complete thought, and the heading sequence develops the topic from general to specific.

The `additional_text` field is displayed by the shared interface in the desktop details panel and the mobile **Подробнее** dialog; verify that both presentations show the current slide's text.

## Acceptance Criteria

An application is ready when:

- The generator completes successfully.
- validate_app.py completes without errors.
- The HTML file opens directly in a browser.
- Required functionality works without a server or build step.
- Responsive layout passes the configured viewport checks.
- Mobile right and bottom reserved areas remain empty.
- AUTO and STEP have distinct and correct behavior.
- Slide data is available to the scene renderer through the documented frame contract, whether the scene uses Canvas, isolated DOM, or both.
- Additional slide text is displayed by the standard desktop and mobile details interfaces; an empty string correctly hides the details affordance.
- Play/Pause, Reset, speed selection, portrait-frame mode, and supported shortcuts work.
- The settings dialog supports the documented closing and focus behavior.
- The browser console contains no errors that prevent correct operation.

When the task is to create an interactive application, deliver the generated HTML file. Keep internal implementation comments out of the generated file unless they are necessary for the code itself.
